from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from typing import List
import uuid
import datetime

from app.database import get_db
from app import models, schemas, auth
from sqlalchemy.orm import joinedload

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=schemas.UserOut, status_code=status.HTTP_201_CREATED)
def register(user_in: schemas.UserCreate, db: Session = Depends(get_db)):
    # Check if email already exists
    existing_user = db.query(models.User).filter(models.User.email == user_in.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Check if there are any users. If not, make the first user an admin for easy setup.
    user_count = db.query(models.User).count()
    role = "admin" if user_count == 0 else "customer"
    
    # Hash password
    hashed_password = auth.get_password_hash(user_in.password)
    
    # Create new user
    new_user = models.User(
        email=user_in.email,
        password_hash=hashed_password,
        full_name=user_in.full_name,
        phone=user_in.phone,
        role=role
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    # Create a one-time welcome coupon for the new user
    try:
        welcome_code = f"WELCOME-{uuid.uuid4().hex[:8].upper()}"
        welcome_coupon = models.Coupon(
            code=welcome_code,
            discount_percentage=20.0,
            max_discount=500.0,
            min_order_value=0.0,
            expiry_date=(datetime.datetime.utcnow() + datetime.timedelta(days=30)),
            active=True,
            single_use_per_user=True
        )
        db.add(welcome_coupon)
        db.commit()
        db.refresh(welcome_coupon)
        # Assign coupon to user for visibility
        try:
            uc = models.UserCoupon(user_id=new_user.id, coupon_id=welcome_coupon.id)
            db.add(uc)
            db.commit()
        except Exception:
            db.rollback()
    except Exception:
        # don't fail registration if coupon creation has an issue
        db.rollback()
    return new_user


@router.get('/coupons', response_model=List[schemas.CouponOut])
def list_user_coupons(
        current_user: models.User = Depends(auth.get_current_user),
        db: Session = Depends(get_db)
):
    rows = db.query(models.UserCoupon).options(joinedload(models.UserCoupon.coupon)).filter(models.UserCoupon.user_id == current_user.id).all()
    return [r.coupon for r in rows]

@router.post("/login", response_model=schemas.Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == form_data.username).first()
    if not user or not auth.verify_password(form_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = auth.create_access_token(data={"sub": user.email, "role": user.role})
    return {
        "access_token": access_token, 
        "token_type": "bearer", 
        "role": user.role,
        "full_name": user.full_name
    }

# Alternative JSON login for raw client posting
@router.post("/login-json", response_model=schemas.Token)
def login_json(credentials: schemas.UserLogin, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == credentials.email).first()
    if not user or not auth.verify_password(credentials.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    access_token = auth.create_access_token(data={"sub": user.email, "role": user.role})
    return {
        "access_token": access_token, 
        "token_type": "bearer", 
        "role": user.role,
        "full_name": user.full_name
    }

@router.get("/profile", response_model=schemas.UserOut)
def get_profile(current_user: models.User = Depends(auth.get_current_user)):
    return current_user

@router.put("/profile", response_model=schemas.UserOut)
def update_profile(
    user_in: schemas.UserUpdate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    if user_in.full_name is not None:
        current_user.full_name = user_in.full_name
    if user_in.phone is not None:
        current_user.phone = user_in.phone
    if user_in.password is not None:
        current_user.password_hash = auth.get_password_hash(user_in.password)
        
    db.commit()
    db.refresh(current_user)
    return current_user

# --- Addresses Sub-endpoints ---
@router.post("/addresses", response_model=schemas.AddressOut, status_code=status.HTTP_201_CREATED)
def create_address(
    address_in: schemas.AddressCreate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    # If this is marked default, unset other defaults for this user
    if address_in.is_default:
        db.query(models.Address).filter(
            models.Address.user_id == current_user.id
        ).update({models.Address.is_default: False})
        
    # Check if this is the first address, automatically make default
    address_count = db.query(models.Address).filter(models.Address.user_id == current_user.id).count()
    is_default = True if address_count == 0 else address_in.is_default

    new_address = models.Address(
        user_id=current_user.id,
        title=address_in.title,
        recipient_name=address_in.recipient_name,
        phone=address_in.phone,
        address_line=address_in.address_line,
        city=address_in.city,
        state=address_in.state,
        postal_code=address_in.postal_code,
        is_default=is_default
    )
    db.add(new_address)
    db.commit()
    db.refresh(new_address)
    return new_address

@router.get("/addresses", response_model=List[schemas.AddressOut])
def list_addresses(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    return db.query(models.Address).filter(models.Address.user_id == current_user.id).all()

@router.delete("/addresses/{address_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_address(
    address_id: int,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    address = db.query(models.Address).filter(
        models.Address.id == address_id,
        models.Address.user_id == current_user.id
    ).first()
    
    if not address:
        raise HTTPException(status_code=404, detail="Address not found")
        
    db.delete(address)
    db.commit()
    return None
