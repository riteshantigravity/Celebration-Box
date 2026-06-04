import sqlite3

conn = sqlite3.connect('celebration_box.db')
cursor = conn.cursor()

# Check the schema
cursor.execute("PRAGMA table_info(categories)")
columns = cursor.fetchall()
print("Categories table schema:")
for col in columns:
    print(f"  {col[1]}: {col[2]}")

print("\n" + "="*50)

# Check first 10 categories
cursor.execute('SELECT id, name, slug, parent_id, mega_menu_group FROM categories ORDER BY id LIMIT 10')
rows = cursor.fetchall()
print("First 10 categories:")
for row in rows:
    print(f"  ID: {row[0]}, Name: {row[1]}, Parent: {row[3]}, Group: {row[4]}")

print("\n" + "="*50)

# Check Birthday specifically
cursor.execute('SELECT id, name, slug, parent_id FROM categories WHERE name = "Birthday"')
birthday = cursor.fetchone()
print(f"Birthday: {birthday}")

if birthday:
    parent_id = birthday[0]
    cursor.execute('SELECT id, name, parent_id FROM categories WHERE parent_id = ? LIMIT 5', (parent_id,))
    children = cursor.fetchall()
    print(f"\nFirst 5 children of Birthday:")
    for child in children:
        print(f"  ID: {child[0]}, Name: {child[1]}, Parent: {child[2]}")

conn.close()
