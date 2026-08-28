from decimal import Decimal

from pydantic import BaseModel, Field


class BudgetUpsertRequest(BaseModel):
    category_id: int
    monthly_limit: Decimal = Field(gt=0, max_digits=12, decimal_places=2)


class BudgetRead(BaseModel):
    id: int
    category_id: int
    category_name: str
    monthly_limit: Decimal


class BudgetAlertRead(BaseModel):
    category_id: int
    category_name: str
    monthly_limit: Decimal
    spent_amount: Decimal
    utilization: float
    status: str


class BudgetAlertSummaryRead(BaseModel):
    alerts: list[BudgetAlertRead]
    threshold: float
