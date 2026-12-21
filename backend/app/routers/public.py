"""Routes the public website calls. No login."""

import secrets
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .. import notify
from ..config import get_settings
from ..db import get_db
from ..models import Booking, ContactMessage, Experience, TransferRoute
from ..schemas import PublicBookingIn, PublicBookingOut, PublicMessageIn
from ..security import client_ip, public_forms
from ..serializers import experience_to_public, transfer_to_public

router = APIRouter(prefix="/api/public", tags=["public"])

# Unambiguous characters for references people read over the phone.
_REF_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"


def new_reference() -> str:
    return "ATH-" + "".join(secrets.choice(_REF_ALPHABET) for _ in range(6))


def _guard_form(request: Request, honeypot: str | None) -> None:
    if honeypot:
        # Pretend it worked; bots don't need to know.
        raise HTTPException(status.HTTP_400_BAD_REQUEST, detail="Invalid request")
    key = client_ip(request)
    if public_forms.blocked(key):
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, detail="Too many requests. Please try again later or contact us on WhatsApp.")
    public_forms.hit(key)


@router.get("/catalog")
def catalog(db: Session = Depends(get_db)):
    """Everything the website shows: published excursions, activities and
    transfer routes, in the website's own JSON format."""
    experiences = db.scalars(
        select(Experience).where(Experience.status == "published").order_by(Experience.sort_order, Experience.id)
    ).all()
    transfers = db.scalars(
        select(TransferRoute).where(TransferRoute.status == "published").order_by(TransferRoute.sort_order, TransferRoute.id)
    ).all()
    return {
        "excursions": [experience_to_public(e) for e in experiences if e.type == "excursion"],
        "activities": [experience_to_public(e) for e in experiences if e.type == "activity"],
        "transfers": [transfer_to_public(t) for t in transfers],
    }


@router.post("/bookings", response_model=PublicBookingOut, status_code=status.HTTP_201_CREATED)
def create_booking(body: PublicBookingIn, request: Request, tasks: BackgroundTasks, db: Session = Depends(get_db)):
    _guard_form(request, body.website)

    today = datetime.now(ZoneInfo(get_settings().timezone)).date()
    if body.service_date < today or body.service_date > today + timedelta(days=730):
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Choose a date between today and two years from now")
    if body.trip_type == "round_trip" and body.return_date and body.return_date < body.service_date:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, detail="The return date must be after the pickup date")

    booking = Booking(
        service_type=body.service_type,
        service_date=body.service_date,
        service_time=body.service_time,
        adults=body.adults,
        children=body.children,
        customer_name=body.customer_name,
        customer_email=str(body.customer_email),
        customer_phone=body.customer_phone,
        customer_country=body.customer_country,
        customer_message=body.customer_message,
        pickup_location=body.pickup_location,
        source="website",
        status="pending",
    )

    if body.service_type == "transfer":
        if not (body.pickup_location and body.dropoff_location):
            raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Pickup and drop-off are required")
        booking.dropoff_location = body.dropoff_location
        booking.flight_number = body.flight_number
        booking.trip_type = body.trip_type or "one_way"
        if booking.trip_type == "round_trip":
            booking.return_date = body.return_date
            booking.return_time = body.return_time
        booking.service_title = f"Transfer {body.pickup_location} → {body.dropoff_location}"[:200]
        if body.from_location_code and body.to_location_code:
            pair = {body.from_location_code, body.to_location_code}
            for route in db.scalars(select(TransferRoute)).all():
                if {route.from_location_code, route.to_location_code} == pair:
                    booking.transfer_route_id = route.id
                    break
    else:
        exp = None
        if body.experience_code:
            exp = db.scalar(
                select(Experience).where(Experience.code == body.experience_code, Experience.status == "published")
            )
        if exp:
            booking.experience_id = exp.id
            booking.service_title = exp.title
            booking.service_type = exp.type
        elif body.service_label:
            booking.service_title = body.service_label
        else:
            raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Choose an excursion or activity")

    # References are random; retry in the very unlikely case of a clash.
    for _ in range(5):
        booking.reference = new_reference()
        db.add(booking)
        try:
            db.commit()
            break
        except IntegrityError:
            db.rollback()
    else:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, detail="Please try again")

    tasks.add_task(notify.booking_received, booking)
    return PublicBookingOut(reference=booking.reference, status=booking.status)


@router.post("/messages", status_code=status.HTTP_201_CREATED)
def create_message(body: PublicMessageIn, request: Request, tasks: BackgroundTasks, db: Session = Depends(get_db)):
    _guard_form(request, body.website)
    msg = ContactMessage(
        name=body.name, email=str(body.email), phone=body.phone, subject=body.subject, body=body.body, status="new"
    )
    db.add(msg)
    db.commit()
    tasks.add_task(notify.message_received, msg)
    return {"ok": True}
