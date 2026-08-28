from __future__ import annotations

import json

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.crypto import decrypt_text, encrypt_text
from app.core.config import settings
from app.db.session import get_db
from app.models.category import Category
from app.models.transaction import Transaction
from app.models.user import User
from app.schemas.receipt import ReceiptConfirmRequest, ReceiptExtractionRead, ReceiptFieldConfidence
from app.schemas.transaction import TransactionRead
from app.services.merchant_categorization import suggest_category, upsert_merchant_preference, normalize_merchant
from app.services.receipt_vision import OpenAIReceiptVisionService, ReceiptVisionError

router = APIRouter()


def get_receipt_vision_service() -> OpenAIReceiptVisionService:
    return OpenAIReceiptVisionService(api_key=settings.openai_api_key, model=settings.openai_model)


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


@router.post("/extract", response_model=ReceiptExtractionRead)
async def extract_receipt(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
    vision_service: OpenAIReceiptVisionService = Depends(get_receipt_vision_service),
) -> ReceiptExtractionRead:
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Upload an image file")

    try:
        image_bytes = await file.read()
        result = vision_service.extract_receipt(image_bytes, file.content_type)
    except ReceiptVisionError as exc:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc)) from exc

    suggested_category = suggest_category(db, current_user.id, result.merchant, result.items)
    return ReceiptExtractionRead(
        merchant=result.merchant,
        merchant_key=normalize_merchant(result.merchant),
        amount=result.amount,
        transaction_date=result.transaction_date,
        currency=result.currency,
        items=result.items,
        overall_confidence=result.overall_confidence,
        field_confidence=ReceiptFieldConfidence(**result.field_confidence),
        raw_text=result.raw_text,
        parser_notes=getattr(result, "parser_notes", []),
        suggested_category_id=suggested_category.id if suggested_category else None,
        suggested_category_name=suggested_category.name if suggested_category else None,
    )


@router.post("/confirm", response_model=TransactionRead, status_code=status.HTTP_201_CREATED)
def confirm_receipt(
    payload: ReceiptConfirmRequest,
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
        source="receipt",
        notes=encrypt_text(payload.notes.strip()) if payload.notes else None,
        source_metadata=encrypt_text(json.dumps(
            {
                "amount": str(payload.amount),
                "transaction_date": payload.transaction_date.isoformat(),
                "items": [item.model_dump(mode="json") for item in payload.items],
                "overall_confidence": payload.overall_confidence,
                "field_confidence": payload.field_confidence.model_dump(mode="json"),
                "raw_text": payload.raw_text,
                "currency": payload.currency,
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
