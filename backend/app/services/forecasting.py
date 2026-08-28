from __future__ import annotations

from collections import defaultdict
from dataclasses import dataclass
from datetime import date
from decimal import Decimal
from statistics import fmean

from sqlalchemy.orm import Session

from app.models.category import Category
from app.models.transaction import Transaction


@dataclass(slots=True)
class ForecastResult:
    category_id: int
    category_name: str
    predicted_amount: Decimal
    model_source: str
    observed_months: int
    history_span_days: int


def _month_key(value: date) -> tuple[int, int]:
    return value.year, value.month


def _month_start_date(year: int, month: int) -> date:
    return date(year, month, 1)


def _days_between(first: date, last: date) -> int:
    return max((last - first).days, 0)


def _linear_regression_forecast(series: list[float]) -> float:
    if len(series) == 1:
        return series[0]

    x_values = list(range(len(series)))
    x_mean = fmean(x_values)
    y_mean = fmean(series)
    denominator = sum((x - x_mean) ** 2 for x in x_values)
    if denominator == 0:
        return y_mean

    numerator = sum((x - x_mean) * (y - y_mean) for x, y in zip(x_values, series))
    slope = numerator / denominator
    intercept = y_mean - slope * x_mean
    return max(intercept + slope * len(series), 0.0)


def _aggregate_monthly_by_category(transactions: list[Transaction]) -> dict[int, dict[tuple[int, int], Decimal]]:
    monthly: dict[int, dict[tuple[int, int], Decimal]] = defaultdict(lambda: defaultdict(lambda: Decimal("0")))
    for transaction in transactions:
        monthly[transaction.category_id][_month_key(transaction.transaction_date)] += Decimal(str(transaction.amount))
    return monthly


def _build_global_pooled_baseline(db: Session) -> dict[int, Decimal]:
    categories = db.query(Category).order_by(Category.id.asc()).all()
    transactions = db.query(Transaction).all()
    monthly = _aggregate_monthly_by_category(transactions)
    baseline: dict[int, Decimal] = {}

    for category in categories:
        values = list(monthly.get(category.id, {}).values())
        if values:
            baseline[category.id] = Decimal(str(fmean([float(value) for value in values])))
        else:
            baseline[category.id] = Decimal("0")
    return baseline


def build_next_month_forecast(db: Session, user_id: int) -> tuple[list[ForecastResult], int, int]:
    categories = db.query(Category).order_by(Category.name.asc()).all()
    user_transactions = db.query(Transaction).filter(Transaction.user_id == user_id).order_by(Transaction.transaction_date.asc()).all()
    user_span_days = _days_between(user_transactions[0].transaction_date, user_transactions[-1].transaction_date) if user_transactions else 0
    user_points = len(user_transactions)
    user_monthly = _aggregate_monthly_by_category(user_transactions)
    global_baseline = _build_global_pooled_baseline(db)

    results: list[ForecastResult] = []
    for category in categories:
        category_series_map = user_monthly.get(category.id, {})
        category_months = sorted(category_series_map.items())
        observed_months = len(category_months)
        history_span_days = (
            _days_between(_month_start_date(*category_months[0][0]), _month_start_date(*category_months[-1][0]))
            if category_months
            else 0
        )

        if observed_months >= 2 and history_span_days >= 28:
            series = [float(amount) for _, amount in category_months]
            predicted = _linear_regression_forecast(series)
            model_source = "user_linear_regression"
        else:
            predicted = float(global_baseline.get(category.id, Decimal("0")))
            model_source = "pooled_category_average"

        results.append(
            ForecastResult(
                category_id=category.id,
                category_name=category.name,
                predicted_amount=Decimal(str(round(predicted, 2))),
                model_source=model_source,
                observed_months=observed_months,
                history_span_days=history_span_days,
            )
        )

    return results, user_span_days, user_points
