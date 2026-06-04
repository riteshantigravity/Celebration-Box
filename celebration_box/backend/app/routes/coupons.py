import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.database import get_db
from app import models, schemas

router = APIRouter(prefix="/coupons", tags=["Coupons"])


class CouponValidateRequest(BaseModel):
    code: str
    subtotal: float = 0.0


@router.post("/validate", response_model=schemas.CouponOut)
def validate_coupon(req: CouponValidateRequest, db: Session = Depends(get_db)):
    code = req.code.strip().upper()
    if not code:
        raise HTTPException(status_code=400, detail="Coupon code is required")

    coupon = db.query(models.Coupon).filter(
        models.Coupon.code == code,
        models.Coupon.active == True,
    ).first()

    if not coupon:
        raise HTTPException(status_code=400, detail="Invalid or inactive coupon code")

    if coupon.expiry_date and coupon.expiry_date < datetime.datetime.utcnow():
        raise HTTPException(status_code=400, detail="Coupon code has expired")

    if req.subtotal < coupon.min_order_value:
        raise HTTPException(
            status_code=400,
            detail=f"Minimum order value for this coupon is ₹{coupon.min_order_value}",
        )

    return coupon
