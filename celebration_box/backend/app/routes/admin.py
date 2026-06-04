import os
import shutil
import datetime
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional
import uuid

from app.database import get_db
from app import models, schemas, auth
from app.config import settings

router = APIRouter(prefix="/admin", tags=["Admin Operations"], dependencies=[Depends(auth.get_current_admin)])

# --- Image Upload ---
@router.post("/upload")
def upload_file(file: UploadFile = File(...)):
    # Ensure static directory exists
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    
    # Generate unique filename to prevent clashes
    file_ext = os.path.splitext(file.filename)[1]
    filename = f"{uuid.uuid4()}{file_ext}"
    file_path = os.path.join(settings.UPLOAD_DIR, filename)
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    return {"url": f"/static/uploads/{filename}"}

# --- Dashboard Analytics ---
@router.get("/analytics")
def get_analytics(db: Session = Depends(get_db)):
    # Summary Cards
    # Completed or processing order total revenue
    total_revenue_query = db.query(func.sum(models.Order.total_amount)).filter(
        models.Order.payment_status == "completed"
    ).scalar()
    total_revenue = float(total_revenue_query) if total_revenue_query else 0.0
    
    total_orders = db.query(models.Order).count()
    total_products = db.query(models.Product).count()
    total_users = db.query(models.User).filter(models.User.role == "customer").count()
    
    # Sales by Category
    sales_by_cat = {}
    categories = db.query(models.Category).all()
    for cat in categories:
        # Sum of order items for products in this category
        cat_sum = db.query(func.sum(models.OrderItem.price * models.OrderItem.quantity))\
            .join(models.Product)\
            .join(models.Order)\
            .filter(models.Product.category_id == cat.id)\
            .filter(models.Order.payment_status == "completed")\
            .scalar()
        sales_by_cat[cat.name] = float(cat_sum) if cat_sum else 0.0
        
    # Monthly sales (last 6 months)
    monthly_sales = {}
    for i in range(5, -1, -1):
        # Calculate date bounds for month i
        today = datetime.date.today()
        first_of_this_month = today.replace(day=1)
        # Shift back i months
        target_month_date = first_of_this_month
        for _ in range(i):
            target_month_date = (target_month_date - datetime.timedelta(days=1)).replace(day=1)
            
        next_month_date = (target_month_date + datetime.timedelta(days=32)).replace(day=1)
        
        month_name = target_month_date.strftime("%B %Y")
        
        month_sum = db.query(func.sum(models.Order.total_amount))\
            .filter(models.Order.payment_status == "completed")\
            .filter(models.Order.created_at >= target_month_date)\
            .filter(models.Order.created_at < next_month_date)\
            .scalar()
            
        monthly_sales[month_name] = float(month_sum) if month_sum else 0.0

    # Recent Orders (serialized for JSON clients)
    recent_orders_raw = (
        db.query(models.Order).order_by(models.Order.created_at.desc()).limit(10).all()
    )
    recent_orders = [
        {
            "id": o.id,
            "order_number": o.order_number,
            "recipient_name": o.recipient_name,
            "total_amount": o.total_amount,
            "payment_status": o.payment_status,
            "shipping_status": o.shipping_status,
            "created_at": o.created_at.isoformat() if o.created_at else None,
        }
        for o in recent_orders_raw
    ]

    return {
        "total_revenue": total_revenue,
        "total_orders": total_orders,
        "total_products": total_products,
        "total_users": total_users,
        "sales_by_category": sales_by_cat,
        "monthly_sales": monthly_sales,
        "recent_orders": recent_orders,
    }

# --- Products CRUD ---
@router.post("/products", response_model=schemas.ProductOut, status_code=status.HTTP_201_CREATED)
def create_product(product_in: schemas.ProductCreate, db: Session = Depends(get_db)):
    slug = product_in.name.lower().replace(" ", "-").replace("&", "and")
    # check slug conflict
    existing = db.query(models.Product).filter(models.Product.slug == slug).first()
    if existing:
        slug = f"{slug}-{uuid.uuid4().hex[:4]}"
        
    new_product = models.Product(
        name=product_in.name,
        slug=slug,
        description=product_in.description,
        price=product_in.price,
        discount_price=product_in.discount_price,
        image_url=product_in.image_url,
        stock=product_in.stock,
        category_id=product_in.category_id,
        is_customizable=product_in.is_customizable,
        type=product_in.type
    )
    db.add(new_product)
    db.commit()
    db.refresh(new_product)
    return new_product

@router.put("/products/{product_id}", response_model=schemas.ProductOut)
def update_product(product_id: int, product_in: schemas.ProductCreate, db: Session = Depends(get_db)):
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
        
    product.name = product_in.name
    product.description = product_in.description
    product.price = product_in.price
    product.discount_price = product_in.discount_price
    product.image_url = product_in.image_url
    product.stock = product_in.stock
    product.category_id = product_in.category_id
    product.is_customizable = product_in.is_customizable
    product.type = product_in.type
    
    db.commit()
    db.refresh(product)
    return product

@router.delete("/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(product_id: int, db: Session = Depends(get_db)):
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    db.delete(product)
    db.commit()
    return None

# --- Categories CRUD ---
def _make_slug(name: str) -> str:
    import re
    slug = name.lower().strip()
    slug = re.sub(r'[&]', 'and', slug)
    slug = re.sub(r'[^a-z0-9\s-]', '', slug)
    slug = re.sub(r'[\s]+', '-', slug)
    return slug

@router.post("/categories", response_model=schemas.CategoryOut, status_code=status.HTTP_201_CREATED)
def create_category(cat_in: schemas.CategoryCreate, db: Session = Depends(get_db)):
    slug = _make_slug(cat_in.name)
    if db.query(models.Category).filter(models.Category.slug == slug).first():
        slug = f"{slug}-{uuid.uuid4().hex[:4]}"
    new_cat = models.Category(
        name=cat_in.name,
        slug=slug,
        description=cat_in.description,
        image_url=cat_in.image_url,
        occasion_group=cat_in.occasion_group,
        parent_id=cat_in.parent_id if cat_in.parent_id else None,
        mega_menu_group=cat_in.mega_menu_group,
        is_badge_new=cat_in.is_badge_new or False,
    )
    db.add(new_cat)
    db.commit()
    db.refresh(new_cat)
    return new_cat

@router.put("/categories/{category_id}", response_model=schemas.CategoryOut)
def update_category(category_id: int, cat_in: schemas.CategoryUpdate, db: Session = Depends(get_db)):
    cat = db.query(models.Category).filter(models.Category.id == category_id).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
    if cat_in.name is not None:
        cat.name = cat_in.name
        cat.slug = _make_slug(cat_in.name)
        # ensure unique slug
        existing = db.query(models.Category).filter(
            models.Category.slug == cat.slug, models.Category.id != category_id
        ).first()
        if existing:
            cat.slug = f"{cat.slug}-{uuid.uuid4().hex[:4]}"
    if cat_in.description is not None:
        cat.description = cat_in.description
    if cat_in.image_url is not None:
        cat.image_url = cat_in.image_url
    if cat_in.occasion_group is not None:
        cat.occasion_group = cat_in.occasion_group
    if cat_in.parent_id is not None:
        cat.parent_id = cat_in.parent_id
    if cat_in.mega_menu_group is not None:
        cat.mega_menu_group = cat_in.mega_menu_group
    if cat_in.is_badge_new is not None:
        cat.is_badge_new = cat_in.is_badge_new
    db.commit()
    db.refresh(cat)
    return cat

@router.delete("/categories/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_category(category_id: int, db: Session = Depends(get_db)):
    cat = db.query(models.Category).filter(models.Category.id == category_id).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
    # Reassign children to no parent before deleting
    db.query(models.Category).filter(models.Category.parent_id == category_id).update({"parent_id": None})
    db.delete(cat)
    db.commit()
    return None


@router.get("/customers", response_model=List[schemas.AdminCustomerOut])
def list_customers(db: Session = Depends(get_db)):
    customers = (
        db.query(models.User)
        .filter(models.User.role == "customer")
        .order_by(models.User.created_at.desc())
        .all()
    )
    results = []
    for user in customers:
        order_count = db.query(models.Order).filter(models.Order.user_id == user.id).count()
        spent_query = (
            db.query(func.sum(models.Order.total_amount))
            .filter(models.Order.user_id == user.id)
            .filter(models.Order.payment_status.in_(["completed", "paid"]))
            .scalar()
        )
        results.append(
            {
                "id": user.id,
                "email": user.email,
                "full_name": user.full_name,
                "phone": user.phone,
                "created_at": user.created_at,
                "order_count": order_count,
                "total_spent": float(spent_query) if spent_query else 0.0,
            }
        )
    return results


# --- Orders Manager ---
@router.get("/orders", response_model=List[schemas.OrderOut])
def list_all_orders(db: Session = Depends(get_db)):
    return db.query(models.Order).order_by(models.Order.created_at.desc()).all()

@router.put("/orders/{order_id}", response_model=schemas.OrderOut)
def update_order_status(
    order_id: int,
    order_up: schemas.OrderUpdate,
    db: Session = Depends(get_db),
    current_admin: models.User = Depends(auth.get_current_admin)
):
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
        
    prev_shipping_status = order.shipping_status
    prev_payment_status = order.payment_status
    prev_tracking_code = order.tracking_code

    has_changed = False
    
    if order_up.shipping_status is not None and order_up.shipping_status != order.shipping_status:
        order.shipping_status = order_up.shipping_status
        has_changed = True
    if order_up.payment_status is not None and order_up.payment_status != order.payment_status:
        order.payment_status = order_up.payment_status
        has_changed = True
    if order_up.tracking_code is not None and order_up.tracking_code != order.tracking_code:
        order.tracking_code = order_up.tracking_code
        has_changed = True
        
    if has_changed:
        log_entry = models.OrderActionLog(
            order_id=order.id,
            admin_id=current_admin.id,
            action_type="update_status",
            prev_shipping_status=prev_shipping_status,
            prev_payment_status=prev_payment_status,
            prev_tracking_code=prev_tracking_code,
            new_shipping_status=order.shipping_status,
            new_payment_status=order.payment_status,
            new_tracking_code=order.tracking_code
        )
        db.add(log_entry)
        db.commit()
        db.refresh(order)
    return order

@router.post("/orders/actions/{log_id}/revert", response_model=schemas.OrderOut)
def revert_order_action(
    log_id: int,
    db: Session = Depends(get_db),
    current_admin: models.User = Depends(auth.get_current_admin)
):
    log_entry = db.query(models.OrderActionLog).filter(models.OrderActionLog.id == log_id).first()
    if not log_entry:
        raise HTTPException(status_code=404, detail="Action log not found")
        
    if log_entry.is_reverted:
        raise HTTPException(status_code=400, detail="This action has already been reverted")
        
    order = db.query(models.Order).filter(models.Order.id == log_entry.order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
        
    prev_shipping_status = order.shipping_status
    prev_payment_status = order.payment_status
    prev_tracking_code = order.tracking_code
    
    order.shipping_status = log_entry.prev_shipping_status
    order.payment_status = log_entry.prev_payment_status
    order.tracking_code = log_entry.prev_tracking_code
    
    revert_log = models.OrderActionLog(
        order_id=order.id,
        admin_id=current_admin.id,
        action_type="revert",
        prev_shipping_status=prev_shipping_status,
        prev_payment_status=prev_payment_status,
        prev_tracking_code=prev_tracking_code,
        new_shipping_status=order.shipping_status,
        new_payment_status=order.payment_status,
        new_tracking_code=order.tracking_code
    )
    db.add(revert_log)
    db.flush()
    
    log_entry.is_reverted = True
    log_entry.reverted_by_log_id = revert_log.id
    
    db.commit()
    db.refresh(order)
    return order


# --- Coupons CRUD ---
@router.post("/coupons", response_model=schemas.CouponOut, status_code=status.HTTP_201_CREATED)
def create_coupon(coupon_in: schemas.CouponCreate, db: Session = Depends(get_db)):
    new_coupon = models.Coupon(
        code=coupon_in.code.upper(),
        discount_percentage=coupon_in.discount_percentage,
        max_discount=coupon_in.max_discount,
        min_order_value=coupon_in.min_order_value or 0.0,
        expiry_date=coupon_in.expiry_date,
        active=coupon_in.active
        ,
        single_use_per_user=coupon_in.single_use_per_user if hasattr(coupon_in, 'single_use_per_user') else False,
        single_use_global=coupon_in.single_use_global if hasattr(coupon_in, 'single_use_global') else False,
    )
    db.add(new_coupon)
    db.commit()
    db.refresh(new_coupon)
    return new_coupon

@router.get("/coupons", response_model=List[schemas.CouponOut])
def get_coupons(db: Session = Depends(get_db)):
    return db.query(models.Coupon).all()

@router.delete("/coupons/{coupon_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_coupon(coupon_id: int, db: Session = Depends(get_db)):
    coupon = db.query(models.Coupon).filter(models.Coupon.id == coupon_id).first()
    if not coupon:
        raise HTTPException(status_code=404, detail="Coupon not found")
    db.delete(coupon)
    db.commit()
    return None

@router.put("/coupons/{coupon_id}", response_model=schemas.CouponOut)
def update_coupon_status(coupon_id: int, active: bool, db: Session = Depends(get_db)):
    coupon = db.query(models.Coupon).filter(models.Coupon.id == coupon_id).first()
    if not coupon:
        raise HTTPException(status_code=404, detail="Coupon not found")
    coupon.active = active
    db.commit()
    db.refresh(coupon)
    return coupon


# --- Customization Options CRUD ---
@router.post("/customizer/options", response_model=schemas.CustomizationOptionOut, status_code=status.HTTP_201_CREATED)
def create_customization_option(opt_in: schemas.CustomizationOptionCreate, db: Session = Depends(get_db)):
    new_opt = models.CustomizationOption(
        name=opt_in.name,
        category=opt_in.category,
        price=opt_in.price,
        image_url=opt_in.image_url,
        active=opt_in.active
    )
    db.add(new_opt)
    db.commit()
    db.refresh(new_opt)
    return new_opt

@router.delete("/customizer/options/{opt_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_customization_option(opt_id: int, db: Session = Depends(get_db)):
    opt = db.query(models.CustomizationOption).filter(models.CustomizationOption.id == opt_id).first()
    if not opt:
        raise HTTPException(status_code=404, detail="Customization option not found")
    db.delete(opt)
    db.commit()
    return None


# --- Festival Campaigns CRUD ---
@router.get("/festivals", response_model=List[schemas.FestivalCampaignOut])
def list_festivals(db: Session = Depends(get_db)):
    return db.query(models.FestivalCampaign).order_by(
        models.FestivalCampaign.start_date.desc()
    ).all()


@router.post("/festivals", response_model=schemas.FestivalCampaignOut, status_code=status.HTTP_201_CREATED)
def create_festival(campaign_in: schemas.FestivalCampaignCreate, db: Session = Depends(get_db)):
    slug = campaign_in.slug or campaign_in.name.lower().replace(" ", "-")
    existing = db.query(models.FestivalCampaign).filter(models.FestivalCampaign.slug == slug).first()
    if existing:
        slug = f"{slug}-{uuid.uuid4().hex[:4]}"

    campaign = models.FestivalCampaign(
        name=campaign_in.name,
        slug=slug,
        description=campaign_in.description,
        banner_image_url=campaign_in.banner_image_url,
        theme_color=campaign_in.theme_color or "#D4AF37",
        start_date=campaign_in.start_date,
        end_date=campaign_in.end_date,
        discount_type=campaign_in.discount_type or "percentage",
        discount_percentage=campaign_in.discount_percentage or 0.0,
        flat_discount=campaign_in.flat_discount,
        max_discount=campaign_in.max_discount,
        min_order_value=campaign_in.min_order_value or 0.0,
        coupon_code=campaign_in.coupon_code.upper() if campaign_in.coupon_code else None,
        is_flash_deal=campaign_in.is_flash_deal or False,
        flash_end=campaign_in.flash_end,
        product_ids=campaign_in.product_ids,
        category_slugs=campaign_in.category_slugs,
        active=campaign_in.active if campaign_in.active is not None else True,
    )
    db.add(campaign)
    db.commit()
    db.refresh(campaign)
    return campaign


@router.put("/festivals/{campaign_id}", response_model=schemas.FestivalCampaignOut)
def update_festival(
    campaign_id: int,
    campaign_in: schemas.FestivalCampaignCreate,
    db: Session = Depends(get_db),
):
    campaign = db.query(models.FestivalCampaign).filter(
        models.FestivalCampaign.id == campaign_id
    ).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")

    campaign.name = campaign_in.name
    campaign.description = campaign_in.description
    campaign.banner_image_url = campaign_in.banner_image_url
    campaign.theme_color = campaign_in.theme_color or campaign.theme_color
    campaign.start_date = campaign_in.start_date
    campaign.end_date = campaign_in.end_date
    campaign.discount_type = campaign_in.discount_type or campaign.discount_type
    campaign.discount_percentage = campaign_in.discount_percentage or 0.0
    campaign.flat_discount = campaign_in.flat_discount
    campaign.max_discount = campaign_in.max_discount
    campaign.min_order_value = campaign_in.min_order_value or 0.0
    campaign.coupon_code = campaign_in.coupon_code.upper() if campaign_in.coupon_code else None
    campaign.is_flash_deal = campaign_in.is_flash_deal or False
    campaign.flash_end = campaign_in.flash_end
    campaign.product_ids = campaign_in.product_ids
    campaign.category_slugs = campaign_in.category_slugs
    campaign.active = campaign_in.active if campaign_in.active is not None else True

    db.commit()
    db.refresh(campaign)
    return campaign


@router.delete("/festivals/{campaign_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_festival(campaign_id: int, db: Session = Depends(get_db)):
    campaign = db.query(models.FestivalCampaign).filter(
        models.FestivalCampaign.id == campaign_id
    ).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")
    db.delete(campaign)
    db.commit()
    return None
