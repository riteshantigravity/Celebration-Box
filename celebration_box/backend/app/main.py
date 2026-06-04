import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.database import engine, Base, run_light_migrations
from app.routes import (
    auth, products, categories, cart, orders, payments, reviews,
    recommendations, admin, festivals, coupons, wishlist, reminders,
)

run_light_migrations()
Base.metadata.create_all(bind=engine)
run_light_migrations()

app = FastAPI(
    title="Celebration Box Gifting API",
    description="Backend service for customized celebration and surprise gift hampers.",
    version="1.0.0"
)

# CORS Policy configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure static/upload directories exist (paths are absolute via settings)
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
os.makedirs(settings.STATIC_DIR, exist_ok=True)

# Mount static files folder to serve uploaded photos
app.mount("/static", StaticFiles(directory=settings.STATIC_DIR), name="static")

# Include Router Modules
app.include_router(auth.router, prefix="/api")
app.include_router(products.router, prefix="/api")
app.include_router(categories.router, prefix="/api")
app.include_router(cart.router, prefix="/api")
app.include_router(orders.router, prefix="/api")
app.include_router(payments.router, prefix="/api")
app.include_router(reviews.router, prefix="/api")
app.include_router(recommendations.router, prefix="/api")
app.include_router(admin.router, prefix="/api")
app.include_router(festivals.router, prefix="/api")
app.include_router(coupons.router, prefix="/api")
app.include_router(wishlist.router, prefix="/api")
app.include_router(reminders.router, prefix="/api")

@app.get("/")
def read_root():
    return {
        "status": "online",
        "app": "Celebration Box API Server",
        "docs_url": "/docs"
    }


@app.get("/api/health")
def health_check():
    return {"status": "ok"}
