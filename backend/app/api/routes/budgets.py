from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.category import Category
from app.models.user import User
from app.schemas.budget import BudgetAlertRead, BudgetAlertSummaryRead, BudgetRead, BudgetUpsertRequest
from app.services.budgeting import calculate_budget_alerts, list_budgets, upsert_budget

router = APIRouter()


@router.get("", response_model=list[BudgetRead])
def get_budgets(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[BudgetRead]:
    budgets = list_budgets(db, current_user.id)
    return [
        BudgetRead(
            id=budget.id,
            category_id=budget.category_id,
            category_name=budget.category.name if budget.category else "",
            monthly_limit=budget.monthly_limit,
        )
        for budget in budgets
    ]


@router.put("/upsert", response_model=BudgetRead)
def upsert_budget_endpoint(
    payload: BudgetUpsertRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> BudgetRead:
    category = db.query(Category).filter(Category.id == payload.category_id).first()
    if category is None:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Category not found")

    budget = upsert_budget(db, current_user.id, payload.category_id, payload.monthly_limit)
    budget.category = category
    return BudgetRead(
        id=budget.id,
        category_id=budget.category_id,
        category_name=category.name,
        monthly_limit=budget.monthly_limit,
    )


@router.get("/alerts", response_model=BudgetAlertSummaryRead)
def budget_alerts(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
    threshold: float = Query(default=0.8, ge=0.1, le=1.0),
) -> BudgetAlertSummaryRead:
    alerts = calculate_budget_alerts(db, current_user.id, threshold)
    return BudgetAlertSummaryRead(
        threshold=threshold,
        alerts=[
            BudgetAlertRead(
                category_id=alert.category_id,
                category_name=alert.category_name,
                monthly_limit=alert.monthly_limit,
                spent_amount=alert.spent_amount,
                utilization=alert.utilization,
                status=alert.status,
            )
            for alert in alerts
        ],
    )
