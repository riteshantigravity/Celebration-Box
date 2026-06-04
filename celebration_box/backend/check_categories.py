import sqlite3

conn = sqlite3.connect('celebration_box.db')
cursor = conn.cursor()

# Check Birthday parent category
cursor.execute('SELECT id, name, slug, parent_id FROM categories WHERE name = "Birthday"')
birthday_parent = cursor.fetchone()
print(f"Birthday Parent: {birthday_parent}")

if birthday_parent:
    parent_id = birthday_parent[0]
    # Check children
    cursor.execute('SELECT id, name, slug, parent_id, mega_menu_group FROM categories WHERE parent_id = ? ORDER BY id', (parent_id,))
    children = cursor.fetchall()
    print(f"\nBirthday Subcategories ({len(children)} total):")
    for child in children:
        print(f"  ID: {child[0]}, Name: {child[1]}, Slug: {child[2]}, Parent: {child[3]}, Group: {child[4]}")
    
    # Group by mega_menu_group
    groups = {}
    for child in children:
        group = child[4] or 'Other'
        if group not in groups:
            groups[group] = []
        groups[group].append(child[1])
    
    print(f"\nGroups:")
    for group, items in groups.items():
        print(f"  {group}: {len(items)} items")
        for item in items[:3]:  # Show first 3
            print(f"    - {item}")
        if len(items) > 3:
            print(f"    ... and {len(items) - 3} more")

conn.close()
