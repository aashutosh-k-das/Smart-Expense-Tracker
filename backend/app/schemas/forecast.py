from decimal import Decimal

from pydantic import BaseModel, Field


class ForecastCategoryRead(BaseModel):
    category_id: int
    category_name: str
    predicted_amount: Decimal
    model_source: str
    observed_months: int
    history_span_days: int


class ForecastSummaryRead(BaseModel):
    total_predicted_spend: Decimal
    category_forecasts: list[ForecastCategoryRead]
    user_history_days: int
    user_history_points: int
