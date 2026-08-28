from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_current_user
from app.core.crypto import decrypt_text, encrypt_text
from app.db.session import get_db
from app.models.category import Category
from app.models.transaction import Transaction
from app.models.user import User
from app.schemas.transaction import (
    CategorySpendRead,
    DashboardSummaryRead,
    TransactionCreate,
    TransactionRead,
    TransactionUpdate,
)

router = APIRouter()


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


@router.get("", response_model=list[TransactionRead])
def list_transactions(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[TransactionRead]:
    transactions = (
        db.query(Transaction)
        .options(joinedload(Transaction.category))
        .filter(Transaction.user_id == current_user.id)
        .order_by(Transaction.transaction_date.desc(), Transaction.id.desc())
        .all()
    )
    return [_transaction_to_read(transaction) for transaction in transactions]


@router.post("", response_model=TransactionRead, status_code=status.HTTP_201_CREATED)
def create_transaction(
    payload: TransactionCreate,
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
        source="manual",
        notes=encrypt_text(payload.notes.strip()) if payload.notes else None,
    )
    db.add(transaction)
    db.commit()
    db.refresh(transaction)
    transaction.category = category
    return _transaction_to_read(transaction)


@router.put("/{transaction_id}", response_model=TransactionRead)
def update_transaction(
    transaction_id: int,
    payload: TransactionUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> TransactionRead:
    transaction = (
        db.query(Transaction)
        .options(joinedload(Transaction.category))
        .filter(Transaction.id == transaction_id, Transaction.user_id == current_user.id)
        .first()
    )
    if transaction is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Transaction not found")

    category = db.query(Category).filter(Category.id == payload.category_id).first()
    if category is None:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Category not found")

    transaction.amount = payload.amount
    transaction.merchant = payload.merchant.strip()
    transaction.category_id = payload.category_id
    transaction.transaction_date = payload.transaction_date
    transaction.notes = encrypt_text(payload.notes.strip()) if payload.notes else None
    db.commit()
    db.refresh(transaction)
    transaction.category = category
    return _transaction_to_read(transaction)


@router.delete("/{transaction_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_transaction(
    transaction_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    transaction = (
        db.query(Transaction)
        .filter(Transaction.id == transaction_id, Transaction.user_id == current_user.id)
        .first()
    )
    if transaction is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Transaction not found")
    db.delete(transaction)
    db.commit()


@router.get("/summary", response_model=DashboardSummaryRead)
def transaction_summary(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
    month: str | None = Query(default=None, description="Month in YYYY-MM format"),
) -> DashboardSummaryRead:
    query = db.query(Transaction).filter(Transaction.user_id == current_user.id)
    if month:
        try:
            year, month_number = (int(part) for part in month.split("-", 1))
            start_date = date(year, month_number, 1)
        except Exception as exc:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Month must be YYYY-MM") from exc

        if month_number == 12:
            end_date = date(year + 1, 1, 1)
        else:
            end_date = date(year, month_number + 1, 1)
        query = query.filter(Transaction.transaction_date >= start_date, Transaction.transaction_date < end_date)

    total_spend = query.with_entities(func.coalesce(func.sum(Transaction.amount), 0)).scalar() or 0
    category_rows = (
        db.query(
            Transaction.category_id.label("category_id"),
            Category.name.label("category_name"),
            func.coalesce(func.sum(Transaction.amount), 0).label("amount"),
            func.count(Transaction.id).label("transaction_count"),
        )
        .join(Category, Category.id == Transaction.category_id)
        .filter(Transaction.user_id == current_user.id)
    )
    if month:
        category_rows = category_rows.filter(Transaction.transaction_date >= start_date, Transaction.transaction_date < end_date)
    category_rows = category_rows.group_by(Transaction.category_id, Category.name).order_by(func.sum(Transaction.amount).desc()).all()

    return DashboardSummaryRead(
        total_spend=total_spend,
        category_spend=[
            CategorySpendRead(
                category_id=row.category_id,
                category_name=row.category_name,
                amount=row.amount,
                transaction_count=row.transaction_count,
            )
            for row in category_rows
        ],
    )
