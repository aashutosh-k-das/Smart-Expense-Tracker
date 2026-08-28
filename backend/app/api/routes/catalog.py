import re

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.category import Category
from app.schemas.category import CategoryCreateRequest, CategoryRead

router = APIRouter()


@router.get("/categories", response_model=list[CategoryRead])
def list_categories(db: Session = Depends(get_db)) -> list[Category]:
    return db.query(Category).order_by(Category.name.asc()).all()


@router.post("/categories", response_model=CategoryRead, status_code=status.HTTP_201_CREATED)
def create_category(payload: CategoryCreateRequest, db: Session = Depends(get_db)) -> Category:
    name = payload.name.strip()
    if not name:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Category name is required")

    normalized_name = " ".join(name.split())
    existing = db.query(Category).filter(Category.name.ilike(normalized_name)).first()
    if existing:
        return existing

    slug = re.sub(r"[^a-z0-9]+", "-", normalized_name.lower()).strip("-")
    if not slug:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Category name is invalid")

    existing_slug = db.query(Category).filter(Category.slug == slug).first()
    if existing_slug:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Category name already exists")

    category = Category(name=normalized_name, slug=slug, is_default=False)
    db.add(category)
    db.commit()
    db.refresh(category)
    return category
