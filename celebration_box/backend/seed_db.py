import os
import sys
import datetime

# Ensure backend folder is in path for imports
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database import SessionLocal, engine, Base
from app import models, auth

def seed():
    print("Recreating database tables...")
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        print("Creating admin account...")
        admin_pass = auth.get_password_hash("adminpassword")
        admin = models.User(
            email="admin@celebrationbox.com",
            password_hash=admin_pass,
            full_name="Celebration Box Administrator",
            phone="+919876543210",
            role="admin"
        )
        db.add(admin)
        
        print("Creating default customer account...")
        customer_pass = auth.get_password_hash("customerpassword")
        customer = models.User(
            email="customer@celebrationbox.com",
            password_hash=customer_pass,
            full_name="Elena Gilbert",
            phone="+919876543211",
            role="customer"
        )
        db.add(customer)
        db.commit()
        db.refresh(customer)
        
        print("Creating addresses...")
        address = models.Address(
            user_id=customer.id,
            title="Home Address",
            recipient_name="Elena Gilbert",
            phone="+919876543211",
            address_line="123 Mystic Falls Lane, Sector 4",
            city="New Delhi",
            state="Delhi",
            postal_code="110001",
            is_default=True
        )
        db.add(address)

        print("Creating categories hierarchy...")
        categories_to_create = [
            # Main Categories (parent = None)
            {"name": "Birthday", "slug": "birthday", "desc": "Explore handcrafted birthday surprise hampers, balloons, and customized options.", "parent": None, "img": "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=800&auto=format&fit=crop"},
            {"name": "Anniversary", "slug": "anniversary", "desc": "Celebrate love and lifelong partnership with milestones, flutes, and premium hampers.", "parent": None, "img": "https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?w=800&auto=format&fit=crop"},
            {"name": "Occasions", "slug": "occasions", "desc": "Curated collections for all life events, moments of joy, and traditional festivals.", "parent": None, "img": "https://images.unsplash.com/photo-1512886082-6e7916cb0b03?w=800&auto=format&fit=crop"},
            {"name": "Flowers", "slug": "flowers", "desc": "Premium fresh bouquets, roses, mixed flowers, and carnations designed for elegance.", "parent": None, "img": "https://images.unsplash.com/photo-1519741497674-611481863552?w=800&auto=format&fit=crop"},
            {"name": "Festive Sale", "slug": "festive-sale", "desc": "Traditional festivals, Diwali specials, Christmas, Rakhi and seasonal vibes.", "parent": None, "img": "https://images.unsplash.com/photo-1607344645866-009c320c5ab8?w=800&auto=format&fit=crop"},
            {"name": "Corporate", "slug": "corporate", "desc": "Premium corporate gifting, customized employee kits, and client appreciation.", "parent": None, "img": "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&auto=format&fit=crop"},

            # Sub-categories under Birthday
            {"name": "Featured Picks", "slug": "birthday-featured", "desc": "Bestsellers, Gifts in 60 Mins, Premium Gifts, Greeting Cards.", "parent": "Birthday", "img": None},
            {"name": "Gift By Recipient", "slug": "birthday-recipient", "desc": "Gifts for Her, Him, Kids, Friends, Parents, Wife, Husband.", "parent": "Birthday", "img": None},
            {"name": "Gift By Interest", "slug": "birthday-interest", "desc": "Gifts for Plant Lovers, Foodies, Music Lovers, Pet Lovers.", "parent": "Birthday", "img": None},
            {"name": "Age Based Gifts", "slug": "birthday-age", "desc": "Milestone ages: 1st, 10th, 18th, 21st, 25th, 50th birthday.", "parent": "Birthday", "img": None},
            {"name": "Combo Gifts", "slug": "birthday-combos", "desc": "Flowers & Cakes, Flowers & Chocolates, Gift Combos.", "parent": "Birthday", "img": None},
            {"name": "Unique Gifts", "slug": "birthday-unique", "desc": "Jewelry, Electronics, Toys & Games, Balloon Decorations.", "parent": "Birthday", "img": None},
            {"name": "Price Range", "slug": "birthday-price", "desc": "Under ₹500, ₹500 - ₹1000, ₹1000 - ₹2000, Above ₹2000.", "parent": "Birthday", "img": None},

            # Sub-categories under Anniversary
            {"name": "Featured Picks", "slug": "anniversary-featured", "desc": "Bestsellers, Premium Gifts, New Arrivals, Luxe Gifting.", "parent": "Anniversary", "img": None},
            {"name": "Gift By Recipient", "slug": "anniversary-recipient", "desc": "Anniversary gifts for Wife, Husband, Couples, Parents.", "parent": "Anniversary", "img": None},
            {"name": "Milestone Anniversaries", "slug": "anniversary-milestone", "desc": "1st, 5th, 10th, 25th, 50th Anniversary gifts.", "parent": "Anniversary", "img": None},
            {"name": "Popular Categories", "slug": "anniversary-popular", "desc": "Anniversary Cakes, Flowers, Personalized Gifts, Chocolates.", "parent": "Anniversary", "img": None},
            {"name": "Combo Gifts", "slug": "anniversary-combos", "desc": "Anniversary Flowers & Cakes, Flowers & Chocolates combos.", "parent": "Anniversary", "img": None},
            {"name": "Special Gifts", "slug": "anniversary-special", "desc": "Romantic Gifts, Photo Frames, Experiential Gifts, Decor.", "parent": "Anniversary", "img": None},
            {"name": "Wedding Gifts", "slug": "anniversary-wedding", "desc": "Gifts for Bride, Groom, Relatives, Friends.", "parent": "Anniversary", "img": None},

            # Sub-categories under Occasions
            {"name": "Congratulations", "slug": "occasions-congratulations", "desc": "Graduation Gifts, Promotion Gifts, Achievement Gifts.", "parent": "Occasions", "img": None},
            {"name": "Housewarming", "slug": "occasions-housewarming", "desc": "Plants, Home Decor, Gift Hampers.", "parent": "Occasions", "img": None},
            {"name": "Love & Romance", "slug": "occasions-love-romance", "desc": "Romantic Flowers, Personalized Gifts, Chocolates.", "parent": "Occasions", "img": None},
            {"name": "Wedding", "slug": "occasions-wedding", "desc": "Wedding Gifts, Couple Gifts, Decor.", "parent": "Occasions", "img": None},
            {"name": "Baby Shower", "slug": "occasions-baby-shower", "desc": "Baby Gift Sets, Toys, Personalized Gifts.", "parent": "Occasions", "img": None},
            {"name": "Farewell", "slug": "occasions-farewell", "desc": "Memory Gifts, Customized Frames.", "parent": "Occasions", "img": None},
            {"name": "Condolence", "slug": "occasions-condolence", "desc": "Sympathy Flowers, Support Gifts.", "parent": "Occasions", "img": None},
            {"name": "Thank You", "slug": "occasions-thank-you", "desc": "Appreciation Gifts, Corporate Appreciation.", "parent": "Occasions", "img": None},

            # Sub-categories under Flowers
            {"name": "Flower Types", "slug": "flowers-types", "desc": "Roses, Carnations, Lilies, Orchids, Gerberas, Sunflowers.", "parent": "Flowers", "img": None},
            {"name": "Occasion Flowers", "slug": "flowers-occasions", "desc": "Birthday Flowers, Anniversary Flowers, Romantic Flowers.", "parent": "Flowers", "img": None},
            {"name": "Arrangements", "slug": "flowers-arrangements", "desc": "Flower Bouquets, Flower Baskets, Luxury Flowers.", "parent": "Flowers", "img": None},
            {"name": "Flower Combos", "slug": "flowers-combos", "desc": "Flowers & Cakes, Flowers & Chocolates, Flower Hampers.", "parent": "Flowers", "img": None},
            {"name": "Color Based Flowers", "slug": "flowers-colors", "desc": "Red, Pink, Yellow, White, Blue, Purple, Pastel.", "parent": "Flowers", "img": None},

            # Sub-categories under Festive Sale
            {"name": "Diwali", "slug": "festive-diwali", "desc": "Diwali Hampers, Diyas, Dry Fruits, Sweets.", "parent": "Festive Sale", "img": None},
            {"name": "Christmas", "slug": "festive-christmas", "desc": "Christmas Gifts, Decorations, Cakes.", "parent": "Festive Sale", "img": None},
            {"name": "New Year", "slug": "festive-new-year", "desc": "New Year Gift Sets, Party Hampers.", "parent": "Festive Sale", "img": None},
            {"name": "Raksha Bandhan", "slug": "festive-rakhi", "desc": "Rakhi, Rakhi Combos, Sweets.", "parent": "Festive Sale", "img": None},
            {"name": "Valentine's Day", "slug": "festive-valentines", "desc": "Romantic Gifts, Roses, Chocolates.", "parent": "Festive Sale", "img": None},
            {"name": "Mother's Day", "slug": "festive-mothers", "desc": "Gifts For Mother, Flowers, Personalized Gifts.", "parent": "Festive Sale", "img": None},
            {"name": "Father's Day", "slug": "festive-fathers", "desc": "Gifts For Father, Grooming Kits.", "parent": "Festive Sale", "img": None},
            {"name": "Eid", "slug": "festive-eid", "desc": "Sweet Hampers, Gift Boxes.", "parent": "Festive Sale", "img": None},
            {"name": "Holi", "slug": "festive-holi", "desc": "Holi Hampers, Organic Colors.", "parent": "Festive Sale", "img": None},

            # Sub-categories under Corporate
            {"name": "Employee Gifts", "slug": "corporate-employee", "desc": "Joining Kits, Welcome Kits, Reward Gifts.", "parent": "Corporate", "img": None},
            {"name": "Client Gifts", "slug": "corporate-client", "desc": "Premium Hampers, Luxury Gifts.", "parent": "Corporate", "img": None},
            {"name": "Festival Gifting", "slug": "corporate-festivals", "desc": "Diwali Hampers, New Year Hampers.", "parent": "Corporate", "img": None},
            {"name": "Branding & Merchandise", "slug": "corporate-branding", "desc": "Customized Mugs, Customized Bottles, Diaries.", "parent": "Corporate", "img": None},
            {"name": "Bulk Orders", "slug": "corporate-bulk", "desc": "Bulk Hampers, Bulk Gift Boxes.", "parent": "Corporate", "img": None},
            {"name": "Corporate Occasions", "slug": "corporate-occasions", "desc": "Work Anniversary Gifts, Employee Birthday Gifts.", "parent": "Corporate", "img": None},
        ]

        db_categories = {}
        for cat in categories_to_create:
            parent_id = None
            if cat["parent"]:
                parent_obj = db_categories.get(cat["parent"])
                if parent_obj:
                    parent_id = parent_obj.id
            
            db_cat = models.Category(
                name=cat["name"],
                slug=cat["slug"],
                description=cat["desc"],
                image_url=cat["img"],
                parent_id=parent_id
            )
            db.add(db_cat)
            db.commit()
            db.refresh(db_cat)
            # Use parent + sub key to avoid collision since "Featured Picks" exists under multiple parents
            key = f"{cat['parent']}-{cat['name']}" if cat["parent"] else cat["name"]
            db_categories[key] = db_cat

        print("Creating customization options...")
        # Packaging
        opt_box1 = models.CustomizationOption(name="Premium Pine Wood Box (Slider Lid)", category="packaging", price=650.0, image_url="https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=400&auto=format&fit=crop")
        opt_box2 = models.CustomizationOption(name="Velvet Pull-Out Drawer Box", category="packaging", price=550.0, image_url="https://images.unsplash.com/photo-1512909006721-3d6018887383?w=400&auto=format&fit=crop")
        opt_box3 = models.CustomizationOption(name="Classic Rose Gold Satin Box", category="packaging", price=350.0, image_url="https://images.unsplash.com/photo-1607344645866-009c320c5ab8?w=400&auto=format&fit=crop")
        
        # Greeting Cards
        opt_card1 = models.CustomizationOption(name="Gold Foil Birthday Greeting Card", category="card", price=120.0, image_url="https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=400&auto=format&fit=crop")
        opt_card2 = models.CustomizationOption(name="Floral Wedding Wishes Card", category="card", price=150.0, image_url="https://images.unsplash.com/photo-1527529482837-4698179dc6ce?w=400&auto=format&fit=crop")
        opt_card3 = models.CustomizationOption(name="Elegant Anniversary Greeting Card", category="card", price=120.0, image_url="https://images.unsplash.com/photo-1513151233558-d860c5398176?w=400&auto=format&fit=crop")
        opt_card4 = models.CustomizationOption(name="Simple Custom Notes Card", category="card", price=50.0, image_url="https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=400&auto=format&fit=crop")
        
        # Ribbons
        opt_rib1 = models.CustomizationOption(name="Champagne Gold Satin Ribbon", category="ribbon", price=50.0, image_url="https://images.unsplash.com/photo-1544816155-12df9643f363?w=400&auto=format&fit=crop")
        opt_rib2 = models.CustomizationOption(name="Burgundy Velvet Bow", category="ribbon", price=75.0, image_url="")
        
        # Add-on items
        opt_add1 = models.CustomizationOption(name="Premium Handcrafted Chocolates (Pack of 12)", category="addon_item", price=450.0, image_url="https://images.unsplash.com/photo-1548907040-4d42b5212c10?w=400&auto=format&fit=crop")
        opt_add2 = models.CustomizationOption(name="Scented Soy Candle (Lavender & Sage)", category="addon_item", price=380.0, image_url="https://images.unsplash.com/photo-1603006905003-be475563bc59?w=400&auto=format&fit=crop")
        opt_add3 = models.CustomizationOption(name="Cozy Velvet Sleeping Mask", category="addon_item", price=250.0, image_url="https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=400&auto=format&fit=crop")
        opt_add4 = models.CustomizationOption(name="Warm White LED Fairy Lights", category="addon_item", price=120.0, image_url="https://images.unsplash.com/photo-1558244661-d248897f7bc4?w=400&auto=format&fit=crop")
        opt_add5 = models.CustomizationOption(name="Mini Red Velvet Teddy Bear", category="addon_item", price=299.0, image_url="https://images.unsplash.com/photo-1559251606-c623743a6d76?w=400&auto=format&fit=crop")
        
        db.add_all([
            opt_box1, opt_box2, opt_box3, 
            opt_card1, opt_card2, opt_card3, opt_card4, 
            opt_rib1, opt_rib2,
            opt_add1, opt_add2, opt_add3, opt_add4, opt_add5
        ])
        db.commit()

        print("Creating pre-defined dummy products...")
        products_to_seed = [
            # Birthday subcategories
            {"name": "Ultimate Birthday Celebration Hamper", "slug": "birthday-celebration-hamper", "price": 3499.0, "desc": "Curated luxury gift box containing chocolates, soy candle, mug, and card.", "img": "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=800&auto=format&fit=crop", "parent": "Birthday", "sub": "Featured Picks"},
            {"name": "Chocolate Truffle Birthday Cake", "slug": "birthday-truffle-cake", "price": 999.0, "desc": "Decadent multi-layered chocolate truffle cake perfect for birthday celebrations.", "img": "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&auto=format&fit=crop", "parent": "Birthday", "sub": "Combo Gifts"},
            {"name": "Red Rose Birthday Bouquet", "slug": "birthday-rose-bouquet", "price": 1499.0, "desc": "Vibrant and elegant premium red roses arrangement with gypsophila.", "img": "https://images.unsplash.com/photo-1519741497674-611481863552?w=800&auto=format&fit=crop", "parent": "Birthday", "sub": "Combo Gifts"},

            # Anniversary subcategories
            {"name": "Champagne & Satin Luxe Box", "slug": "anniversary-luxe-box", "price": 5499.0, "desc": "VIP hamper containing two gold flutes, non-alcoholic champagne, and satin ribbons.", "img": "https://images.unsplash.com/photo-1512909006721-3d6018887383?w=800&auto=format&fit=crop", "parent": "Anniversary", "sub": "Featured Picks"},
            {"name": "Milestone Anniversary Heart Cake", "slug": "anniversary-heart-cake", "price": 1299.0, "desc": "Lovely heart-shaped red velvet cake for milestone anniversaries.", "img": "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&auto=format&fit=crop", "parent": "Anniversary", "sub": "Popular Categories"},
            {"name": "Premium White Lily Anniversary Vase", "slug": "anniversary-lily-vase", "price": 2199.0, "desc": "Stunning fresh white lilies and eucalyptus arrangement in a luxury glass vase.", "img": "https://images.unsplash.com/photo-1519741497674-611481863552?w=800&auto=format&fit=crop", "parent": "Anniversary", "sub": "Popular Categories"},

            # Occasions subcategories
            {"name": "Success Celebration treats", "slug": "success-treats-box", "price": 2499.0, "desc": "Assorted gourmet nuts, congratulations card, and non-alcoholic sparkling wine.", "img": "https://images.unsplash.com/photo-1513151233558-d860c5398176?w=800&auto=format&fit=crop", "parent": "Occasions", "sub": "Congratulations"},
            {"name": "Sweet Apology Macarons Box", "slug": "apology-macarons-box", "price": 1299.0, "desc": "Pastebox of 12 assorted French macarons with a custom sorry notes card.", "img": "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=800&auto=format&fit=crop", "parent": "Occasions", "sub": "Thank You"},
            {"name": "Cutesy Little Lamb Welcome Hamper", "slug": "baby-welcome-hamper", "price": 3199.0, "desc": "Organic cotton baby clothes, toy lamb, and milestone markers for new parents.", "img": "https://images.unsplash.com/photo-1515488042361-404e9250afef?w=800&auto=format&fit=crop", "parent": "Occasions", "sub": "Baby Shower"},

            # Flowers subcategories
            {"name": "Premium Sunflowers & Carnations Bouquet", "slug": "premium-sunflowers", "price": 1799.0, "desc": "Vibrant sunflowers combined with baby pink carnations and green highlights.", "img": "https://images.unsplash.com/photo-1519741497674-611481863552?w=800&auto=format&fit=crop", "parent": "Flowers", "sub": "Arrangements"},
            {"name": "Exotic Orchid Arrangement", "slug": "exotic-orchids", "price": 2799.0, "desc": "Fresh luxury orchids arranged in a premium ceramic pot.", "img": "https://images.unsplash.com/photo-1519741497674-611481863552?w=800&auto=format&fit=crop", "parent": "Flowers", "sub": "Flower Types"},

            # Festive Sale subcategories
            {"name": "Traditional Diwali Sweets & Diya Box", "slug": "diwali-sweets-diyas", "price": 1899.0, "desc": "Fresh Kaju Katli sweets with two handcrafted decorative clay diyas.", "img": "https://images.unsplash.com/photo-1607344645866-009c320c5ab8?w=800&auto=format&fit=crop", "parent": "Festive Sale", "sub": "Diwali"},
            {"name": "Bhaiya Bhabhi Designer Rakhi Set", "slug": "bhaiya-bhabhi-rakhi-set", "price": 699.0, "desc": "Stunning pearl and zardosi rakhi set with roli chawal packs.", "img": "https://images.unsplash.com/photo-1607344645866-009c320c5ab8?w=800&auto=format&fit=crop", "parent": "Festive Sale", "sub": "Raksha Bandhan"},

            # Corporate subcategories
            {"name": "Executive Onboarding Kit", "slug": "executive-onboarding-kit", "price": 2999.0, "desc": "Custom engraved vacuum bottle, metal pen, A5 leather diary, and laptop stand.", "img": "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&auto=format&fit=crop", "parent": "Corporate", "sub": "Employee Gifts"},
            {"name": "VIP Client Appreciation Box", "slug": "client-appreciation-box", "price": 4999.0, "desc": "Artisanal dark chocolate bars, dry fruits jar, and premium card holder.", "img": "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&auto=format&fit=crop", "parent": "Corporate", "sub": "Client Gifts"},
        ]

        seeded_products = []
        for p in products_to_seed:
            key = f"{p['parent']}-{p['sub']}"
            cat_obj = db_categories.get(key)
            if not cat_obj:
                print(f"Error finding category key: {key} for product: {p['name']}")
                continue
                
            db_product = models.Product(
                name=p["name"],
                slug=p["slug"],
                description=p["desc"],
                price=p["price"],
                discount_price=p["price"] * 0.9, # default small discount
                image_url=p["img"],
                stock=25,
                category_id=cat_obj.id,
                is_customizable=True,
                type="hamper"
            )
            db.add(db_product)
            db.commit()
            db.refresh(db_product)
            seeded_products.append(db_product)
        
        # Primary product for reviews/wishlists/images
        p1 = seeded_products[0] if len(seeded_products) > 0 else None
        p2 = seeded_products[1] if len(seeded_products) > 1 else None

        if p1 and p2:
            print("Creating secondary images...")
            img1 = models.ProductImage(product_id=p1.id, image_url=p1.image_url)
            img2 = models.ProductImage(product_id=p1.id, image_url=p2.image_url)
            db.add_all([img1, img2])
            
            print("Creating reviews...")
            rev1 = models.Review(
                user_id=customer.id,
                product_id=p1.id,
                rating=5,
                comment="Absolutely beautiful packing! Gifted it and they loved it."
            )
            rev2 = models.Review(
                user_id=customer.id,
                product_id=p2.id,
                rating=4,
                comment="High quality product! Highly recommended."
            )
            db.add_all([rev1, rev2])
            
        print("Creating coupons...")
        c1 = models.Coupon(
            code="WELCOME10",
            discount_percentage=10.0,
            max_discount=500.0,
            min_order_value=1000.0,
            active=True
        )
        c2 = models.Coupon(
            code="FESTIVE25",
            discount_percentage=25.0,
            max_discount=2000.0,
            min_order_value=3000.0,
            active=True
        )
        db.add_all([c1, c2])
        
        db.commit()
        print("Database seeded successfully!")
        
    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed()
