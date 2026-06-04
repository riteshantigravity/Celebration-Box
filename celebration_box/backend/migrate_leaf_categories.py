"""
migrate_leaf_categories.py
==========================
Non-destructive migration: inserts all L3 leaf categories from the
recommended hierarchy. Safe to run multiple times — skips any slug
that already exists.

Run from the backend directory:
    python migrate_leaf_categories.py
"""

import os
import sys
import re

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database import SessionLocal, engine, Base
from app import models

# Ensure tables exist (no-op if already there)
Base.metadata.create_all(bind=engine)


def make_slug(name: str) -> str:
    slug = name.lower().strip()
    slug = re.sub(r"[&]", "and", slug)
    slug = re.sub(r"[₹]", "rs", slug)
    slug = re.sub(r"[^a-z0-9\s-]", "", slug)
    slug = re.sub(r"[\s]+", "-", slug)
    slug = re.sub(r"-+", "-", slug).strip("-")
    return slug


# ---------------------------------------------------------------------------
# Leaf data: { "L2 slug": ["Leaf Name", ...] }
# ---------------------------------------------------------------------------
LEAF_DATA = {
    # ── Birthday ──────────────────────────────────────────────────────────
    "birthday-featured": [
        "Gifts in 60 Mins", "All Birthday Gifts", "Best Sellers",
        "New Arrivals", "Premium Gifts", "Personalized Gifts",
        "Gift Hampers", "Greeting Cards",
    ],
    "birthday-recipient": [
        "For Her", "For Him", "For Kids", "For Friends",
        "For Wife", "For Husband", "For Girlfriend", "For Boyfriend",
        "For Mother", "For Father",
    ],
    "birthday-interest": [
        "Plant Lover", "Foodies", "Music Lover", "Fashion Lover", "Pet Lover",
    ],
    "birthday-age": [
        "1st Birthday", "10th Birthday", "18th Birthday",
        "21st Birthday", "25th Birthday", "50th Birthday",
    ],
    "birthday-combos": [
        "Flowers & Cakes", "Flowers & Chocolates", "Gift Combos", "Luxury Gifts",
    ],
    "birthday-unique": [
        "Jewelry", "Electronics", "Toys & Games",
        "Experiential Gifts", "Balloon Decoration",
    ],
    "birthday-price": [
        "Under ₹500", "₹500 - ₹1000", "₹1000 - ₹2000", "Above ₹2000",
    ],

    # ── Anniversary ───────────────────────────────────────────────────────
    "anniversary-featured": [
        "All Anniversary Gifts", "Best Sellers", "New Arrivals",
        "Premium Gifts", "Luxury Gifts",
    ],
    "anniversary-recipient": [
        "For Husband", "For Wife", "For Couples", "For Parents",
    ],
    "anniversary-milestone": [
        "1st Anniversary", "5th Anniversary", "10th Anniversary",
        "25th Anniversary", "50th Anniversary",
    ],
    "anniversary-popular": [
        "Cakes", "Flowers", "Personalized Gifts", "Chocolates",
        "Hampers", "Jewelry", "Home Decor", "Gift Sets",
    ],
    "anniversary-combos": [
        "Flowers & Cakes", "Flowers & Chocolates", "Anniversary Combos",
    ],
    "anniversary-special": [
        "Romantic Gifts", "Photo Frames", "Experiential Gifts",
        "Decorations", "Services",
    ],
    "anniversary-wedding": [
        "For Bride", "For Groom", "For Relatives", "For Friends",
    ],

    # ── Occasions ─────────────────────────────────────────────────────────
    "occasions-congratulations": [
        "Graduation Gifts", "Promotion Gifts", "Achievement Gifts",
    ],
    "occasions-housewarming": [
        "Plants", "Home Decor", "Gift Hampers",
    ],
    "occasions-love-romance": [
        "Romantic Flowers", "Personalized Gifts", "Chocolates",
    ],
    "occasions-wedding": [
        "Wedding Gifts", "Couple Gifts", "Decor",
    ],
    "occasions-baby-shower": [
        "Baby Gift Sets", "Toys", "Personalized Gifts",
    ],
    "occasions-farewell": [
        "Memory Gifts", "Customized Frames",
    ],
    "occasions-condolence": [
        "Sympathy Flowers", "Support Gifts",
    ],
    "occasions-thank-you": [
        "Appreciation Gifts", "Corporate Appreciation",
    ],

    # ── Flowers ───────────────────────────────────────────────────────────
    "flowers-types": [
        "Roses", "Carnations", "Lilies", "Orchids", "Gerberas",
        "Sunflowers", "Mixed Flowers", "Exotic Flowers", "Dried Flowers", "Daisies",
    ],
    "flowers-occasions": [
        "Birthday Flowers", "Anniversary Flowers", "Wedding Flowers",
        "Congratulations Flowers", "Housewarming Flowers", "Romantic Flowers",
    ],
    "flowers-arrangements": [
        "Flower Bouquets", "Flower Baskets", "Flower Arrangements", "Luxury Flowers",
    ],
    "flowers-combos": [
        "Flowers & Cakes", "Flowers & Chocolates", "Flower Hampers",
    ],
    "flowers-colors": [
        "Red", "Pink", "Yellow", "White", "Blue", "Purple", "Pastel",
    ],

    # ── Festive Sale ──────────────────────────────────────────────────────
    "festive-diwali": [
        "Diwali Hampers", "Diyas", "Dry Fruits", "Sweets",
    ],
    "festive-christmas": [
        "Christmas Gifts", "Decorations", "Cakes",
    ],
    "festive-new-year": [
        "New Year Gift Sets", "Party Hampers",
    ],
    "festive-rakhi": [
        "Rakhi", "Rakhi Combos", "Sweets",
    ],
    "festive-valentines": [
        "Romantic Gifts", "Roses", "Chocolates",
    ],
    "festive-mothers": [
        "Gifts For Mother", "Flowers", "Personalized Gifts",
    ],
    "festive-fathers": [
        "Gifts For Father", "Grooming Kits",
    ],
    "festive-eid": [
        "Sweet Hampers", "Gift Boxes",
    ],
    "festive-holi": [
        "Holi Hampers", "Organic Colors",
    ],

    # ── Corporate ─────────────────────────────────────────────────────────
    "corporate-employee": [
        "Joining Kits", "Welcome Kits", "Reward Gifts",
    ],
    "corporate-client": [
        "Premium Hampers", "Luxury Gifts",
    ],
    "corporate-festivals": [
        "Diwali Hampers", "New Year Hampers",
    ],
    "corporate-branding": [
        "Customized Mugs", "Customized Bottles", "T-Shirts", "Diaries",
    ],
    "corporate-bulk": [
        "Bulk Hampers", "Bulk Gift Boxes",
    ],
    "corporate-occasions": [
        "Work Anniversary Gifts", "Employee Birthday Gifts", "Achievement Awards",
    ],
}


def run_migration():
    db = SessionLocal()
    added = 0
    skipped = 0
    errors = 0

    try:
        # Build a slug → id lookup for all existing categories
        existing = {c.slug: c for c in db.query(models.Category).all()}
        print(f"Found {len(existing)} existing categories in database.\n")

        for l2_slug, leaf_names in LEAF_DATA.items():
            # Locate the L2 parent category
            l2_cat = existing.get(l2_slug)
            if not l2_cat:
                print(f"  [WARN] L2 parent slug '{l2_slug}' not found — skipping its leaves.")
                continue

            l1_cat = existing.get(
                next((c.slug for c in existing.values() if c.id == l2_cat.parent_id), None), None
            )
            l1_name = l1_cat.name if l1_cat else "?"

            print(f"  {l1_name} › {l2_cat.name}  ({len(leaf_names)} leaves)")

            for leaf_name in leaf_names:
                # Build a unique slug scoped to the L2 parent
                leaf_slug_base = f"{l2_slug}-{make_slug(leaf_name)}"
                leaf_slug = leaf_slug_base

                # If already exists, skip
                if leaf_slug in existing:
                    print(f"    ✓ Already exists: {leaf_name} ({leaf_slug})")
                    skipped += 1
                    continue

                # Handle duplicate slugs (rare edge case)
                counter = 1
                while leaf_slug in existing:
                    leaf_slug = f"{leaf_slug_base}-{counter}"
                    counter += 1

                new_cat = models.Category(
                    name=leaf_name,
                    slug=leaf_slug,
                    description=None,
                    image_url=None,
                    parent_id=l2_cat.id,
                )
                db.add(new_cat)
                db.flush()
                db.refresh(new_cat)
                existing[leaf_slug] = new_cat
                print(f"    + Added: {leaf_name} ({leaf_slug})")
                added += 1

        db.commit()
        print(f"\n{'='*55}")
        print(f"Migration complete: {added} added, {skipped} skipped, {errors} errors.")
        print(f"{'='*55}")

    except Exception as exc:
        print(f"\n[ERROR] {exc}")
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    run_migration()
