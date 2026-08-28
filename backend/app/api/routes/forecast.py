from decimal import Decimal

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.forecast import ForecastCategoryRead, ForecastSummaryRead
from app.services.forecasting import build_next_month_forecast

router = APIRouter()


@router.get("/next-month", response_model=ForecastSummaryRead)
def next_month_forecast(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ForecastSummaryRead:
    results, user_history_days, user_history_points = build_next_month_forecast(db, current_user.id)
    total_predicted = sum((result.predicted_amount for result in results), Decimal("0"))
    return ForecastSummaryRead(
        total_predicted_spend=total_predicted,
        category_forecasts=[
            ForecastCategoryRead(
                category_id=result.category_id,
                category_name=result.category_name,
                predicted_amount=result.predicted_amount,
                model_source=result.model_source,
                observed_months=result.observed_months,
                history_span_days=result.history_span_days,
            )
            for result in results
        ],
        user_history_days=user_history_days,
        user_history_points=user_history_points,
    )
