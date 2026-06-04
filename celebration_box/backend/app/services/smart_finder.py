"""Rule-based gift assistant (AI-style responses without external API)."""
import json
import re
from typing import List, Optional

from app import models


def _parse_json_list(value) -> list:
    if not value:
        return []
    try:
        data = json.loads(value)
        return data if isinstance(data, list) else []
    except json.JSONDecodeError:
        return [v.strip() for v in value.split(",") if v.strip()]


def parse_natural_language(message: str) -> dict:
    text = message.lower()
    parsed = {}

    budget_match = re.search(r"(?:under|below|max|budget|₹|rs\.?|inr)?\s*(\d{3,5})", text)
    if budget_match:
        parsed["budget"] = float(budget_match.group(1))

    occasion_map = {
        "birthday": "Birthday",
        "anniversary": "Anniversary",
        "wedding": "Wedding",
        "baby shower": "Baby Shower",
        "baby": "Baby Shower",
        "diwali": "Diwali",
        "holi": "Holi",
        "rakhi": "Raksha Bandhan",
        "raksha bandhan": "Raksha Bandhan",
        "eid": "Eid",
        "christmas": "Christmas",
        "valentine": "Valentine's Day",
        "corporate": "Corporate Gifting",
        "farewell": "Farewell",
        "housewarming": "Housewarming",
    }
    for key, label in occasion_map.items():
        if key in text:
            parsed["occasion"] = label
            break

    relationship_map = {
        "wife": "Wife",
        "husband": "Husband",
        "mother": "Mother",
        "mom": "Mother",
        "father": "Father",
        "dad": "Father",
        "friend": "Friend",
        "colleague": "Colleague",
        "boss": "Colleague",
        "child": "Child",
        "sister": "Friend",
        "brother": "Friend",
    }
    for key, label in relationship_map.items():
        if key in text:
            parsed["relationship"] = label
            break

    emotion_map = {
        "romantic": "romantic",
        "luxury": "luxury",
        "funny": "funny",
        "emotional": "emotional",
        "cute": "cute",
        "professional": "professional",
    }
    for key, label in emotion_map.items():
        if key in text:
            parsed["emotion"] = label
            break

    return parsed


def score_products(
    products: List[models.Product],
    occasion: Optional[str] = None,
    relationship: Optional[str] = None,
    budget: Optional[float] = None,
    emotion: Optional[str] = None,
) -> List[models.Product]:
    scored = []
    for product in products:
        score = 0
        effective = product.discount_price or product.price
        if budget and budget > 0:
            if effective > budget:
                continue
            score += 3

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

        for term in [occasion, relationship, emotion]:
            if term and term.lower() in haystack:
                score += 2

        if emotion:
            emotions = [e.lower() for e in _parse_json_list(product.emotions)]
            if emotion.lower() in emotions:
                score += 4

        if occasion:
            tags = [t.lower() for t in _parse_json_list(product.tags)]
            if occasion.lower() in tags or occasion.lower().replace(" ", "-") in tags:
                score += 5

        if score > 0 or not any([occasion, relationship, emotion, budget]):
            scored.append((score, product))

    scored.sort(key=lambda x: (-x[0], x[1].id))
    results = [p for _, p in scored[:8]]

    if not results and budget:
        results = sorted(
            [p for p in products if (p.discount_price or p.price) <= budget],
            key=lambda p: p.discount_price or p.price,
        )[:6]

    if not results:
        results = [p for p in products if p.is_customizable][:6]
    if not results:
        results = products[:6]

    return results


def build_assistant_message(
    occasion: Optional[str],
    relationship: Optional[str],
    budget: Optional[float],
    emotion: Optional[str],
    products: List[models.Product],
    used_nl: bool = False,
) -> tuple[str, List[str]]:
    tags = []
    if occasion:
        tags.append(occasion)
    if relationship:
        tags.append(f"for {relationship}")
    if emotion:
        tags.append(emotion.capitalize())
    if budget:
        tags.append(f"under ₹{int(budget):,}")

    context = ", ".join(tags) if tags else "your preferences"

    if not products:
        return (
            "I couldn't find a perfect match yet — try widening your budget or describe the occasion in more detail.",
            tags,
        )

    top = products[0]
    top_price = top.discount_price or top.price
    opener = "Based on what you shared" if used_nl else "I've analyzed your answers"

    if len(products) == 1:
        body = f"{opener}, I recommend **{top.name}** at ₹{top_price:,.0f} — it aligns well with {context}."
    else:
        names = ", ".join(p.name for p in products[:3])
        body = (
            f"{opener}, I curated {len(products)} thoughtful options for {context}. "
            f"Top picks include {names}. Each balances emotion, occasion fit, and value."
        )

    if emotion == "romantic":
        body += " I leaned toward warm, intimate gifting that feels personal."
    elif emotion == "luxury":
        body += " I prioritized premium presentation and elevated hamper styles."
    elif budget and budget <= 999:
        body += " These stay budget-smart without feeling ordinary — ideal for meaningful celebrations."

    highlights = [
        f"{len(products)} gifts matched your brief",
        f"Best value near ₹{int((products[0].discount_price or products[0].price)):,}",
    ]
    if top.is_customizable:
        highlights.append("Customizable options available")

    return body.replace("**", ""), highlights
