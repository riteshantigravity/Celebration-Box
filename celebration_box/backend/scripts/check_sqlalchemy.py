from app.database import SessionLocal
from app import models

db = SessionLocal()
cats = db.query(models.Category).order_by(models.Category.id).all()
print('count', len(cats))
for c in cats[:40]:
    print(c.id, c.slug, c.parent_id)
