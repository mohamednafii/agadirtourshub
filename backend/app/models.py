"""SQLAlchemy models — mirror database/01_schema.sql (+ 03 migration).

The SQL files are the source of truth: change the schema there first
(new numbered file), then update these classes.
"""

from datetime import date, datetime, time
from decimal import Decimal
from typing import Any

from sqlalchemy import JSON, Boolean, Date, DateTime, Enum, ForeignKey, Integer, Numeric, SmallInteger, String, Text, Time, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .db import Base

EXPERIENCE_TYPES = ("excursion", "activity")
PUBLISH_STATUSES = ("draft", "published")
PRICE_BASES = ("per_person", "per_vehicle", "per_group")
PRICE_QUALIFIERS = ("from", "fixed")
BOOKING_STATUSES = ("pending", "confirmed", "rejected", "cancelled", "completed")
SERVICE_TYPES = ("excursion", "activity", "transfer")
BOOKING_SOURCES = ("website", "whatsapp", "phone", "email", "other")
TRIP_TYPES = ("one_way", "round_trip")
MESSAGE_STATUSES = ("new", "read", "replied", "archived")


def _enum(*values: str, name: str):
    return Enum(*values, name=name, native_enum=True, validate_strings=True)


class Timestamps:
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())


class AdminUser(Timestamps, Base):
    __tablename__ = "admin_users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    email: Mapped[str] = mapped_column(String(190), unique=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    full_name: Mapped[str | None] = mapped_column(String(120))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    last_login_at: Mapped[datetime | None] = mapped_column(DateTime)


class Experience(Timestamps, Base):
    __tablename__ = "experiences"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    code: Mapped[str] = mapped_column(String(64), unique=True)
    slug: Mapped[str] = mapped_column(String(120), unique=True)
    type: Mapped[str] = mapped_column(_enum(*EXPERIENCE_TYPES, name="experience_type"))
    status: Mapped[str] = mapped_column(_enum(*PUBLISH_STATUSES, name="publish_status"), default="draft")
    title: Mapped[str] = mapped_column(String(160))
    location: Mapped[str] = mapped_column(String(120))
    destination_code: Mapped[str] = mapped_column(String(64))
    summary: Mapped[str] = mapped_column(Text)
    badge: Mapped[str | None] = mapped_column(String(40))
    duration_min_minutes: Mapped[int] = mapped_column(SmallInteger)
    duration_max_minutes: Mapped[int | None] = mapped_column(SmallInteger)
    pickup: Mapped[str | None] = mapped_column(String(160))
    schedule: Mapped[str | None] = mapped_column(String(160))
    price_amount: Mapped[Decimal | None] = mapped_column(Numeric(10, 2))
    price_currency: Mapped[str] = mapped_column(String(3), default="MAD")
    price_basis: Mapped[str | None] = mapped_column(_enum(*PRICE_BASES, name="price_basis"))
    price_qualifier: Mapped[str] = mapped_column(_enum(*PRICE_QUALIFIERS, name="price_qualifier"), default="from")
    price_confirmed: Mapped[bool] = mapped_column(Boolean, default=False)
    overview: Mapped[list[str] | None] = mapped_column(JSON)
    highlights: Mapped[list[str] | None] = mapped_column(JSON)
    itinerary: Mapped[list[dict[str, Any]] | None] = mapped_column(JSON)
    included: Mapped[list[str] | None] = mapped_column(JSON)
    not_included: Mapped[list[str] | None] = mapped_column(JSON)
    good_to_know: Mapped[list[str] | None] = mapped_column(JSON)
    content_confirmed: Mapped[bool] = mapped_column(Boolean, default=False)
    sort_order: Mapped[int] = mapped_column(SmallInteger, default=0)
    published_at: Mapped[datetime | None] = mapped_column(DateTime)

    photos: Mapped[list["ExperiencePhoto"]] = relationship(
        back_populates="experience",
        cascade="all, delete-orphan",
        order_by="(ExperiencePhoto.is_cover.desc(), ExperiencePhoto.position, ExperiencePhoto.id)",
        lazy="selectin",
    )


class ExperiencePhoto(Timestamps, Base):
    __tablename__ = "experience_photos"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    experience_id: Mapped[int] = mapped_column(ForeignKey("experiences.id", ondelete="CASCADE"))
    file_path: Mapped[str | None] = mapped_column(String(255))
    alt_text: Mapped[str | None] = mapped_column(String(255))
    hint: Mapped[str | None] = mapped_column(String(160))
    width: Mapped[int | None] = mapped_column(SmallInteger)
    height: Mapped[int | None] = mapped_column(SmallInteger)
    focus: Mapped[str | None] = mapped_column(String(20))
    is_cover: Mapped[bool] = mapped_column(Boolean, default=False)
    position: Mapped[int] = mapped_column(SmallInteger, default=0)

    experience: Mapped[Experience] = relationship(back_populates="photos")


class TransferRoute(Timestamps, Base):
    __tablename__ = "transfer_routes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    code: Mapped[str] = mapped_column(String(64), unique=True)
    slug: Mapped[str] = mapped_column(String(120), unique=True)
    kind: Mapped[str] = mapped_column(_enum("airport", "intercity", name="transfer_kind"))
    status: Mapped[str] = mapped_column(_enum(*PUBLISH_STATUSES, name="publish_status"), default="draft")
    from_location_code: Mapped[str] = mapped_column(String(64))
    to_location_code: Mapped[str] = mapped_column(String(64))
    from_label: Mapped[str] = mapped_column(String(120))
    to_label: Mapped[str] = mapped_column(String(120))
    distance_km: Mapped[int | None] = mapped_column(SmallInteger)
    duration_minutes: Mapped[int | None] = mapped_column(SmallInteger)
    price_amount: Mapped[Decimal | None] = mapped_column(Numeric(10, 2))
    price_currency: Mapped[str] = mapped_column(String(3), default="MAD")
    price_basis: Mapped[str] = mapped_column(_enum(*PRICE_BASES, name="price_basis"), default="per_vehicle")
    price_qualifier: Mapped[str] = mapped_column(_enum(*PRICE_QUALIFIERS, name="price_qualifier"), default="from")
    price_confirmed: Mapped[bool] = mapped_column(Boolean, default=False)
    sort_order: Mapped[int] = mapped_column(SmallInteger, default=0)


class Booking(Timestamps, Base):
    __tablename__ = "bookings"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    reference: Mapped[str] = mapped_column(String(20), unique=True)
    service_type: Mapped[str] = mapped_column(_enum(*SERVICE_TYPES, name="service_type"))
    experience_id: Mapped[int | None] = mapped_column(ForeignKey("experiences.id", ondelete="SET NULL"))
    transfer_route_id: Mapped[int | None] = mapped_column(ForeignKey("transfer_routes.id", ondelete="SET NULL"))
    service_title: Mapped[str] = mapped_column(String(200))
    service_date: Mapped[date] = mapped_column(Date)
    service_time: Mapped[time | None] = mapped_column(Time)
    adults: Mapped[int] = mapped_column(SmallInteger, default=1)
    children: Mapped[int] = mapped_column(SmallInteger, default=0)
    pickup_location: Mapped[str | None] = mapped_column(String(200))
    dropoff_location: Mapped[str | None] = mapped_column(String(200))
    flight_number: Mapped[str | None] = mapped_column(String(20))
    trip_type: Mapped[str | None] = mapped_column(_enum(*TRIP_TYPES, name="trip_type"))
    return_date: Mapped[date | None] = mapped_column(Date)
    return_time: Mapped[time | None] = mapped_column(Time)
    customer_name: Mapped[str] = mapped_column(String(120))
    customer_email: Mapped[str] = mapped_column(String(190))
    customer_phone: Mapped[str] = mapped_column(String(40))
    customer_country: Mapped[str | None] = mapped_column(String(80))
    customer_message: Mapped[str | None] = mapped_column(Text)
    status: Mapped[str] = mapped_column(_enum(*BOOKING_STATUSES, name="booking_status"), default="pending")
    quoted_amount: Mapped[Decimal | None] = mapped_column(Numeric(10, 2))
    currency: Mapped[str] = mapped_column(String(3), default="MAD")
    admin_note: Mapped[str | None] = mapped_column(Text)
    source: Mapped[str] = mapped_column(_enum(*BOOKING_SOURCES, name="booking_source"), default="website")
    confirmed_at: Mapped[datetime | None] = mapped_column(DateTime)
    cancelled_at: Mapped[datetime | None] = mapped_column(DateTime)


class ContactMessage(Timestamps, Base):
    __tablename__ = "contact_messages"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(120))
    email: Mapped[str] = mapped_column(String(190))
    phone: Mapped[str | None] = mapped_column(String(40))
    subject: Mapped[str | None] = mapped_column(String(200))
    body: Mapped[str] = mapped_column(Text)
    status: Mapped[str] = mapped_column(_enum(*MESSAGE_STATUSES, name="message_status"), default="new")
    admin_note: Mapped[str | None] = mapped_column(Text)
    read_at: Mapped[datetime | None] = mapped_column(DateTime)
    replied_at: Mapped[datetime | None] = mapped_column(DateTime)
