import random
import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app import models, schemas, auth

router = APIRouter(prefix="/orders", tags=["Orders"])

def generate_order_number():
    date_str = datetime.datetime.now().strftime("%Y%m%d")
    rand_num = random.randint(1000, 9999)
    return f"CB-{date_str}-{rand_num}"

@router.post("", response_model=schemas.OrderOut, status_code=status.HTTP_201_CREATED)
def create_order(
    order_in: schemas.OrderCreate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    # 1. Fetch Cart Items
    cart_items = db.query(models.CartItem).filter(models.CartItem.user_id == current_user.id).all()
    if not cart_items:
        raise HTTPException(status_code=400, detail="Cart is empty")
        
    # 2. Fetch & Format Address
    address = db.query(models.Address).filter(
        models.Address.id == order_in.address_id,
        models.Address.user_id == current_user.id
    ).first()
    if not address:
        raise HTTPException(status_code=400, detail="Invalid shipping address")
        
    shipping_address_str = f"{address.recipient_name}\n{address.address_line}\n{address.city}, {address.state} - {address.postal_code}"
    
    # 3. Calculate Itemized Prices & Totals
    subtotal = 0.0
    order_items_to_create = []
    
    for item in cart_items:
        # Base Product Price
        item_price = item.product.discount_price if item.product.discount_price else item.product.price
        
        # Add custom configurations if exists
        custom_cost = 0.0
        if item.product.is_customizable and item.customization_details:
            details = item.customization_details
            
            # Add packaging cost
            packaging_id = details.get("packaging", {}).get("id")
            if packaging_id:
                pack_opt = db.query(models.CustomizationOption).filter(models.CustomizationOption.id == packaging_id).first()
                if pack_opt:
                    custom_cost += pack_opt.price
                    
            # Add card cost
            card_id = details.get("card", {}).get("id")
            if card_id:
                card_opt = db.query(models.CustomizationOption).filter(models.CustomizationOption.id == card_id).first()
                if card_opt:
                    custom_cost += card_opt.price
                    
            # Add customization addon items
            addons = details.get("addons", [])
            for addon in addons:
                addon_id = addon.get("id")
                if addon_id:
                    addon_opt = db.query(models.CustomizationOption).filter(models.CustomizationOption.id == addon_id).first()
                    if addon_opt:
                        custom_cost += addon_opt.price
        
        final_item_price = item_price + custom_cost
        subtotal += final_item_price * item.quantity
        
        order_items_to_create.append({
            "product_id": item.product_id,
            "price": final_item_price,
            "quantity": item.quantity,
            "customization_details": item.customization_details
        })
        
    # 4. Process Coupon Discount
    discount = 0.0
    if order_in.coupon_code:
        coupon = db.query(models.Coupon).filter(
            models.Coupon.code == order_in.coupon_code,
            models.Coupon.active == True
        ).first()
        
        if coupon:
            # Prevent reuse if coupon is single-use-per-user
            if getattr(coupon, 'single_use_per_user', False):
                prior = db.query(models.CouponUsage).filter(
                    models.CouponUsage.coupon_id == coupon.id,
                    models.CouponUsage.user_id == current_user.id
                ).first()
                if prior:
                    raise HTTPException(status_code=400, detail="Coupon code already used by this customer")

            # Prevent reuse if coupon is single-use globally
            if getattr(coupon, 'single_use_global', False):
                prior_global = db.query(models.CouponUsage).filter(
                    models.CouponUsage.coupon_id == coupon.id
                ).first()
                if prior_global:
                    raise HTTPException(status_code=400, detail="Coupon code has already been redeemed")
            # Check expiry date
            if coupon.expiry_date and coupon.expiry_date < datetime.datetime.utcnow():
                # Silently ignore or fail? Let's throw warning/error if they explicitly passed a code
                raise HTTPException(status_code=400, detail="Coupon code has expired")
                
            # Check min order value
            if subtotal >= coupon.min_order_value:
                calc_discount = subtotal * (coupon.discount_percentage / 100.0)
                if coupon.max_discount:
                    discount = min(calc_discount, coupon.max_discount)
                else:
                    discount = calc_discount
            else:
                raise HTTPException(
                    status_code=400, 
                    detail=f"Minimum order value for coupon is ₹{coupon.min_order_value}"
                )
        else:
            raise HTTPException(status_code=400, detail="Invalid coupon code")
            
    total = max(subtotal - discount, 0.0)
    
    # 5. Create Order Record
    order_num = generate_order_number()
    new_order = models.Order(
        user_id=current_user.id,
        order_number=order_num,
        total_amount=total,
        discount_amount=discount,
        recipient_name=address.recipient_name,
        shipping_address=shipping_address_str,
        recipient_phone=address.phone,
        payment_method=order_in.payment_method,
        payment_status="pending" if order_in.payment_method != "cod" else "completed",
        shipping_status="processing",
        tracking_code=f"TRK-{random.randint(100000, 999999)}",
        coupon_code=order_in.coupon_code
    )
    
    db.add(new_order)
    db.commit()
    db.refresh(new_order)

    # Record coupon usage (single-use per user) if a coupon was applied
    if order_in.coupon_code and coupon:
        try:
            # If coupon is single-use-per-user, ensure we record usage; enforcement was done earlier
            usage = models.CouponUsage(
                coupon_id=coupon.id,
                user_id=current_user.id,
                order_id=new_order.id,
            )
            db.add(usage)
            db.commit()
        except Exception:
            db.rollback()
    
    # 6. Create Order Items
    for item_data in order_items_to_create:
        order_item = models.OrderItem(
            order_id=new_order.id,
            product_id=item_data["product_id"],
            price=item_data["price"],
            quantity=item_data["quantity"],
            customization_details=item_data["customization_details"]
        )
        db.add(order_item)
        
    # 7. Clear Shopping Cart
    db.query(models.CartItem).filter(models.CartItem.user_id == current_user.id).delete()
    db.commit()
    db.refresh(new_order)
    
    return new_order

@router.get("", response_model=List[schemas.OrderOut])
def get_orders(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    return db.query(models.Order).filter(models.Order.user_id == current_user.id).order_by(models.Order.created_at.desc()).all()

@router.get("/{order_number}", response_model=schemas.OrderOut)
def get_order_by_number(
    order_number: str,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    order = db.query(models.Order).filter(
        models.Order.order_number == order_number,
        models.Order.user_id == current_user.id
    ).first()
    
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
        
    return order