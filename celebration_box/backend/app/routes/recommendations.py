import json
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import or_
from typing import List

from app.database import get_db
from app import models, schemas

router = APIRouter(prefix="/recommendations", tags=["Recommendations"])


def _parse_json_list(value) -> list:
    if not value:
        return []
    try:
        data = json.loads(value)
        return data if isinstance(data, list) else []
    except json.JSONDecodeError:
        return [v.strip() for v in value.split(",") if v.strip()]


@router.post("", response_model=List[schemas.ProductOut])
def get_recommendations(
    query: schemas.RecommendationQuery,
    db: Session = Depends(get_db),
):
    products_query = db.query(models.Product)
    scored: list[tuple[int, models.Product]] = []

    all_products = products_query.all()

    for product in all_products:
        score = 0
        effective_price = product.discount_price or product.price

        if query.budget is not None and query.budget > 0:
            if effective_price <= query.budget:
                score += 3
            else:
                continue

        search_terms = [
            query.occasion,
            query.recipient_type,
            query.relationship,
            query.gender,
            query.age_group,
            query.city,
            query.emotion,
        ]
        search_terms = [t.lower() for t in search_terms if t]

        haystack = " ".join(
            filter(
                None,
                [
                    (product.name or "").lower(),
                    (product.description or "").lower(),
                    " ".join(_parse_json_list(product.tags)).lower(),
                    " ".join(_parse_json_list(product.emotions)).lower(),
                ],
            )
        )

        for term in search_terms:
            term_lower = term.lower()
            if term_lower in haystack:
                score += 2
            if product.name and term_lower in product.name.lower():
                score += 1
            # Match festival id style (raksha-bandhan vs Raksha Bandhan)
            if term_lower.replace(" ", "-") in haystack.replace(" ", "-"):
                score += 2

        # Festive occasions: boost products tagged as festival or matching slug
        if query.occasion:
            occ = query.occasion.lower()
            tags = [t.lower() for t in _parse_json_list(product.tags)]
            if "festival" in tags or "festive" in tags:
                score += 1
            if occ.replace(" ", "-") in [t.replace(" ", "-") for t in tags]:
                score += 5
            if occ in haystack:
                score += 3

        if query.emotion:
            emotions = [e.lower() for e in _parse_json_list(product.emotions)]
            if query.emotion.lower() in emotions:
                score += 4

        if query.occasion:
            tags = [t.lower() for t in _parse_json_list(product.tags)]
            if query.occasion.lower() in tags:
                score += 3

        if score > 0:
            scored.append((score, product))

    scored.sort(key=lambda x: (-x[0], x[1].id))
    results = [p for _, p in scored[:12]]

    if not results and query.budget:
        results = (
            db.query(models.Product)
            .filter(models.Product.price <= query.budget)
            .order_by(models.Product.price.desc())
            .limit(6)
            .all()
        )

    if not results:
        results = (
            db.query(models.Product)
            .filter(models.Product.is_customizable == True)
            .limit(6)
            .all()
        )

    if not results:
        results = db.query(models.Product).limit(6).all()

    return results


@router.post("/smart", response_model=schemas.SmartFinderResponse)
def smart_finder_consult(
    query: schemas.SmartFinderRequest,
    db: Session = Depends(get_db),
):
    from app.services.smart_finder import (
        parse_natural_language,
        score_products,
        build_assistant_message,
    )

    parsed_nl = {}
    if query.message and query.message.strip():
        parsed_nl = parse_natural_language(query.message)

    occasion = query.occasion or parsed_nl.get("occasion")
    relationship = query.relationship or parsed_nl.get("relationship")
    emotion = query.emotion or parsed_nl.get("emotion")
    budget = query.budget if query.budget is not None else parsed_nl.get("budget")

    all_products = db.query(models.Product).all()
    products = score_products(
        all_products,
        occasion=occasion,
        relationship=relationship,
        budget=budget,
        emotion=emotion,
    )

    message, highlights = build_assistant_message(
        occasion=occasion,
        relationship=relationship,
        budget=budget,
        emotion=emotion,
        products=products,
        used_nl=bool(query.message and query.message.strip()),
    )

    return schemas.SmartFinderResponse(
        assistant_message=message,
        insight_tags=highlights,
        products=products,
        parsed_intent={
            "occasion": occasion,
            "relationship": relationship,
            "budget": budget,
            "emotion": emotion,
            **parsed_nl,
        },
    )
