from __future__ import annotations

from dataclasses import dataclass
from datetime import date
from decimal import Decimal

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.budget import Budget
from app.models.category import Category
from app.models.transaction import Transaction


@dataclass(slots=True)
class BudgetAlert:
    category_id: int
    category_name: str
    monthly_limit: Decimal
    spent_amount: Decimal
    utilization: float
    status: str


def upsert_budget(db: Session, user_id: int, category_id: int, monthly_limit: Decimal) -> Budget:
    budget = db.query(Budget).filter(Budget.user_id == user_id, Budget.category_id == category_id).first()
    if budget:
        budget.monthly_limit = monthly_limit
    else:
        budget = Budget(user_id=user_id, category_id=category_id, monthly_limit=monthly_limit)
        db.add(budget)
    db.commit()
    db.refresh(budget)
    return budget


def list_budgets(db: Session, user_id: int) -> list[Budget]:
    return db.query(Budget).filter(Budget.user_id == user_id).join(Category).order_by(Category.name.asc()).all()


def calculate_budget_alerts(db: Session, user_id: int, threshold: float = 0.8) -> list[BudgetAlert]:
    today = date.today()
    start_date = date(today.year, today.month, 1)
    budgets = db.query(Budget).join(Category).filter(Budget.user_id == user_id).all()
    alerts: list[BudgetAlert] = []

    for budget in budgets:
        spent = (
            db.query(func.coalesce(func.sum(Transaction.amount), 0))
            .filter(
                Transaction.user_id == user_id,
                Transaction.category_id == budget.category_id,
                Transaction.transaction_date >= start_date,
            )
            .scalar()
            or 0
        )
        spent_amount = Decimal(str(spent))
        limit_amount = Decimal(str(budget.monthly_limit))
        utilization = float(spent_amount / limit_amount) if limit_amount else 0.0
        if utilization >= threshold:
            status = "critical" if utilization >= 1 else "warning"
            alerts.append(
                BudgetAlert(
                    category_id=budget.category_id,
                    category_name=budget.category.name if budget.category else "",
                    monthly_limit=limit_amount,
                    spent_amount=spent_amount,
                    utilization=utilization,
                    status=status,
                )
            )

    return sorted(alerts, key=lambda alert: alert.utilization, reverse=True)
