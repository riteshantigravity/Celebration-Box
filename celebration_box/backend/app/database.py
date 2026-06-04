from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from app.config import settings

# Configure connection args for SQLite specifically
connect_args = {}
if settings.DATABASE_URL.startswith("sqlite"):
    connect_args["check_same_thread"] = False

engine = create_engine(
    settings.DATABASE_URL, connect_args=connect_args
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

DEFAULT_OCCASION_CATEGORIES = {
    "personal-relationships": [
        "Birthday Gifts",
        "Anniversary Gifts",
        "First Meeting Anniversary Gifts",
        "Friendship Day Gifts",
        "Sibling Appreciation Gifts",
        "Brother-Sister Bond Gifts",
        "Long-Distance Surprise Gifts",
        "Just Because Gifts",
        "Thank You Gifts",
        "Sorry / Apology Gifts",
        "Congratulations Gifts",
        "Miss You Gifts",
        "Thinking of You Gifts",
        "Romantic Surprise Gifts",
        "Proposal / Engagement Gifts",
        "Wedding Gifts",
        "Couple Gifts",
    ],
    "family-life-moments": [
        "New Baby Arrival Gifts",
        "Baby Shower Gifts",
        "Parents Appreciation Gifts",
        "Family Reunion Gifts",
        "Housewarming Gifts",
        "Retirement Celebration Gifts",
        "Graduation Celebration Gifts",
    ],
    "achievement-success": [
        "Promotion Gifts",
        "New Job Gifts",
        "Startup Launch Gifts",
        "Business Achievement Gifts",
        "Academic Success Gifts",
        "Exam Results Gifts",
        "Farewell Gifts",
        "Team Appreciation Gifts",
    ],
    "care-luxury": [
        "Get Well Soon Gifts",
        "Recovery Support Gifts",
        "Motivation & Encouragement Gifts",
        "Stress Relief Gifts",
        "Self-Care Packages",
        "Comfort & Care Hampers",
        "Corporate Gifting",
        "Client Appreciation Gifts",
        "VIP Welcome Kits",
        "Premium Hamper Gifts",
        "Luxury Chocolate Hampers",
        "Personalized Memory Boxes",
        "Love & Affection Gifts",
        "Forever Together Gifts",
        "Sweet Memories Gifts",
        "Soulmate Surprise Gifts",
        "Midnight Surprise Box",
        "Date Night Gift Box",
    ],
}


def _slugify(value):
    return (
        value.lower()
        .replace("&", "and")
        .replace("/", "")
        .replace(" ", "-")
        .replace("--", "-")
    )


def run_light_migrations():
    """Add new columns/tables on existing SQLite DBs without Alembic."""
    if not settings.DATABASE_URL.startswith("sqlite"):
        return
    import sqlite3

    db_path = settings.DATABASE_URL.replace("sqlite:///", "")
    conn = sqlite3.connect(db_path)
    cur = conn.cursor()
    try:
        cur.execute("PRAGMA table_info(products)")
        product_cols = {row[1] for row in cur.fetchall()}
        if product_cols and "tags" not in product_cols:
            cur.execute("ALTER TABLE products ADD COLUMN tags TEXT")
        if product_cols and "emotions" not in product_cols:
            cur.execute("ALTER TABLE products ADD COLUMN emotions TEXT")
        cur.execute("PRAGMA table_info(categories)")
        category_cols = {row[1] for row in cur.fetchall()}
        if category_cols and "occasion_group" not in category_cols:
            cur.execute("ALTER TABLE categories ADD COLUMN occasion_group TEXT")
        if category_cols and "parent_id" not in category_cols:
            cur.execute("ALTER TABLE categories ADD COLUMN parent_id INTEGER")
        # Coupons table additions (single-use flags, created_at)
        cur.execute("PRAGMA table_info(coupons)")
        coupon_cols = {row[1] for row in cur.fetchall()}
        if coupon_cols and 'single_use_per_user' not in coupon_cols:
            cur.execute("ALTER TABLE coupons ADD COLUMN single_use_per_user BOOLEAN DEFAULT 0")
        if coupon_cols and 'single_use_global' not in coupon_cols:
            cur.execute("ALTER TABLE coupons ADD COLUMN single_use_global BOOLEAN DEFAULT 0")
        if coupon_cols and 'created_at' not in coupon_cols:
            cur.execute("ALTER TABLE coupons ADD COLUMN created_at DATETIME")
        conn.commit()
    finally:
        conn.close()


# Dependency to get db session in endpoints
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
