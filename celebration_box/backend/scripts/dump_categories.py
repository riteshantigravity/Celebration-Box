import sqlite3
import json

DB='celebration_box.db'
conn=sqlite3.connect(DB)
cur=conn.cursor()
cur.execute('SELECT id, name, slug, parent_id, image_url FROM categories ORDER BY id')
rows=cur.fetchall()
print('count', len(rows))
for r in rows:
    print(r)
conn.close()
