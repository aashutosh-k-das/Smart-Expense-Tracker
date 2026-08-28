from datetime import date
from decimal import Decimal

from pydantic import BaseModel, Field


class TransactionBase(BaseModel):
    amount: Decimal = Field(gt=0, max_digits=12, decimal_places=2)
    merchant: str = Field(min_length=1, max_length=255)
    category_id: int
    transaction_date: date
    notes: str | None = Field(default=None, max_length=500)


class TransactionCreate(TransactionBase):
    pass


class TransactionUpdate(BaseModel):
    amount: Decimal = Field(gt=0, max_digits=12, decimal_places=2)
    merchant: str = Field(min_length=1, max_length=255)
    category_id: int
    transaction_date: date
    notes: str | None = Field(default=None, max_length=500)


class TransactionRead(BaseModel):
    id: int
    amount: Decimal
    merchant: str
    category_id: int
    category_name: str
    transaction_date: date
    source: str
    notes: str | None
    source_metadata: str | None = None

    model_config = {"from_attributes": True}


class CategorySpendRead(BaseModel):
    category_id: int
    category_name: str
    amount: Decimal
    transaction_count: int


class DashboardSummaryRead(BaseModel):
    total_spend: Decimal
    category_spend: list[CategorySpendRead]
