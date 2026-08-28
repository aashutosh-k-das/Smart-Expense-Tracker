from __future__ import annotations

import json

from fastapi import APIRouter, Depends, HTTPException, UploadFile, status
from fastapi import File as FastAPIFile
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.crypto import decrypt_text, encrypt_text
from app.db.session import get_db
from app.models.category import Category
from app.models.transaction import Transaction
from app.models.user import User
from app.schemas.sms import SmsConfirmRequest, SmsParseRead
from app.schemas.transaction import TransactionRead
from app.services.merchant_categorization import normalize_merchant, suggest_category, upsert_merchant_preference
from app.services.sms_parser import SmsParseError, parse_sms_text

router = APIRouter()


class SmsParseRequest(BaseModel):
    sms_text: str = Field(min_length=1, max_length=4000)


def _transaction_to_read(transaction: Transaction) -> TransactionRead:
    return TransactionRead(
        id=transaction.id,
        amount=transaction.amount,
        merchant=transaction.merchant,
        category_id=transaction.category_id,
        category_name=transaction.category.name if transaction.category else "",
        transaction_date=transaction.transaction_date,
        source=transaction.source,
        notes=decrypt_text(transaction.notes),
        source_metadata=decrypt_text(transaction.source_metadata),
    )


@router.post("/parse", response_model=SmsParseRead)
def parse_sms(
    payload: SmsParseRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> SmsParseRead:
    try:
        parsed = parse_sms_text(payload.sms_text)
    except SmsParseError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc

    suggested_category = suggest_category(db, current_user.id, parsed.merchant)
    return SmsParseRead(
        sms_format=parsed.sms_format,
        merchant=parsed.merchant,
        merchant_key=normalize_merchant(parsed.merchant),
        amount=parsed.amount,
        transaction_date=parsed.transaction_date,
        currency=parsed.currency,
        overall_confidence=parsed.overall_confidence,
        suggested_category_id=suggested_category.id if suggested_category else None,
        suggested_category_name=suggested_category.name if suggested_category else None,
        parser_notes=parsed.parser_notes,
    )


@router.post("/parse-file", response_model=SmsParseRead)
async def parse_sms_file(
    file: UploadFile = FastAPIFile(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> SmsParseRead:
    filename = file.filename or ""
    if file.content_type not in {"text/plain", "application/txt", "text/markdown"} and not filename.endswith(".txt"):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Upload a plain text file")

    contents = (await file.read()).decode("utf-8", errors="ignore")
    try:
        parsed = parse_sms_text(contents)
    except SmsParseError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc

    suggested_category = suggest_category(db, current_user.id, parsed.merchant)
    return SmsParseRead(
        sms_format=parsed.sms_format,
        merchant=parsed.merchant,
        merchant_key=normalize_merchant(parsed.merchant),
        amount=parsed.amount,
        transaction_date=parsed.transaction_date,
        currency=parsed.currency,
        overall_confidence=parsed.overall_confidence,
        suggested_category_id=suggested_category.id if suggested_category else None,
        suggested_category_name=suggested_category.name if suggested_category else None,
        parser_notes=parsed.parser_notes,
    )


@router.post("/confirm", response_model=TransactionRead, status_code=status.HTTP_201_CREATED)
def confirm_sms(
    payload: SmsConfirmRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> TransactionRead:
    category = db.query(Category).filter(Category.id == payload.category_id).first()
    if category is None:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Category not found")

    transaction = Transaction(
        user_id=current_user.id,
        category_id=payload.category_id,
        amount=payload.amount,
        merchant=payload.merchant.strip(),
        transaction_date=payload.transaction_date,
        source="sms",
        notes=encrypt_text(payload.notes.strip()) if payload.notes else None,
        source_metadata=encrypt_text(json.dumps(
            {
                "sms_format": payload.sms_format,
                "overall_confidence": payload.overall_confidence,
                "parser_notes": payload.parser_notes,
                "currency": payload.currency,
                "raw_text_retained": False,
            }
        )),
    )
    db.add(transaction)
    db.commit()
    db.refresh(transaction)
    transaction.category = category

    if payload.remember_category_override:
        upsert_merchant_preference(db, current_user.id, payload.merchant, payload.category_id)

    return _transaction_to_read(transaction)
