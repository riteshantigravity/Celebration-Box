import urllib.request
import json

response = urllib.request.urlopen('http://127.0.0.1:8000/api/categories')
data = json.loads(response.read())

print(f"Total categories: {len(data)}")

# Find Birthday
birthday = None
for cat in data:
    if cat['name'] == 'Birthday' and cat.get('parent_id') is None:
        birthday = cat
        break

if birthday:
    print(f"\nBirthday parent: ID={birthday['id']}, name={birthday['name']}, slug={birthday['slug']}")
    
    # Find children
    children = [c for c in data if c.get('parent_id') == birthday['id']]
    print(f"\nChildren found: {len(children)}")
    
    # Group by mega_menu_group
    groups = {}
    for child in children:
        group = child.get('mega_menu_group') or 'Other'
        if group not in groups:
            groups[group] = []
        groups[group].append(child['name'])
    
    print(f"\nGroups:")
    for group, items in groups.items():
        print(f"  {group}: {len(items)} items")
        for item in items[:3]:
            print(f"    - {item}")
        if len(items) > 3:
            print(f"    ... and {len(items) - 3} more")
else:
    print("Birthday parent not found!")
