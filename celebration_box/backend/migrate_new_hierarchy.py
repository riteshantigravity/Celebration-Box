import sqlite3
import sys
import io

# Set UTF-8 encoding for stdout
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

def slugify(value, parent_prefix=None):
    slug = (
        value.lower()
        .replace("&", "and")
        .replace("/", "")
        .replace(" ", "-")
        .replace("--", "-")
        .replace("₹", "rs")
    )
    if parent_prefix:
        slug = f"{parent_prefix}-{slug}"
    return slug

# New category hierarchy based on user requirements
CATEGORIES = {
    "Birthday": {
        "image_url": "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&auto=format&fit=crop",
        "description": "Celebrate special moments with our curated birthday gift collections",
        "subcategories": {
            "Featured Picks": [
                "Gifts in 60 Mins",
                "All Birthday Gifts", 
                "Best Sellers",
                "New Arrivals",
                "Premium Gifts",
                "Personalized Gifts",
                "Gift Hampers",
                "Greeting Cards"
            ],
            "Gift By Recipient": [
                "For Her",
                "For Him",
                "For Kids",
                "For Friends",
                "For Wife",
                "For Husband",
                "For Girlfriend",
                "For Boyfriend",
                "For Mother",
                "For Father"
            ],
            "Gift By Interest": [
                "Plant Lover",
                "Foodies",
                "Music Lover",
                "Fashion Lover",
                "Pet Lover"
            ],
            "Age Based Gifts": [
                "1st Birthday",
                "10th Birthday",
                "18th Birthday",
                "21st Birthday",
                "25th Birthday",
                "50th Birthday"
            ],
            "Combo Gifts": [
                "Flowers & Cakes",
                "Flowers & Chocolates",
                "Gift Combos",
                "Luxury Gifts"
            ],
            "Unique Gifts": [
                "Jewelry",
                "Electronics",
                "Toys & Games",
                "Experiential Gifts",
                "Balloon Decoration"
            ],
            "Price Range": [
                "Under ₹500",
                "₹500 - ₹1000",
                "₹1000 - ₹2000",
                "Above ₹2000"
            ]
        }
    },
    "Anniversary": {
        "image_url": "https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?w=600&auto=format&fit=crop",
        "description": "Romantic and thoughtful anniversary gifts for your loved one",
        "subcategories": {
            "Featured Picks": [
                "All Anniversary Gifts",
                "Best Sellers",
                "New Arrivals",
                "Premium Gifts",
                "Luxury Gifts"
            ],
            "Gift By Recipient": [
                "For Husband",
                "For Wife",
                "For Couples",
                "For Parents"
            ],
            "Milestone Anniversaries": [
                "1st Anniversary",
                "5th Anniversary",
                "10th Anniversary",
                "25th Anniversary",
                "50th Anniversary"
            ],
            "Popular Categories": [
                "Cakes",
                "Flowers",
                "Personalized Gifts",
                "Chocolates",
                "Hampers",
                "Jewelry",
                "Home Decor",
                "Gift Sets"
            ],
            "Combo Gifts": [
                "Flowers & Cakes",
                "Flowers & Chocolates",
                "Anniversary Combos"
            ],
            "Special Gifts": [
                "Romantic Gifts",
                "Photo Frames",
                "Experiential Gifts",
                "Decorations",
                "Services"
            ],
            "Wedding Gifts": [
                "For Bride",
                "For Groom",
                "For Relatives",
                "For Friends"
            ]
        }
    },
    "Occasions": {
        "image_url": "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&auto=format&fit=crop",
        "description": "Perfect gifts for every special occasion and celebration",
        "subcategories": {
            "Congratulations": [
                "Graduation Gifts",
                "Promotion Gifts",
                "Achievement Gifts"
            ],
            "Housewarming": [
                "Plants",
                "Home Decor",
                "Gift Hampers"
            ],
            "Love & Romance": [
                "Romantic Flowers",
                "Personalized Gifts",
                "Chocolates"
            ],
            "Wedding": [
                "Wedding Gifts",
                "Couple Gifts",
                "Decor"
            ],
            "Baby Shower": [
                "Baby Gift Sets",
                "Toys",
                "Personalized Gifts"
            ],
            "Farewell": [
                "Memory Gifts",
                "Customized Frames"
            ],
            "Condolence": [
                "Sympathy Flowers",
                "Support Gifts"
            ],
            "Thank You": [
                "Appreciation Gifts",
                "Corporate Appreciation"
            ]
        }
    },
    "Flowers": {
        "image_url": "https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=600&auto=format&fit=crop",
        "description": "Fresh and beautiful flower arrangements for every emotion",
        "subcategories": {
            "Flower Types": [
                "Roses",
                "Carnations",
                "Lilies",
                "Orchids",
                "Gerberas",
                "Sunflowers",
                "Mixed Flowers",
                "Exotic Flowers",
                "Dried Flowers",
                "Daisies"
            ],
            "Occasion Flowers": [
                "Birthday Flowers",
                "Anniversary Flowers",
                "Wedding Flowers",
                "Congratulations Flowers",
                "Housewarming Flowers",
                "Romantic Flowers"
            ],
            "Arrangements": [
                "Flower Bouquets",
                "Flower Baskets",
                "Flower Arrangements",
                "Luxury Flowers"
            ],
            "Flower Combos": [
                "Flowers & Cakes",
                "Flowers & Chocolates",
                "Flower Hampers"
            ],
            "Color Based Flowers": [
                "Red",
                "Pink",
                "Yellow",
                "White",
                "Blue",
                "Purple",
                "Pastel"
            ]
        }
    },
    "Festive Sale": {
        "image_url": "https://images.unsplash.com/photo-1512886082-6e7916cb0b03?w=600&auto=format&fit=crop",
        "description": "Celebrate festivals with our special curated gift collections",
        "subcategories": {
            "Diwali": [
                "Diwali Hampers",
                "Diyas",
                "Dry Fruits",
                "Sweets"
            ],
            "Christmas": [
                "Christmas Gifts",
                "Decorations",
                "Cakes"
            ],
            "New Year": [
                "New Year Gift Sets",
                "Party Hampers"
            ],
            "Raksha Bandhan": [
                "Rakhi",
                "Rakhi Combos",
                "Sweets"
            ],
            "Valentine's Day": [
                "Romantic Gifts",
                "Roses",
                "Chocolates"
            ],
            "Mother's Day": [
                "Gifts For Mother",
                "Flowers",
                "Personalized Gifts"
            ],
            "Father's Day": [
                "Gifts For Father",
                "Grooming Kits"
            ],
            "Eid": [
                "Sweet Hampers",
                "Gift Boxes"
            ],
            "Holi": [
                "Holi Hampers",
                "Organic Colors"
            ]
        }
    },
    "Corporate": {
        "image_url": "https://images.unsplash.com/photo-1521791136368-1a8df3f95b35?w=600&auto=format&fit=crop",
        "description": "Professional corporate gifting solutions for businesses",
        "subcategories": {
            "Employee Gifts": [
                "Joining Kits",
                "Welcome Kits",
                "Reward Gifts"
            ],
            "Client Gifts": [
                "Premium Hampers",
                "Luxury Gifts"
            ],
            "Festival Gifting": [
                "Diwali Hampers",
                "New Year Hampers"
            ],
            "Branding & Merchandise": [
                "Customized Mugs",
                "Customized Bottles",
                "T-Shirts",
                "Diaries"
            ],
            "Bulk Orders": [
                "Bulk Hampers",
                "Bulk Gift Boxes"
            ],
            "Corporate Occasions": [
                "Work Anniversary Gifts",
                "Employee Birthday Gifts",
                "Achievement Awards"
            ]
        }
    }
}

def migrate_categories():
    db_path = "celebration_box.db"
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    try:
        # Remove unique constraint from name column if it exists
        try:
            cursor.execute("CREATE TABLE categories_backup AS SELECT * FROM categories")
            cursor.execute("DROP TABLE categories")
            cursor.execute("""
                CREATE TABLE categories (
                    id INTEGER PRIMARY KEY,
                    name TEXT NOT NULL,
                    slug TEXT NOT NULL UNIQUE,
                    description TEXT,
                    image_url TEXT,
                    occasion_group TEXT,
                    parent_id INTEGER,
                    mega_menu_group TEXT,
                    is_badge_new BOOLEAN DEFAULT 0,
                    FOREIGN KEY (parent_id) REFERENCES categories(id)
                )
            """)
            cursor.execute("INSERT INTO categories SELECT * FROM categories_backup")
            cursor.execute("DROP TABLE categories_backup")
            print("Removed unique constraint from name column")
        except Exception as e:
            print(f"Note: {e}")
        
        # Clear existing categories
        cursor.execute("DELETE FROM categories")
        print("Cleared existing categories")
        
        # Insert parent categories
        parent_ids = {}
        for parent_name, parent_data in CATEGORIES.items():
            cursor.execute("""
                INSERT INTO categories (name, slug, description, image_url, parent_id)
                VALUES (?, ?, ?, ?, NULL)
            """, (parent_name, slugify(parent_name), parent_data["description"], parent_data["image_url"]))
            parent_id = cursor.lastrowid
            parent_ids[parent_name] = parent_id
            print(f"Created parent category: {parent_name} (ID: {parent_id})")
        
        # Insert subcategories with mega_menu_group
        for parent_name, parent_data in CATEGORIES.items():
            parent_id = parent_ids[parent_name]
            parent_slug = slugify(parent_name)
            for group_name, subcategories in parent_data["subcategories"].items():
                group_slug = slugify(group_name)
                for sub_name in subcategories:
                    # Include group name in slug to ensure uniqueness within parent
                    sub_slug = slugify(sub_name, f"{parent_slug}-{group_slug}")
                    try:
                        cursor.execute("""
                            INSERT INTO categories (name, slug, description, image_url, parent_id, mega_menu_group)
                            VALUES (?, ?, ?, ?, ?, ?)
                        """, (sub_name, sub_slug, "", None, parent_id, group_slug))
                        print(f"  Created subcategory: {sub_name} (slug: {sub_slug}) in group {group_name}")
                    except sqlite3.IntegrityError as e:
                        print(f"  ERROR: Duplicate slug {sub_slug} for {sub_name} in {parent_name} > {group_name}")
                        raise
        
        conn.commit()
        print("\n✅ Successfully migrated to new category hierarchy!")
        print(f"Total parent categories: {len(parent_ids)}")
        
        # Print summary
        cursor.execute("SELECT COUNT(*) FROM categories WHERE parent_id IS NULL")
        parent_count = cursor.fetchone()[0]
        cursor.execute("SELECT COUNT(*) FROM categories WHERE parent_id IS NOT NULL")
        child_count = cursor.fetchone()[0]
        print(f"Total parent categories in DB: {parent_count}")
        print(f"Total subcategories in DB: {child_count}")
        
    except Exception as e:
        conn.rollback()
        print(f"❌ Error during migration: {e}")
        sys.exit(1)
    finally:
        conn.close()

if __name__ == "__main__":
    migrate_categories()
