import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional

from app.database import get_db
from app import models, schemas

router = APIRouter(prefix="/festivals", tags=["Festivals"])


def _campaign_is_live(campaign: models.FestivalCampaign, now: datetime.datetime) -> bool:
    if not campaign.active:
        return False
    return campaign.start_date <= now <= campaign.end_date


def _filter_campaign_products(
    campaign: models.FestivalCampaign,
    db: Session,
) -> List[models.Product]:
    query = db.query(models.Product)
    if campaign.product_ids:
        query = query.filter(models.Product.id.in_(campaign.product_ids))
    elif campaign.category_slugs:
        query = query.join(models.Category).filter(
            models.Category.slug.in_(campaign.category_slugs)
        )
    return query.order_by(models.Product.id.asc()).all()


@router.get("/active", response_model=List[schemas.FestivalCampaignOut])
def list_active_campaigns(db: Session = Depends(get_db)):
    now = datetime.datetime.utcnow()
    campaigns = db.query(models.FestivalCampaign).filter(
        models.FestivalCampaign.active == True,
        models.FestivalCampaign.start_date <= now,
        models.FestivalCampaign.end_date >= now,
    ).order_by(models.FestivalCampaign.end_date.asc()).all()
    return campaigns


@router.get("/{slug}", response_model=schemas.FestivalCampaignDetailOut)
def get_festival_campaign(slug: str, db: Session = Depends(get_db)):
    campaign = db.query(models.FestivalCampaign).filter(
        models.FestivalCampaign.slug == slug
    ).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Festival campaign not found")

    now = datetime.datetime.utcnow()
    products = _filter_campaign_products(campaign, db)
    out = schemas.FestivalCampaignDetailOut.model_validate(campaign)
    out.is_live = _campaign_is_live(campaign, now)
    out.products = [schemas.ProductOut.model_validate(p) for p in products]
    return out
