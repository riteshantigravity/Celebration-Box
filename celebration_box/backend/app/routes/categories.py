from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Dict, Any

from app.database import get_db
from app import models, schemas

router = APIRouter(prefix="/categories", tags=["Categories"])


@router.get("", response_model=List[schemas.CategoryOut])
def list_categories(db: Session = Depends(get_db)):
    """Return all categories as a flat list (client builds tree as needed)."""
    return db.query(models.Category).order_by(models.Category.id).all()


@router.get("/tree", response_model=List[schemas.CategoryTree])
def get_category_tree(db: Session = Depends(get_db)):
    """
    Return full 3-level hierarchy as nested JSON.
    Shape: [ { id, name, slug, ..., children: [ { ..., children: [...] } ] } ]
    """
    all_cats = db.query(models.Category).order_by(models.Category.id).all()

    # Build id → node dict
    node_map: Dict[int, Dict[str, Any]] = {}
    for c in all_cats:
        node_map[c.id] = {
            "id": c.id,
            "name": c.name,
            "slug": c.slug,
            "description": c.description,
            "image_url": c.image_url,
            "parent_id": c.parent_id,
            "mega_menu_group": c.mega_menu_group,
            "is_badge_new": c.is_badge_new or False,
            "children": [],
        }

    roots = []
    for c in all_cats:
        node = node_map[c.id]
        if c.parent_id and c.parent_id in node_map:
            node_map[c.parent_id]["children"].append(node)
        elif not c.parent_id:
            roots.append(node)

    return roots


@router.get("/{slug}", response_model=schemas.CategoryOut)
def get_category_by_slug(slug: str, db: Session = Depends(get_db)):
    """Get a single category by slug."""
    category = db.query(models.Category).filter(models.Category.slug == slug).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    return category
