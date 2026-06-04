import os
import sys

# Ensure backend folder is in path for imports
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database import SessionLocal
from app import models

SUBCATEGORIES_DATA = {
    "Must Haves": [
        ("Gifts in 60 mins", "gifts-in-60-mins", "Express delivery birthday gifts delivered within one hour."),
        ("Cakes", "birthday-cakes", "Delicious freshly baked cakes for birthday celebrations."),
        ("Flowers", "birthday-flowers", "Fresh roses, orchids, lilies and birthday floral arrangements."),
        ("Flowers n Cakes", "flowers-n-cakes", "Perfect combos of fresh flowers and delicious birthday cakes."),
        ("Flowers n Chocolates", "flowers-n-chocolates", "Sweeten their day with floral bouquets and gourmet chocolates."),
        ("Personalised Gifts", "birthday-personalised", "Custom engraved mugs, cushions, photo frames, and keepsakes."),
        ("Plants", "birthday-plants", "Good luck jade plants, peace lilies, and air-purifying birthday greens."),
        ("Combos", "birthday-combos", "Handpicked combinations of flowers, cakes, cards, and custom items."),
        ("Chocolates", "birthday-chocolates", "Masterful artisanal chocolate boxes and luxury truffles."),
        ("Gift Hampers", "birthday-hampers", "Royal pre-curated birthday gift baskets loaded with premium items."),
        ("Greeting Cards", "birthday-cards", "Gold-foiled greeting cards with custom hand-written wishes."),
        ("Hatke Gifts", "birthday-hatke", "Unique, unconventional, and quirky birthday surprise gifts.")
    ],
    "Prime Picks": [
        ("Bestsellers", "birthday-bestsellers", "The most loved and top-selling birthday hampers."),
        ("LUXE Birthday", "birthday-luxe", "Ultra-premium, royal gift assortments for special milestones."),
        ("Healthy Cakes", "birthday-healthy-cakes", "Gluten-free, sugar-free, and vegan birthday cakes."),
        ("Zodiac Gifts", "birthday-zodiac", "Astrology-inspired gifts tailored for their sun sign."),
        ("Premium Gifts", "birthday-premium", "High-end corporate style premium leather and brass gift hampers."),
        ("Unusual Gifts", "birthday-unusual", "Out-of-the-box and surprising gifts that break the monotony."),
        ("Midnight Delivery", "birthday-midnight", "Gifts curated for midnight delivery surprises."),
        ("Return Gifts", "birthday-return-gifts", "Thoughtful favors and return gifts for birthday party guests."),
        ("Pet Gifts", "birthday-pet-gifts", "Cute toys, treats, and birthday accessories for pets.")
    ],
    "Personal Picks": [
        ("Plant Lover", "birthday-plant-lover", "Curated gardening kits and aesthetic desk planters."),
        ("Wanderer", "birthday-wanderer", "Travel organizers, custom passports covers, and flask combos."),
        ("Foodies", "birthday-foodies", "Gourmet snack baskets, exotic cheese hampers, and healthy bars."),
        ("Music Fan", "birthday-music", "Bluetooth speakers, retro music card players, and personalized picks."),
        ("Fashionista", "birthday-fashionista", "Chic vanity kits, personalized wallets, and luxury perfumes.")
    ],
    "Unique Gifting": [
        ("Spiritual Gifts", "birthday-spiritual", "Brass idols, aromatic incense burners, and positive energy crystals."),
        ("Jewellery", "birthday-jewellery", "Silver pendants, customized name bracelets, and luxury accessories."),
        ("Experiential Gifts", "birthday-experiential", "Guitarist-on-call, private dining vouchers, and digital gifts."),
        ("Electronics", "birthday-electronics", "Smart watches, ambient lights, and custom sound gadgets."),
        ("Exotic Flowers", "birthday-exotic-flowers", "Imported tulips, blue hydrangeas, and luxury carnations."),
        ("Toys n Games", "birthday-toys-games", "Board games, soft toys, and interactive sets for all ages."),
        ("Balloon Decor", "birthday-balloon-decor", "Home birthday balloon arrangements and metallic arch kits.")
    ]
}

DUMMY_PRODUCTS = [
    {
        "name": "60-Min Express Rose Box",
        "category_slug": "gifts-in-60-mins",
        "description": "Red roses in a velvet round box delivered within 60 minutes.",
        "price": 1299.0,
        "discount_price": 999.0,
        "image_url": "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=500",
        "stock": 25,
        "is_customizable": False,
        "type": "hamper",
        "tags": ["birthday", "flowers", "express"]
    },
    {
        "name": "Choco-Fudge Birthday Truffle Cake",
        "category_slug": "birthday-cakes",
        "description": "Rich 500g chocolate fudge cake with happy birthday plaque.",
        "price": 899.0,
        "discount_price": 799.0,
        "image_url": "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=500",
        "stock": 30,
        "is_customizable": False,
        "type": "hamper",
        "tags": ["birthday", "cake", "chocolate"]
    },
    {
        "name": "Personalized Birthday Photo Cushion & Mug Combo",
        "category_slug": "birthday-personalised",
        "description": "Customized pillow and ceramic coffee mug printed with your memory photo.",
        "price": 699.0,
        "discount_price": 549.0,
        "image_url": "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=500",
        "stock": 100,
        "is_customizable": True,
        "type": "hamper",
        "tags": ["birthday", "personalized"]
    },
    {
        "name": "Premium Birthday Tulip Vase",
        "category_slug": "birthday-exotic-flowers",
        "description": "Elegant glass vase containing ten imported pink and yellow tulips.",
        "price": 2499.0,
        "discount_price": 2199.0,
        "image_url": "https://images.unsplash.com/photo-1513201099705-a9746e1e201f?w=500",
        "stock": 15,
        "is_customizable": False,
        "type": "hamper",
        "tags": ["birthday", "flowers", "premium"]
    },
    {
        "name": "Self-Watering Emerald Jade Planter",
        "category_slug": "birthday-plants",
        "description": "Good luck jade plant in a self-watering white planter, with birthday card.",
        "price": 499.0,
        "discount_price": 399.0,
        "image_url": "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=500",
        "stock": 50,
        "is_customizable": False,
        "type": "addon",
        "tags": ["birthday", "plants", "green"]
    },
    {
        "name": "Royal Gold Glow Birthday Hamper",
        "category_slug": "birthday-luxe",
        "description": "Luxe gift set featuring premium golden candle, Lindt chocolate box, gold spoon, and jasmine mist.",
        "price": 4500.0,
        "discount_price": 3999.0,
        "image_url": "https://images.unsplash.com/photo-1513201099705-a9746e1e201f?w=500",
        "stock": 10,
        "is_customizable": True,
        "type": "hamper",
        "tags": ["birthday", "luxe", "premium"]
    },
    {
        "name": "Handmade Brass Buddha Idols & Incense Combo",
        "category_slug": "birthday-spiritual",
        "description": "Elegant spiritual birthday gift featuring small brass Buddha statue and organic lavender incense stick pack.",
        "price": 1599.0,
        "discount_price": 1299.0,
        "image_url": "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=500",
        "stock": 20,
        "is_customizable": False,
        "type": "hamper",
        "tags": ["birthday", "spiritual", "peace"]
    },
    {
        "name": "Birthday Party Pastel Metallic Balloon Arch Set",
        "category_slug": "birthday-balloon-decor",
        "description": "A set of 100 high-quality metallic and chrome balloons with arch strip for home decoration.",
        "price": 899.0,
        "discount_price": 599.0,
        "image_url": "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=500",
        "stock": 40,
        "is_customizable": False,
        "type": "addon",
        "tags": ["birthday", "balloons", "decor"]
    }
]

def seed_subcategories():
    db = SessionLocal()
    try:
        # Find Birthday Gifts parent category
        birthday_parent = db.query(models.Category).filter(models.Category.slug == "birthday-gifts").first()
        if not birthday_parent:
            print("Error: Birthday Gifts parent category ('birthday-gifts') not found! Run main seed first.")
            return

        print(f"Parent category Birthday Gifts ID: {birthday_parent.id}")

        # Seed categories
        category_map = {}
        for group_name, subcats in SUBCATEGORIES_DATA.items():
            for name, slug, desc in subcats:
                # Check if subcategory already exists by slug or name
                existing = db.query(models.Category).filter(
                    (models.Category.slug == slug) | (models.Category.name == name)
                ).first()
                if not existing:
                    new_cat = models.Category(
                        name=name,
                        slug=slug,
                        description=desc,
                        image_url=None,
                        occasion_group="personal-relationships",
                        parent_id=birthday_parent.id
                    )
                    db.add(new_cat)
                    db.flush()
                    category_map[slug] = new_cat.id
                    print(f"Created subcategory: {name} (/{slug})")
                else:
                    category_map[slug] = existing.id
                    # Update parent_id if missing
                    if existing.parent_id != birthday_parent.id:
                        existing.parent_id = birthday_parent.id
                        print(f"Updated parent_id of {existing.name} to {birthday_parent.id}")
        
        db.commit()

        # Seed dummy products
        for prod in DUMMY_PRODUCTS:
            slug = prod["name"].lower().replace(" ", "-").replace("&", "and")
            existing_prod = db.query(models.Product).filter(models.Product.slug == slug).first()
            if not existing_prod:
                cat_id = category_map.get(prod["category_slug"])
                if not cat_id:
                    # Fallback to main birthday category if slug map is off
                    cat_id = birthday_parent.id

                import json
                new_prod = models.Product(
                    name=prod["name"],
                    slug=slug,
                    description=prod["description"],
                    price=prod["price"],
                    discount_price=prod["discount_price"],
                    image_url=prod["image_url"],
                    stock=prod["stock"],
                    category_id=cat_id,
                    is_customizable=prod["is_customizable"],
                    type=prod["type"],
                    tags=json.dumps(prod["tags"]),
                    emotions=json.dumps(["emotional", "luxury"])
                )
                db.add(new_prod)
                print(f"Created product: {prod['name']}")
            else:
                print(f"Product already exists: {prod['name']}")

        db.commit()
        print("Birthday subcategories and dummy products seeded successfully!")

    except Exception as e:
        print(f"Error seeding subcategories: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_subcategories()
