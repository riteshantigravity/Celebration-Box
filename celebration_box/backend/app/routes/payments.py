from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.database import get_db
from app import models, auth

router = APIRouter(prefix="/payments", tags=["Payments"])

class PaymentSessionRequest(BaseModel):
    order_id: int

class PaymentVerificationRequest(BaseModel):
    order_id: int
    payment_status: str  # completed or failed
    payment_id: str

@router.post("/create-session")
def create_payment_session(
    req: PaymentSessionRequest,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    order = db.query(models.Order).filter(
        models.Order.id == req.order_id,
        models.Order.user_id == current_user.id
    ).first()
    
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
        
    # Simulate payment provider session creation
    return {
        "status": "success",
        "order_number": order.order_number,
        "amount": order.total_amount,
        "payment_session_id": f"pay_sess_{order.order_number}",
        "redirect_url": f"http://localhost:5173/checkout/success?order={order.order_number}"
    }

@router.post("/verify")
def verify_payment(
    req: PaymentVerificationRequest,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    order = db.query(models.Order).filter(
        models.Order.id == req.order_id,
        models.Order.user_id == current_user.id
    ).first()
    
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
        
    if req.payment_status == "completed":
        order.payment_status = "completed"
        db.commit()
        return {"status": "success", "message": "Payment verified successfully"}
    else:
        order.payment_status = "failed"
        db.commit()
        return {"status": "failed", "message": "Payment failed"}
