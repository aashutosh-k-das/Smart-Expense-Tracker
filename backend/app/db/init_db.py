from sqlalchemy.orm import Session

from app.db.base import Base
from app.db.session import engine, SessionLocal
from app.models.category import Category

DEFAULT_CATEGORIES = [
    "Groceries",
    "Dining",
    "Transport",
    "Shopping",
    "Bills",
    "Health",
    "Education",
    "Entertainment",
    "Travel",
    "Miscellaneous",
]


def seed_default_categories(db: Session) -> None:
    existing = {category.name for category in db.query(Category).all()}
    for category_name in DEFAULT_CATEGORIES:
        if category_name not in existing:
            db.add(Category(name=category_name, slug=category_name.lower().replace(" ", "-"), is_default=True))
    db.commit()


def init_db() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_default_categories(db)
    finally:
        db.close()
