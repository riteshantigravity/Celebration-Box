from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_, func
from typing import List, Optional

from app.database import get_db
from app import models, schemas

router = APIRouter(prefix="/products", tags=["Products"])


def _effective_price():
    """Selling price: discount_price when set, otherwise list price."""
    return func.coalesce(models.Product.discount_price, models.Product.price)

@router.get("", response_model=List[schemas.ProductOut])
def list_products(
    category_slug: Optional[str] = Query(None, alias="category"),
    occasion: Optional[str] = None,
    price_min: Optional[float] = None,
    price_max: Optional[float] = None,
    customizable: Optional[bool] = None,
    type: Optional[str] = None,
    q: Optional[str] = None,
    sort: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(models.Product)
    
    # Filter by Category
    if category_slug:
        category = db.query(models.Category).filter(models.Category.slug == category_slug).first()
        if category:
            query = query.filter(models.Product.category_id == category.id)
            
    # Filter by Occasion (matches category name or description or tags)
    if occasion:
        # Check if occasion matches category slug or product description/name
        query = query.join(models.Category).filter(
            or_(
                models.Category.slug == occasion.lower(),
                models.Product.description.ilike(f"%{occasion}%"),
                models.Product.name.ilike(f"%{occasion}%")
            )
        )
        
    # Filter by effective selling price (what the customer actually pays)
    effective = _effective_price()
    if price_min is not None:
        query = query.filter(effective >= price_min)
    if price_max is not None:
        query = query.filter(effective <= price_max)
        
    # Filter by Customizable
    if customizable is not None:
        query = query.filter(models.Product.is_customizable == customizable)
        
    # Filter by Type (hamper or addon)
    if type:
        query = query.filter(models.Product.type == type)
        
    # Search Query
    if q:
        query = query.filter(
            or_(
                models.Product.name.ilike(f"%{q}%"),
                models.Product.description.ilike(f"%{q}%")
            )
        )
        
    # Sorting (by effective price so budget sorting is accurate)
    if sort == "price_asc":
        query = query.order_by(effective.asc())
    elif sort == "price_desc":
        query = query.order_by(effective.desc())
    elif sort == "newest":
        query = query.order_by(models.Product.created_at.desc())
    else:
        # Default order
        query = query.order_by(models.Product.id.asc())
        
    return query.all()

@router.get("/customizer/options", response_model=List[schemas.CustomizationOptionOut])
def get_customizer_options(
    category: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(models.CustomizationOption).filter(models.CustomizationOption.active == True)
    if category:
        query = query.filter(models.CustomizationOption.category == category)
    return query.all()

@router.get("/{slug}", response_model=schemas.ProductDetailOut)
def get_product_details(slug: str, db: Session = Depends(get_db)):
    product = db.query(models.Product).filter(models.Product.slug == slug).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product
