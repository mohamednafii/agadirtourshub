"""Admin: dashboard, reservations and contact messages."""

import csv
import io
from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query, status
from fastapi.responses import StreamingResponse
from sqlalchemy import Select, func, or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .. import notify
from ..config import get_settings
from ..db import get_db
from ..models import Booking, ContactMessage, Experience
from ..schemas import (
    AdminBookingIn,
    BookingOut,
    BookingStatus,
    BookingUpdateIn,
    MessageOut,
    MessageStatus,
    MessageUpdateIn,
    Page,
    ServiceType,
)
from ..security import current_admin, require_same_origin_json
from .public import new_reference

router = APIRouter(prefix="/api/admin", tags=["admin: inbox"], dependencies=[Depends(current_admin), Depends(require_same_origin_json)])


def _today() -> date:
    return datetime.now(ZoneInfo(get_settings().timezone)).date()


def _page(db: Session, query: Select, page: int, page_size: int):
    total = db.scalar(select(func.count()).select_from(query.order_by(None).subquery())) or 0
    items = db.scalars(query.limit(page_size).offset((page - 1) * page_size)).all()
    return {"items": items, "total": total, "page": page, "page_size": page_size}


# --- Dashboard ----------------------------------------------------------------


@router.get("/dashboard")
def dashboard(db: Session = Depends(get_db)):
    today = _today()
    week_end = today + timedelta(days=7)
    count = lambda q: db.scalar(q) or 0  # noqa: E731

    upcoming = db.scalars(
        select(Booking)
        .where(Booking.service_date.between(today, week_end), Booking.status.in_(("pending", "confirmed")))
        .order_by(Booking.service_date, Booking.service_time)
        .limit(10)
    ).all()
    latest_bookings = db.scalars(select(Booking).order_by(Booking.created_at.desc(), Booking.id.desc()).limit(6)).all()
    latest_messages = db.scalars(
        select(ContactMessage).where(ContactMessage.status != "archived").order_by(ContactMessage.created_at.desc()).limit(5)
    ).all()

    return {
        "today": today,
        "counts": {
            "bookings_pending": count(select(func.count(Booking.id)).where(Booking.status == "pending")),
            "bookings_today": count(
                select(func.count(Booking.id)).where(Booking.service_date == today, Booking.status.in_(("pending", "confirmed")))
            ),
            "bookings_next_7_days": count(
                select(func.count(Booking.id)).where(
                    Booking.service_date.between(today, week_end), Booking.status.in_(("pending", "confirmed"))
                )
            ),
            "bookings_this_month": count(
                select(func.count(Booking.id)).where(Booking.created_at >= datetime(today.year, today.month, 1))
            ),
            "messages_new": count(select(func.count(ContactMessage.id)).where(ContactMessage.status == "new")),
            "experiences_published": count(select(func.count(Experience.id)).where(Experience.status == "published")),
            "experiences_draft": count(select(func.count(Experience.id)).where(Experience.status == "draft")),
        },
        "upcoming": [BookingOut.model_validate(b) for b in upcoming],
        "latest_bookings": [BookingOut.model_validate(b) for b in latest_bookings],
        "latest_messages": [MessageOut.model_validate(m) for m in latest_messages],
    }


# --- Bookings -----------------------------------------------------------------


def _booking_query(
    status_: BookingStatus | None, service_type: ServiceType | None, q: str | None, date_from: date | None, date_to: date | None
) -> Select:
    query = select(Booking)
    if status_:
        query = query.where(Booking.status == status_)
    if service_type:
        query = query.where(Booking.service_type == service_type)
    if date_from:
        query = query.where(Booking.service_date >= date_from)
    if date_to:
        query = query.where(Booking.service_date <= date_to)
    if q and q.strip():
        like = f"%{q.strip()}%"
        query = query.where(
            or_(
                Booking.reference.like(like),
                Booking.customer_name.like(like),
                Booking.customer_email.like(like),
                Booking.customer_phone.like(like),
                Booking.service_title.like(like),
            )
        )
    return query


@router.get("/bookings", response_model=Page[BookingOut])
def list_bookings(
    db: Session = Depends(get_db),
    status_: BookingStatus | None = Query(None, alias="status"),
    service_type: ServiceType | None = None,
    q: str | None = Query(None, max_length=100),
    date_from: date | None = None,
    date_to: date | None = None,
    sort: str = Query("created", pattern="^(created|service_date)$"),
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=1, le=100),
):
    query = _booking_query(status_, service_type, q, date_from, date_to)
    if sort == "service_date":
        query = query.order_by(Booking.service_date, Booking.service_time, Booking.id)
    else:
        query = query.order_by(Booking.created_at.desc(), Booking.id.desc())
    return _page(db, query, page, page_size)


@router.get("/bookings/export.csv")
def export_bookings(
    db: Session = Depends(get_db),
    status_: BookingStatus | None = Query(None, alias="status"),
    service_type: ServiceType | None = None,
    q: str | None = Query(None, max_length=100),
    date_from: date | None = None,
    date_to: date | None = None,
):
    rows = db.scalars(_booking_query(status_, service_type, q, date_from, date_to).order_by(Booking.service_date)).all()
    cols = [
        "reference", "status", "service_type", "service_title", "service_date", "service_time", "adults", "children",
        "pickup_location", "dropoff_location", "flight_number", "trip_type", "return_date", "return_time",
        "customer_name", "customer_email", "customer_phone", "customer_country", "customer_message",
        "quoted_amount", "currency", "admin_note", "source", "created_at",
    ]
    buf = io.StringIO()
    buf.write("\ufeff")  # lets Excel open accents correctly
    w = csv.writer(buf, delimiter=";")
    w.writerow(cols)

    def cell(v):
        s = "" if v is None else str(v)
        # Stop Excel from running cell content as a formula.
        return "'" + s if s[:1] in ("=", "+", "-", "@") else s

    for b in rows:
        w.writerow([cell(getattr(b, c)) for c in cols])
    filename = f"bookings-{_today().isoformat()}.csv"
    return StreamingResponse(
        iter([buf.getvalue()]),
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


def _get_booking(db: Session, booking_id: int) -> Booking:
    b = db.get(Booking, booking_id)
    if not b:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Booking not found")
    return b


@router.get("/bookings/{booking_id}", response_model=BookingOut)
def get_booking(booking_id: int, db: Session = Depends(get_db)):
    return _get_booking(db, booking_id)


@router.post("/bookings", response_model=BookingOut, status_code=status.HTTP_201_CREATED)
def create_booking(body: AdminBookingIn, db: Session = Depends(get_db)):
    b = Booking(**body.model_dump(), currency="MAD")
    b.customer_email = str(body.customer_email)
    if b.status == "confirmed":
        b.confirmed_at = datetime.now()
    for _ in range(5):
        b.reference = new_reference()
        db.add(b)
        try:
            db.commit()
            break
        except IntegrityError:
            db.rollback()
    else:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, detail="Please try again")
    db.refresh(b)
    return b


@router.patch("/bookings/{booking_id}", response_model=BookingOut)
def update_booking(booking_id: int, body: BookingUpdateIn, tasks: BackgroundTasks, db: Session = Depends(get_db)):
    b = _get_booking(db, booking_id)
    changes = body.model_dump(exclude_unset=True, exclude={"notify_customer"})
    old_status = b.status
    for field, value in changes.items():
        if field == "customer_email" and value is not None:
            value = str(value)
        if field in ("service_title", "service_date", "adults", "customer_name", "customer_email", "customer_phone", "status", "currency") and value is None:
            continue  # required columns can't be emptied
        setattr(b, field, value)

    if b.status != old_status:
        if b.status == "confirmed":
            b.confirmed_at = datetime.now()
        if b.status == "cancelled":
            b.cancelled_at = datetime.now()
    db.commit()
    db.refresh(b)
    if body.notify_customer and b.status != old_status:
        tasks.add_task(notify.booking_status_changed, b)
    return b


@router.delete("/bookings/{booking_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_booking(booking_id: int, db: Session = Depends(get_db)):
    db.delete(_get_booking(db, booking_id))
    db.commit()


# --- Messages -----------------------------------------------------------------


@router.get("/messages", response_model=Page[MessageOut])
def list_messages(
    db: Session = Depends(get_db),
    status_: MessageStatus | None = Query(None, alias="status"),
    q: str | None = Query(None, max_length=100),
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=1, le=100),
):
    query = select(ContactMessage)
    if status_:
        query = query.where(ContactMessage.status == status_)
    else:
        query = query.where(ContactMessage.status != "archived")
    if q and q.strip():
        like = f"%{q.strip()}%"
        query = query.where(
            or_(ContactMessage.name.like(like), ContactMessage.email.like(like), ContactMessage.subject.like(like), ContactMessage.body.like(like))
        )
    return _page(db, query.order_by(ContactMessage.created_at.desc(), ContactMessage.id.desc()), page, page_size)


def _get_message(db: Session, message_id: int) -> ContactMessage:
    m = db.get(ContactMessage, message_id)
    if not m:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Message not found")
    return m


@router.get("/messages/{message_id}", response_model=MessageOut)
def get_message(message_id: int, db: Session = Depends(get_db)):
    m = _get_message(db, message_id)
    if m.status == "new":
        m.status = "read"
        m.read_at = datetime.now()
        db.commit()
    return m


@router.patch("/messages/{message_id}", response_model=MessageOut)
def update_message(message_id: int, body: MessageUpdateIn, db: Session = Depends(get_db)):
    m = _get_message(db, message_id)
    data = body.model_dump(exclude_unset=True)
    if "admin_note" in data:
        m.admin_note = data["admin_note"]
    if data.get("status"):
        m.status = data["status"]
        if m.status == "replied" and not m.replied_at:
            m.replied_at = datetime.now()
        if m.status in ("read", "replied") and not m.read_at:
            m.read_at = datetime.now()
    db.commit()
    db.refresh(m)
    return m


@router.delete("/messages/{message_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_message(message_id: int, db: Session = Depends(get_db)):
    db.delete(_get_message(db, message_id))
    db.commit()
