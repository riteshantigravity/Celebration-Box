from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional, Dict, Any
from datetime import datetime

# --- Auth Schemas ---
class Token(BaseModel):
    access_token: str
    token_type: str
    role: str
    full_name: str

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None

class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=6)
    full_name: str
    phone: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    password: Optional[str] = None

class UserOut(BaseModel):
    id: int
    email: EmailStr
    full_name: str
    phone: Optional[str] = None
    role: str
    created_at: datetime

    class Config:
        from_attributes = True


class AdminCustomerOut(BaseModel):
    id: int
    email: EmailStr
    full_name: str
    phone: Optional[str] = None
    created_at: datetime
    order_count: int = 0
    total_spent: float = 0.0

    class Config:
        from_attributes = True

# --- Address Schemas ---
class AddressCreate(BaseModel):
    title: str = "Home"
    recipient_name: str
    phone: str
    address_line: str
    city: str
    state: str
    postal_code: str
    is_default: Optional[bool] = False

class AddressOut(BaseModel):
    id: int
    title: str
    recipient_name: str
    phone: str
    address_line: str
    city: str
    state: str
    postal_code: str
    is_default: bool

    class Config:
        from_attributes = True

# --- Customization Options ---
class CustomizationOptionCreate(BaseModel):
    name: str
    category: str  # packaging, card, ribbon, addon_item
    price: float = 0.0
    image_url: Optional[str] = None
    active: Optional[bool] = True

class CustomizationOptionOut(BaseModel):
    id: int
    name: str
    category: str
    price: float
    image_url: Optional[str] = None
    active: bool

    class Config:
        from_attributes = True

# --- Category Schemas ---
class CategoryCreate(BaseModel):
    name: str
    description: Optional[str] = None
    image_url: Optional[str] = None
    occasion_group: Optional[str] = None
    parent_id: Optional[int] = None
    mega_menu_group: Optional[str] = None
    is_badge_new: Optional[bool] = False

class CategoryUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    occasion_group: Optional[str] = None
    parent_id: Optional[int] = None
    mega_menu_group: Optional[str] = None
    is_badge_new: Optional[bool] = None

class CategoryOut(BaseModel):
    id: int
    name: str
    slug: str
    description: Optional[str] = None
    image_url: Optional[str] = None
    occasion_group: Optional[str] = None
    parent_id: Optional[int] = None
    mega_menu_group: Optional[str] = None
    is_badge_new: bool = False

    class Config:
        from_attributes = True

class CategoryTree(BaseModel):
    """Recursive tree node returned by GET /categories/tree."""
    id: int
    name: str
    slug: str
    description: Optional[str] = None
    image_url: Optional[str] = None
    parent_id: Optional[int] = None
    mega_menu_group: Optional[str] = None
    is_badge_new: bool = False
    children: List['CategoryTree'] = []

    class Config:
        from_attributes = True

# Required for self-referential Pydantic model
CategoryTree.model_rebuild()

# --- Product Schemas ---
class ProductImageOut(BaseModel):
    id: int
    image_url: str

    class Config:
        from_attributes = True

class ProductOut(BaseModel):
    id: int
    name: str
    slug: str
    description: Optional[str] = None
    price: float
    discount_price: Optional[float] = None
    image_url: Optional[str] = None
    stock: int
    category_id: int
    is_customizable: bool
    type: str
    tags: Optional[str] = None
    emotions: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class ProductDetailOut(ProductOut):
    category: CategoryOut
    images: List[ProductImageOut] = []

    class Config:
        from_attributes = True

class ProductCreate(BaseModel):
    name: str
    description: Optional[str] = None
    price: float
    discount_price: Optional[float] = None
    image_url: Optional[str] = None
    stock: Optional[int] = 10
    category_id: int
    is_customizable: Optional[bool] = False
    type: Optional[str] = "hamper"  # hamper or addon

# --- Cart Schemas ---
class CartItemCreate(BaseModel):
    product_id: int
    quantity: Optional[int] = 1
    customization_details: Optional[Dict[str, Any]] = None

class CartItemUpdate(BaseModel):
    quantity: int
    customization_details: Optional[Dict[str, Any]] = None

class CartItemOut(BaseModel):
    id: int
    product_id: int
    quantity: int
    customization_details: Optional[Dict[str, Any]] = None
    product: ProductOut

    class Config:
        from_attributes = True

# --- Review Schemas ---
class ReviewCreate(BaseModel):
    product_id: int
    rating: int = Field(..., ge=1, le=5)
    comment: Optional[str] = None

class ReviewOut(BaseModel):
    id: int
    user_id: int
    product_id: int
    rating: int
    comment: Optional[str] = None
    created_at: datetime
    user_name: Optional[str] = None  # Helper field

    class Config:
        from_attributes = True

# --- Order Schemas ---
class OrderItemOut(BaseModel):
    id: int
    product_id: int
    price: float
    quantity: int
    customization_details: Optional[Dict[str, Any]] = None
    product: ProductOut

    class Config:
        from_attributes = True

class OrderCreate(BaseModel):
    address_id: int
    payment_method: str = "stripe"  # stripe, razorpay, cod
    coupon_code: Optional[str] = None

class OrderActionLogOut(BaseModel):
    id: int
    order_id: int
    admin_id: int
    admin_name: str
    action_type: str
    prev_shipping_status: Optional[str] = None
    prev_payment_status: Optional[str] = None
    prev_tracking_code: Optional[str] = None
    new_shipping_status: Optional[str] = None
    new_payment_status: Optional[str] = None
    new_tracking_code: Optional[str] = None
    timestamp: datetime
    is_reverted: bool
    reverted_by_log_id: Optional[int] = None

    class Config:
        from_attributes = True

class OrderOut(BaseModel):
    id: int
    order_number: str
    total_amount: float
    discount_amount: float
    recipient_name: str
    shipping_address: str
    recipient_phone: str
    payment_method: str
    payment_status: str
    shipping_status: str
    tracking_code: Optional[str] = None
    coupon_code: Optional[str] = None
    created_at: datetime
    items: List[OrderItemOut] = []
    action_logs: List[OrderActionLogOut] = []

    class Config:
        from_attributes = True


class OrderUpdate(BaseModel):
    shipping_status: Optional[str] = None
    payment_status: Optional[str] = None
    tracking_code: Optional[str] = None

# --- Coupon Schemas ---
class CouponCreate(BaseModel):
    code: str
    discount_percentage: float
    max_discount: Optional[float] = None
    min_order_value: Optional[float] = 0.0
    expiry_date: Optional[datetime] = None
    active: Optional[bool] = True
    single_use_per_user: Optional[bool] = False
    single_use_global: Optional[bool] = False

class CouponOut(BaseModel):
    id: int
    code: str
    discount_percentage: float
    max_discount: Optional[float] = None
    min_order_value: float
    expiry_date: Optional[datetime] = None
    active: bool
    single_use_per_user: bool = False
    single_use_global: bool = False
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class UserCouponOut(BaseModel):
    id: int
    coupon: CouponOut
    assigned_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# --- Recommendation / Gift Quiz Schemas ---
class RecommendationQuery(BaseModel):
    occasion: Optional[str] = None
    budget: Optional[float] = None
    recipient_type: Optional[str] = None
    relationship: Optional[str] = None
    gender: Optional[str] = None
    age_group: Optional[str] = None
    city: Optional[str] = None
    emotion: Optional[str] = None


class SmartFinderRequest(BaseModel):
    """AI Smart Finder — structured fields and/or natural language."""
    message: Optional[str] = None
    occasion: Optional[str] = None
    relationship: Optional[str] = None
    budget: Optional[float] = None
    emotion: Optional[str] = None
    gender: Optional[str] = None
    age_group: Optional[str] = None


class SmartFinderResponse(BaseModel):
    assistant_message: str
    insight_tags: List[str] = []
    products: List[ProductOut] = []
    parsed_intent: Optional[dict] = None


# --- Festival Campaign Schemas ---
class FestivalCampaignCreate(BaseModel):
    name: str
    slug: Optional[str] = None
    description: Optional[str] = None
    banner_image_url: Optional[str] = None
    theme_color: Optional[str] = "#D4AF37"
    start_date: datetime
    end_date: datetime
    discount_type: Optional[str] = "percentage"
    discount_percentage: Optional[float] = 0.0
    flat_discount: Optional[float] = None
    max_discount: Optional[float] = None
    min_order_value: Optional[float] = 0.0
    coupon_code: Optional[str] = None
    is_flash_deal: Optional[bool] = False
    flash_end: Optional[datetime] = None
    product_ids: Optional[List[int]] = None
    category_slugs: Optional[List[str]] = None
    active: Optional[bool] = True


class FestivalCampaignOut(BaseModel):
    id: int
    name: str
    slug: str
    description: Optional[str] = None
    banner_image_url: Optional[str] = None
    theme_color: str
    start_date: datetime
    end_date: datetime
    discount_type: str
    discount_percentage: float
    flat_discount: Optional[float] = None
    max_discount: Optional[float] = None
    min_order_value: float
    coupon_code: Optional[str] = None
    is_flash_deal: bool
    flash_end: Optional[datetime] = None
    product_ids: Optional[List[int]] = None
    category_slugs: Optional[List[str]] = None
    active: bool

    class Config:
        from_attributes = True


class FestivalCampaignDetailOut(FestivalCampaignOut):
    is_live: bool = False
    products: List[ProductOut] = []


# --- Wishlist Schemas ---
class WishlistItemOut(BaseModel):
    id: int
    product_id: int
    created_at: datetime
    product: ProductOut

    class Config:
        from_attributes = True


# --- Reminder Schemas ---
class ReminderCreate(BaseModel):
    title: str
    occasion: Optional[str] = None
    recipient_name: Optional[str] = None
    reminder_date: datetime
    notes: Optional[str] = None


class ReminderOut(BaseModel):
    id: int
    title: str
    occasion: Optional[str] = None
    recipient_name: Optional[str] = None
    reminder_date: datetime
    notes: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

# --- Admin Analytics ---
class AdminSummaryOut(BaseModel):
    total_revenue: float
    total_orders: int
    total_products: int
    total_users: int
    sales_by_category: Dict[str, float]
    monthly_sales: Dict[str, float]
    recent_orders: List[OrderOut]
