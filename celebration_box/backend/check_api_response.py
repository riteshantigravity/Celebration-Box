import urllib.request
import json

response = urllib.request.urlopen('http://127.0.0.1:8000/api/categories')
data = json.loads(response.read())

print(f"Total categories: {len(data)}")

# Print first few categories to see structure
print("\nFirst 5 categories:")
for i, cat in enumerate(data[:5]):
    print(f"{i+1}. ID={cat.get('id')}, name={cat.get('name')}, parent_id={cat.get('parent_id')}, slug={cat.get('slug')}")

# Find Birthday
birthday = None
for cat in data:
    if cat['name'] == 'Birthday':
        birthday = cat
        break

if birthday:
    print(f"\nBirthday found: ID={birthday['id']}, name={birthday['name']}, parent_id={birthday.get('parent_id')}, slug={birthday['slug']}")
    
    # Look for any category with parent_id = 1
    children = [c for c in data if c.get('parent_id') == 1]
    print(f"\nCategories with parent_id=1: {len(children)}")
    if children:
        print("First 5 children:")
        for i, child in enumerate(children[:5]):
            print(f"  {i+1}. ID={child['id']}, name={child['name']}, parent_id={child.get('parent_id')}, mega_menu_group={child.get('mega_menu_group')}")
