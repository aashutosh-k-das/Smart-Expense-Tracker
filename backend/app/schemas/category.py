from pydantic import BaseModel


class CategoryRead(BaseModel):
    id: int
    name: str
    slug: str
    is_default: bool

    model_config = {"from_attributes": True}


class CategoryCreateRequest(BaseModel):
    name: str
