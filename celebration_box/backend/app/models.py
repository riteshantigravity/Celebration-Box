import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text, JSON, UniqueConstraint
from sqlalchemy.orm import relationship, backref
from app.database import Base

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    full_name = Column(String, nullable=False)
    phone = Column(String, nullable=True)
    role = Column(String, default="customer")  # customer or admin
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    # Relationships
    addresses = relationship("Address", back_populates="user", cascade="all, delete-orphan")
    orders = relationship("Order", back_populates="user", cascade="all, delete-orphan")
    cart_items = relationship("CartItem", back_populates="user", cascade="all, delete-orphan")
    reviews = relationship("Review", back_populates="user", cascade="all, delete-orphan")
    wishlist_items = relationship("WishlistItem", back_populates="user", cascade="all, delete-orphan")
    reminders = relationship("CelebrationReminder", back_populates="user", cascade="all, delete-orphan")

class Address(Base):
    __tablename__ = "addresses"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String, default="Home")  # Home, Work, etc.
    recipient_name = Column(String, nullable=False)
    phone = Column(String, nullable=False)
    address_line = Column(String, nullable=False)
    city = Column(String, nullable=False)
    state = Column(String, nullable=False)
    postal_code = Column(String, nullable=False)
    is_default = Column(Boolean, default=False)
    
    # Relationships
    user = relationship("User", back_populates="addresses")

class Category(Base):
    __tablename__ = "categories"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, unique=True)
    slug = Column(String, nullable=False, unique=True)
    description = Column(Text, nullable=True)
    image_url = Column(String, nullable=True)
    occasion_group = Column(String, nullable=True)
    parent_id = Column(Integer, ForeignKey("categories.id"), nullable=True)
    # Mega-menu column group (e.g. 'must-haves', 'prime-picks', 'personal-picks',
    # 'gifts-for', 'age-perfect', 'unique', 'price-wise')
    mega_menu_group = Column(String, nullable=True)
    is_badge_new = Column(Boolean, default=False)  # Show "New" badge in mega-menu
    
    # Relationships
    products = relationship("Product", back_populates="category", cascade="all, delete-orphan")
    children = relationship("Category", backref=backref("parent", remote_side=[id]))

class Product(Base):
    __tablename__ = "products"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    slug = Column(String, nullable=False, unique=True)
    description = Column(Text, nullable=True)
    price = Column(Float, nullable=False)
    discount_price = Column(Float, nullable=True)
    image_url = Column(String, nullable=True)
    stock = Column(Integer, default=10)
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=False)
    is_customizable = Column(Boolean, default=False)
    type = Column(String, default="hamper")  # hamper, addon, personalized, combo
    tags = Column(Text, nullable=True)  # JSON: occasions, search keywords
    emotions = Column(Text, nullable=True)  # JSON: romantic, luxury, funny, etc.
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    # Relationships
    category = relationship("Category", back_populates="products")
    wishlist_entries = relationship("WishlistItem", back_populates="product", cascade="all, delete-orphan")
    images = relationship("ProductImage", back_populates="product", cascade="all, delete-orphan")
    reviews = relationship("Review", back_populates="product", cascade="all, delete-orphan")

class ProductImage(Base):
    __tablename__ = "product_images"
    
    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    image_url = Column(String, nullable=False)
    
    # Relationships
    product = relationship("Product", back_populates="images")

class CartItem(Base):
    __tablename__ = "cart_items"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    quantity = Column(Integer, default=1)
    # Store dynamic customizations (box style, notes, add-ons list, uploaded image URL, theme)
    customization_details = Column(JSON, nullable=True)
    
    # Relationships
    user = relationship("User", back_populates="cart_items")
    product = relationship("Product")

class Order(Base):
    __tablename__ = "orders"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    order_number = Column(String, unique=True, index=True, nullable=False)
    total_amount = Column(Float, nullable=False)
    discount_amount = Column(Float, default=0.0)
    recipient_name = Column(String, nullable=True)
    shipping_address = Column(Text, nullable=False)
    recipient_phone = Column(String, nullable=True)
    payment_method = Column(String, default="stripe")  # stripe, razorpay, cod
    payment_status = Column(String, default="pending")  # pending, completed, failed
    shipping_status = Column(String, default="processing")  # processing, shipped, delivered, cancelled
    tracking_code = Column(String, nullable=True)
    coupon_code = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    # Relationships
    user = relationship("User", back_populates="orders")
    items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")
    action_logs = relationship("OrderActionLog", back_populates="order", cascade="all, delete-orphan", order_by="OrderActionLog.timestamp.desc()")

class OrderItem(Base):
    __tablename__ = "order_items"
    
    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    price = Column(Float, nullable=False)
    quantity = Column(Integer, nullable=False)
    customization_details = Column(JSON, nullable=True)
    
    # Relationships
    order = relationship("Order", back_populates="items")
    product = relationship("Product")

class Review(Base):
    __tablename__ = "reviews"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    rating = Column(Integer, nullable=False)  # 1 to 5
    comment = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    # Relationships
    user = relationship("User", back_populates="reviews")
    product = relationship("Product", back_populates="reviews")

class Coupon(Base):
    __tablename__ = "coupons"
    
    id = Column(Integer, primary_key=True, index=True)
    code = Column(String, unique=True, index=True, nullable=False)
    discount_percentage = Column(Float, nullable=False)
    max_discount = Column(Float, nullable=True)
    min_order_value = Column(Float, default=0.0)
    expiry_date = Column(DateTime, nullable=True)
    active = Column(Boolean, default=True)
    single_use_per_user = Column(Boolean, default=False)
    single_use_global = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class CustomizationOption(Base):
    __tablename__ = "customization_options"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    category = Column(String, nullable=False)  # packaging, card, ribbon, addon_item
    price = Column(Float, default=0.0)
    image_url = Column(String, nullable=True)
    active = Column(Boolean, default=True)


class FestivalCampaign(Base):
    __tablename__ = "festival_campaigns"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    slug = Column(String, unique=True, index=True, nullable=False)
    description = Column(Text, nullable=True)
    banner_image_url = Column(String, nullable=True)
    theme_color = Column(String, default="#D4AF37")
    start_date = Column(DateTime, nullable=False)
    end_date = Column(DateTime, nullable=False)
    discount_type = Column(String, default="percentage")  # percentage | flat
    discount_percentage = Column(Float, default=0.0)
    flat_discount = Column(Float, nullable=True)
    max_discount = Column(Float, nullable=True)
    min_order_value = Column(Float, default=0.0)
    coupon_code = Column(String, nullable=True)
    is_flash_deal = Column(Boolean, default=False)
    flash_end = Column(DateTime, nullable=True)
    product_ids = Column(JSON, nullable=True)  # null = all products
    category_slugs = Column(JSON, nullable=True)
    active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)


class WishlistItem(Base):
    __tablename__ = "wishlist_items"
    __table_args__ = (UniqueConstraint("user_id", "product_id", name="uq_wishlist_user_product"),)

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="wishlist_items")
    product = relationship("Product", back_populates="wishlist_entries")


class CelebrationReminder(Base):
    __tablename__ = "celebration_reminders"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String, nullable=False)
    occasion = Column(String, nullable=True)
    recipient_name = Column(String, nullable=True)
    reminder_date = Column(DateTime, nullable=False)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="reminders")


class OrderActionLog(Base):
    __tablename__ = "order_action_logs"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=False)
    admin_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    action_type = Column(String, nullable=False)  # "update_status", "revert"
    
    # Previous state
    prev_shipping_status = Column(String, nullable=True)
    prev_payment_status = Column(String, nullable=True)
    prev_tracking_code = Column(String, nullable=True)
    
    # New state
    new_shipping_status = Column(String, nullable=True)
    new_payment_status = Column(String, nullable=True)
    new_tracking_code = Column(String, nullable=True)
    
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    is_reverted = Column(Boolean, default=False)
    reverted_by_log_id = Column(Integer, ForeignKey("order_action_logs.id"), nullable=True)

    # Relationships
    order = relationship("Order", back_populates="action_logs")
    admin = relationship("User")

    @property
    def admin_name(self) -> str:
        return self.admin.full_name if self.admin else "System/Unknown"


class CouponUsage(Base):
    __tablename__ = "coupon_usages"
    __table_args__ = (UniqueConstraint('coupon_id', 'user_id', name='uq_coupon_user'),)

    id = Column(Integer, primary_key=True, index=True)
    coupon_id = Column(Integer, ForeignKey("coupons.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=True)
    redeemed_at = Column(DateTime, default=datetime.datetime.utcnow)

    coupon = relationship("Coupon")
    user = relationship("User")
    order = relationship("Order")


class UserCoupon(Base):
    __tablename__ = "user_coupons"
    __table_args__ = (UniqueConstraint('user_id', 'coupon_id', name='uq_user_coupon'),)

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    coupon_id = Column(Integer, ForeignKey("coupons.id"), nullable=False)
    assigned_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User")
    coupon = relationship("Coupon")

