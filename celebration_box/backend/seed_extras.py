"""Add Phase 1 sample data without wiping the database."""
import json
import os
import sys
import datetime

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database import SessionLocal, engine, Base, run_light_migrations
from app import models

run_light_migrations()
Base.metadata.create_all(bind=engine)

db = SessionLocal()

try:
    # Product tags & emotions for gift quiz
    tag_map = {
        "golden-age-birthday-hamper": (["birthday"], ["cute", "emotional"]),
        "forever-hearts-anniversary-hamper": (["anniversary", "valentine", "valentine's day"], ["romantic", "luxury"]),
        "royal-shehnai-wedding-hamper": (["wedding"], ["luxury", "romantic"]),
        "cutesy-little-lamb-baby-shower": (["baby-shower"], ["cute", "emotional"]),
        "grand-shubh-diwali-box": (["diwali", "holi", "festival", "festive"], ["emotional", "luxury"]),
        "modern-executive-corporate-desk": (["corporate"], ["professional"]),
        "design-your-own-surprise-box": (
            ["birthday", "anniversary", "wedding", "raksha-bandhan", "eid", "navratri", "festive", "festival"],
            ["romantic", "funny", "luxury"],
        ),
    }
    for slug, (tags, emotions) in tag_map.items():
        product = db.query(models.Product).filter(models.Product.slug == slug).first()
        if product:
            product.tags = json.dumps(tags)
            product.emotions = json.dumps(emotions)

    # Diwali festival campaign (active for ~60 days from today)
    now = datetime.datetime.utcnow()
    diwali = db.query(models.FestivalCampaign).filter(
        models.FestivalCampaign.slug == "diwali-sale"
    ).first()
    if not diwali:
        diwali = models.FestivalCampaign(
            name="Grand Diwali Sale",
            slug="diwali-sale",
            description="Celebrate the festival of lights with up to 25% off on curated hampers and gift boxes.",
            banner_image_url="https://images.unsplash.com/photo-1513201099705-a9746e1e201f?w=1600&auto=format&fit=crop",
            theme_color="#FF6B00",
            start_date=now - datetime.timedelta(days=1),
            end_date=now + datetime.timedelta(days=45),
            discount_type="percentage",
            discount_percentage=25.0,
            max_discount=1500.0,
            min_order_value=999.0,
            coupon_code="DIWALI25",
            is_flash_deal=False,
            category_slugs=["birthday-gifts", "wedding-gifts"],
            active=True,
        )
        db.add(diwali)

    coupon = db.query(models.Coupon).filter(models.Coupon.code == "DIWALI25").first()
    if not coupon:
        db.add(models.Coupon(
            code="DIWALI25",
            discount_percentage=25.0,
            max_discount=1500.0,
            min_order_value=999.0,
            expiry_date=now + datetime.timedelta(days=45),
            active=True,
        ))

    db.commit()
    print("Phase 1 extras seeded: product tags, Diwali campaign, DIWALI25 coupon.")
finally:
    db.close()
