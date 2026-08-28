from datetime import datetime

from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, UniqueConstraint, func
from sqlalchemy.orm import relationship

from app.models.base import Base


class MerchantCategoryPreference(Base):
    __tablename__ = "merchant_category_preferences"
    __table_args__ = (UniqueConstraint("user_id", "normalized_merchant", name="uq_user_merchant_preference"),)

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    normalized_merchant = Column(String(255), nullable=False, index=True)
    display_merchant = Column(String(255), nullable=False)
    preferred_category_id = Column(ForeignKey("categories.id"), nullable=False, index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    user = relationship("User")
    preferred_category = relationship("Category")
