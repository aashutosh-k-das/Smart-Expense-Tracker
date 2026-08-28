from __future__ import annotations

import re

from sqlalchemy.orm import Session

from app.models.category import Category
from app.models.merchant_preference import MerchantCategoryPreference

MERCHANT_RULES = [
    (re.compile(r"\b(SWIGGY|ZOMATO|FOODPANDA|DOMINO|MCDONALD|KFC|PIZZA)\b", re.I), "Dining"),
    (re.compile(r"\b(UBER|OLA|METRO|AUTO|RAPIDO|TAXI)\b", re.I), "Transport"),
    (re.compile(r"\b(BIGBASKET|BIG BASKET|DMART|D MART|RELIANCE FRESH|SPENCER|JIO MART)\b", re.I), "Groceries"),
    (re.compile(r"\b(AMAZON|FLIPKART|MYNTRA|AJIO|SHOPCLUES)\b", re.I), "Shopping"),
    (re.compile(r"\b(PAYTM|PHONEPE|GOOGLE PAY|GPAY|BHIM|UPI)\b", re.I), "Bills"),
]


def normalize_merchant(value: str) -> str:
    return re.sub(r"[^A-Z0-9]+", " ", value.upper()).strip()


def get_category_by_name(db: Session, name: str) -> Category | None:
    return db.query(Category).filter(Category.name == name).first()


def suggest_category(db: Session, user_id: int, merchant: str, items: list[dict] | None = None) -> Category | None:
    normalized = normalize_merchant(merchant)
    preference = (
        db.query(MerchantCategoryPreference)
        .filter(
            MerchantCategoryPreference.user_id == user_id,
            MerchantCategoryPreference.normalized_merchant == normalized,
        )
        .first()
    )
    if preference:
        return preference.preferred_category

    haystack = " ".join([merchant] + [str(item.get("name", "")) for item in (items or [])]).upper()
    for pattern, category_name in MERCHANT_RULES:
        if pattern.search(haystack):
            return get_category_by_name(db, category_name)

    return get_category_by_name(db, "Miscellaneous")


def upsert_merchant_preference(db: Session, user_id: int, merchant: str, category_id: int) -> None:
    normalized = normalize_merchant(merchant)
    preference = (
        db.query(MerchantCategoryPreference)
        .filter(
            MerchantCategoryPreference.user_id == user_id,
            MerchantCategoryPreference.normalized_merchant == normalized,
        )
        .first()
    )
    if preference:
        preference.display_merchant = merchant.strip()
        preference.preferred_category_id = category_id
    else:
        db.add(
            MerchantCategoryPreference(
                user_id=user_id,
                normalized_merchant=normalized,
                display_merchant=merchant.strip(),
                preferred_category_id=category_id,
            )
        )
    db.commit()
