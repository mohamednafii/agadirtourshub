"""Turns database rows into the exact JSON shapes the website already uses
(types/catalog.ts: Experience, Transfer). Keep both files in step."""

from typing import Any

from .models import Experience, ExperiencePhoto, TransferRoute

VEHICLE_IDS = ["ford-tourneo-custom", "peugeot-traveller"]

# Used when a photo has no stored size (e.g. added by hand in phpMyAdmin).
_FALLBACK_SIZE = (1600, 1000)


def _image(photo: ExperiencePhoto | None, fallback_alt: str) -> dict[str, Any] | None:
    if not photo or not photo.file_path:
        return None
    img: dict[str, Any] = {
        "src": photo.file_path,
        "alt": photo.alt_text or fallback_alt,
        "width": photo.width or _FALLBACK_SIZE[0],
        "height": photo.height or _FALLBACK_SIZE[1],
    }
    if photo.focus:
        img["focus"] = photo.focus
    return img


def _pricing(amount, currency, basis, qualifier, confirmed) -> dict[str, Any] | None:
    if amount is None:
        return None
    value = float(amount)
    return {
        "amount": int(value) if value.is_integer() else value,
        "currency": currency,
        "basis": basis or "per_person",
        "qualifier": qualifier,
        "confirmed": bool(confirmed),
    }


def has_page(e: Experience) -> bool:
    return e.overview is not None


def experience_to_public(e: Experience) -> dict[str, Any]:
    cover = next((p for p in e.photos if p.is_cover), None)
    gallery = sorted((p for p in e.photos if not p.is_cover), key=lambda p: (p.position, p.id))

    duration: dict[str, Any] = {"minMinutes": e.duration_min_minutes}
    if e.duration_max_minutes:
        duration["maxMinutes"] = e.duration_max_minutes

    out: dict[str, Any] = {
        "id": e.code,
        "type": e.type,
        "title": e.title,
        "location": e.location,
        "summary": e.summary,
        "duration": duration,
        "pricing": _pricing(e.price_amount, e.price_currency, e.price_basis, e.price_qualifier, e.price_confirmed),
        "rating": None,
        "image": _image(cover, e.title),
        "destinationId": e.destination_code,
        "slug": e.slug,
    }
    if e.pickup:
        out["pickup"] = e.pickup
    if e.badge:
        out["highlight"] = e.badge
    if cover and not cover.file_path:
        out["imageHint"] = cover.hint or e.title

    if has_page(e):
        details: dict[str, Any] = {
            "overview": e.overview or [],
            "highlights": e.highlights or [],
            "itinerary": [
                {k: v for k, v in stop.items() if k in ("title", "description", "time") and v}
                for stop in (e.itinerary or [])
                if stop.get("title")
            ],
            "included": e.included or [],
            "gallery": [{"hint": p.hint or "", "image": _image(p, p.hint or e.title)} for p in gallery],
            "confirmed": bool(e.content_confirmed),
        }
        if e.not_included:
            details["notIncluded"] = e.not_included
        if e.schedule:
            details["schedule"] = e.schedule
        if e.good_to_know:
            details["goodToKnow"] = e.good_to_know
        out["details"] = details
    return out


def transfer_to_public(t: TransferRoute) -> dict[str, Any]:
    return {
        "id": t.code,
        "fromLocationId": t.from_location_code,
        "toLocationId": t.to_location_code,
        "fromLabel": t.from_label,
        "toLabel": t.to_label,
        "distanceKm": t.distance_km or 0,
        "duration": {"minMinutes": t.duration_minutes or 0},
        "vehicles": VEHICLE_IDS,
        "pricing": _pricing(t.price_amount, t.price_currency, t.price_basis, t.price_qualifier, t.price_confirmed)
        or {"amount": 0, "currency": t.price_currency, "basis": t.price_basis, "qualifier": "from", "confirmed": False},
        "kind": t.kind,
        "slug": t.slug,
    }
