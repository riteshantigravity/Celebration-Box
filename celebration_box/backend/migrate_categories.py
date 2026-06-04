import sqlite3, os, sys

DB_PATH = os.path.join(os.path.dirname(__file__), "celebration_box.db")
conn = sqlite3.connect(DB_PATH)
cur = conn.cursor()

cur.execute("PRAGMA table_info(categories)")
existing_cols = {row[1] for row in cur.fetchall()}

if "mega_menu_group" not in existing_cols:
    cur.execute("ALTER TABLE categories ADD COLUMN mega_menu_group TEXT")
    print("OK: Added mega_menu_group")
else:
    print("SKIP: mega_menu_group exists")

if "is_badge_new" not in existing_cols:
    cur.execute("ALTER TABLE categories ADD COLUMN is_badge_new INTEGER DEFAULT 0")
    print("OK: Added is_badge_new")
else:
    print("SKIP: is_badge_new exists")

MEGA_MENU_MAP = {
    "gifts-in-60-mins":    ("must-haves", 1),
    "birthday-cakes":       ("must-haves", 0),
    "birthday-flowers":     ("must-haves", 0),
    "flowers-n-cakes":      ("must-haves", 0),
    "flowers-n-chocolates": ("must-haves", 0),
    "birthday-personalised":("must-haves", 0),
    "birthday-plants":      ("must-haves", 0),
    "birthday-combos":      ("must-haves", 0),
    "birthday-chocolates":  ("must-haves", 0),
    "birthday-hampers":     ("must-haves", 0),
    "birthday-cards":       ("must-haves", 0),
    "birthday-hatke":       ("must-haves", 0),
    "birthday-bestsellers": ("prime-picks", 0),
    "birthday-luxe":        ("prime-picks", 1),
    "birthday-healthy-cakes":("prime-picks", 1),
    "birthday-zodiac":      ("prime-picks", 0),
    "birthday-premium":     ("prime-picks", 0),
    "birthday-unusual":     ("prime-picks", 0),
    "birthday-midnight":    ("prime-picks", 0),
    "birthday-return-gifts":("prime-picks", 0),
    "birthday-pet-gifts":   ("prime-picks", 1),
    "birthday-plant-lover": ("personal-picks", 0),
    "birthday-wanderer":    ("personal-picks", 0),
    "birthday-foodies":     ("personal-picks", 0),
    "birthday-music":       ("personal-picks", 0),
    "birthday-fashionista": ("personal-picks", 0),
    "birthday-spiritual":   ("unique", 0),
    "birthday-jewellery":   ("unique", 0),
    "birthday-experiential":("unique", 0),
    "birthday-electronics": ("unique", 0),
    "birthday-exotic-flowers":("unique", 0),
    "birthday-toys-games":  ("unique", 0),
    "birthday-balloon-decor":("unique", 0),
}

updated = 0
for slug, (group, badge) in MEGA_MENU_MAP.items():
    cur.execute("UPDATE categories SET mega_menu_group=?, is_badge_new=? WHERE slug=?", (group, badge, slug))
    if cur.rowcount:
        updated += 1

conn.commit()
conn.close()
print("OK: Updated " + str(updated) + " subcategories with mega_menu_group")
print("Migration complete!")
