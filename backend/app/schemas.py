"""Request / response bodies (Pydantic)."""

from datetime import date, datetime, time
from decimal import Decimal
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, PlainSerializer, StringConstraints, field_validator

# Decimal from MySQL, sent to the browser as a plain JSON number.
Money = Annotated[Decimal, PlainSerializer(float, return_type=float, when_used="json")]
ShortText = Annotated[str, StringConstraints(strip_whitespace=True, max_length=200)]
Slug = Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=120, pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$")]
Code = Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=64, pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$")]
LineList = list[Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=500)]]

ExperienceType = Literal["excursion", "activity"]
PublishStatus = Literal["draft", "published"]
PriceBasis = Literal["per_person", "per_vehicle", "per_group"]
PriceQualifier = Literal["from", "fixed"]
BookingStatus = Literal["pending", "confirmed", "rejected", "cancelled", "completed"]
ServiceType = Literal["excursion", "activity", "transfer"]
BookingSource = Literal["website", "whatsapp", "phone", "email", "other"]
TripType = Literal["one_way", "round_trip"]
MessageStatus = Literal["new", "read", "replied", "archived"]


class ORM(BaseModel):
    model_config = ConfigDict(from_attributes=True)


def _blank_to_none(v):
    if isinstance(v, str) and not v.strip():
        return None
    return v


# --- Auth -------------------------------------------------------------------


class LoginIn(BaseModel):
    email: Annotated[str, StringConstraints(strip_whitespace=True, min_length=3, max_length=190)]
    password: Annotated[str, StringConstraints(min_length=1, max_length=200)]


class AdminOut(ORM):
    id: int
    email: str
    full_name: str | None
    last_login_at: datetime | None


class PasswordChangeIn(BaseModel):
    current_password: Annotated[str, StringConstraints(min_length=1, max_length=200)]
    new_password: Annotated[str, StringConstraints(min_length=10, max_length=200)]


# --- Experiences --------------------------------------------------------------


class ItineraryStop(BaseModel):
    title: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=160)]
    description: Annotated[str, StringConstraints(strip_whitespace=True, max_length=1000)] | None = None
    time: Annotated[str, StringConstraints(strip_whitespace=True, max_length=40)] | None = None

    _blank = field_validator("description", "time", mode="before")(_blank_to_none)


class PhotoOut(ORM):
    id: int
    file_path: str | None
    alt_text: str | None
    hint: str | None
    width: int | None
    height: int | None
    focus: str | None
    is_cover: bool
    position: int


class ExperienceIn(BaseModel):
    """Full edit form. Lists left empty mean "no page of its own yet" only
    when `has_page` is false."""

    code: Code
    slug: Slug
    type: ExperienceType
    status: PublishStatus = "draft"
    title: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=160)]
    location: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=120)]
    destination_code: Code
    summary: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=2000)]
    badge: Annotated[str, StringConstraints(strip_whitespace=True, max_length=40)] | None = None
    duration_min_minutes: int = Field(ge=15, le=10080)
    duration_max_minutes: int | None = Field(default=None, ge=15, le=10080)
    pickup: Annotated[str, StringConstraints(strip_whitespace=True, max_length=160)] | None = None
    schedule: Annotated[str, StringConstraints(strip_whitespace=True, max_length=160)] | None = None
    price_amount: Decimal | None = Field(default=None, ge=0, le=Decimal("99999999"))
    price_currency: Literal["MAD", "EUR", "USD", "GBP"] = "MAD"
    price_basis: PriceBasis | None = None
    price_qualifier: PriceQualifier = "from"
    price_confirmed: bool = False
    has_page: bool = True
    overview: LineList = []
    highlights: LineList = []
    itinerary: list[ItineraryStop] = []
    included: LineList = []
    not_included: LineList = []
    good_to_know: LineList = []
    content_confirmed: bool = False
    sort_order: int = Field(default=0, ge=-32768, le=32767)

    _blank = field_validator("badge", "pickup", "schedule", "price_basis", mode="before")(_blank_to_none)

    @field_validator("duration_max_minutes")
    @classmethod
    def _max_after_min(cls, v, info):
        if v is not None and v < info.data.get("duration_min_minutes", 0):
            raise ValueError("must be greater than the minimum duration")
        return v


class ExperienceListItem(ORM):
    id: int
    code: str
    slug: str
    type: ExperienceType
    status: PublishStatus
    title: str
    location: str
    price_amount: Money | None
    price_currency: str
    price_basis: PriceBasis | None
    price_confirmed: bool
    content_confirmed: bool
    sort_order: int
    updated_at: datetime
    cover_path: str | None = None
    photo_count: int = 0
    empty_slots: int = 0


class ExperienceOut(ORM):
    id: int
    code: str
    slug: str
    type: ExperienceType
    status: PublishStatus
    title: str
    location: str
    destination_code: str
    summary: str
    badge: str | None
    duration_min_minutes: int
    duration_max_minutes: int | None
    pickup: str | None
    schedule: str | None
    price_amount: Money | None
    price_currency: str
    price_basis: PriceBasis | None
    price_qualifier: PriceQualifier
    price_confirmed: bool
    has_page: bool = True
    overview: list[str] | None
    highlights: list[str] | None
    itinerary: list[dict] | None
    included: list[str] | None
    not_included: list[str] | None
    good_to_know: list[str] | None
    content_confirmed: bool
    sort_order: int
    published_at: datetime | None
    created_at: datetime
    updated_at: datetime
    photos: list[PhotoOut]


class StatusIn(BaseModel):
    status: PublishStatus


class PhotoUpdateIn(BaseModel):
    alt_text: Annotated[str, StringConstraints(strip_whitespace=True, max_length=255)] | None = None
    hint: Annotated[str, StringConstraints(strip_whitespace=True, max_length=160)] | None = None
    focus: Annotated[str, StringConstraints(strip_whitespace=True, max_length=20, pattern=r"^\d{1,3}% \d{1,3}%$")] | None = None
    is_cover: bool | None = None

    _blank = field_validator("alt_text", "hint", "focus", mode="before")(_blank_to_none)


class ReorderIn(BaseModel):
    photo_ids: list[int]


# --- Transfers ----------------------------------------------------------------


class TransferIn(BaseModel):
    code: Code
    slug: Slug
    kind: Literal["airport", "intercity"]
    status: PublishStatus = "published"
    from_location_code: Code
    to_location_code: Code
    from_label: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=120)]
    to_label: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=120)]
    distance_km: int | None = Field(default=None, ge=0, le=5000)
    duration_minutes: int | None = Field(default=None, ge=0, le=5000)
    price_amount: Decimal | None = Field(default=None, ge=0, le=Decimal("99999999"))
    price_currency: Literal["MAD", "EUR", "USD", "GBP"] = "MAD"
    price_basis: PriceBasis = "per_vehicle"
    price_qualifier: PriceQualifier = "from"
    price_confirmed: bool = False
    sort_order: int = Field(default=0, ge=-32768, le=32767)


class TransferOut(ORM):
    id: int
    code: str
    slug: str
    kind: str
    status: PublishStatus
    from_location_code: str
    to_location_code: str
    from_label: str
    to_label: str
    distance_km: int | None
    duration_minutes: int | None
    price_amount: Money | None
    price_currency: str
    price_basis: PriceBasis
    price_qualifier: PriceQualifier
    price_confirmed: bool
    sort_order: int
    updated_at: datetime


# --- Bookings -----------------------------------------------------------------

Name = Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=120)]
Phone = Annotated[str, StringConstraints(strip_whitespace=True, min_length=6, max_length=40, pattern=r"^[0-9+()\-.\s]+$")]
LongText = Annotated[str, StringConstraints(strip_whitespace=True, max_length=3000)]


class PublicBookingIn(BaseModel):
    """Sent by the website's booking form."""

    service_type: ServiceType
    # excursions / activities: the website id ("paradise-valley")
    experience_code: Code | None = None
    # what the visitor picked, used when no experience matches (e.g. a destination)
    service_label: ShortText | None = None
    service_date: date
    service_time: time | None = None
    adults: int = Field(ge=1, le=50)
    children: int = Field(default=0, ge=0, le=50)
    # transfers
    from_location_code: Code | None = None
    to_location_code: Code | None = None
    pickup_location: ShortText | None = None
    dropoff_location: ShortText | None = None
    flight_number: Annotated[str, StringConstraints(strip_whitespace=True, max_length=20)] | None = None
    trip_type: TripType | None = None
    return_date: date | None = None
    return_time: time | None = None
    # customer
    customer_name: Name
    customer_email: EmailStr
    customer_phone: Phone
    customer_country: Annotated[str, StringConstraints(strip_whitespace=True, max_length=80)] | None = None
    customer_message: LongText | None = None
    # honeypot: real visitors never fill it
    website: str | None = None

    _blank = field_validator(
        "experience_code", "service_label", "pickup_location", "dropoff_location", "flight_number",
        "customer_country", "customer_message", "from_location_code", "to_location_code", mode="before",
    )(_blank_to_none)


class PublicBookingOut(BaseModel):
    reference: str
    status: str


class BookingOut(ORM):
    id: int
    reference: str
    service_type: ServiceType
    experience_id: int | None
    transfer_route_id: int | None
    service_title: str
    service_date: date
    service_time: time | None
    adults: int
    children: int
    pickup_location: str | None
    dropoff_location: str | None
    flight_number: str | None
    trip_type: TripType | None
    return_date: date | None
    return_time: time | None
    customer_name: str
    customer_email: str
    customer_phone: str
    customer_country: str | None
    customer_message: str | None
    status: BookingStatus
    quoted_amount: Money | None
    currency: str
    admin_note: str | None
    source: BookingSource
    confirmed_at: datetime | None
    cancelled_at: datetime | None
    created_at: datetime
    updated_at: datetime


class BookingUpdateIn(BaseModel):
    """Every field is optional: only the ones sent are changed."""

    status: BookingStatus | None = None
    quoted_amount: Decimal | None = Field(default=None, ge=0, le=Decimal("99999999"))
    currency: Literal["MAD", "EUR", "USD", "GBP"] | None = None
    admin_note: LongText | None = None
    service_title: ShortText | None = None
    service_date: date | None = None
    service_time: time | None = None
    adults: int | None = Field(default=None, ge=1, le=50)
    children: int | None = Field(default=None, ge=0, le=50)
    pickup_location: ShortText | None = None
    dropoff_location: ShortText | None = None
    flight_number: Annotated[str, StringConstraints(strip_whitespace=True, max_length=20)] | None = None
    return_date: date | None = None
    return_time: time | None = None
    customer_name: Name | None = None
    customer_email: EmailStr | None = None
    customer_phone: Phone | None = None
    # send the customer an email about the new status (confirmed / rejected / cancelled)
    notify_customer: bool = False


class AdminBookingIn(BaseModel):
    """Booking typed in by the admin (phone / WhatsApp request)."""

    service_type: ServiceType
    experience_id: int | None = None
    transfer_route_id: int | None = None
    service_title: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]
    service_date: date
    service_time: time | None = None
    adults: int = Field(ge=1, le=50)
    children: int = Field(default=0, ge=0, le=50)
    pickup_location: ShortText | None = None
    dropoff_location: ShortText | None = None
    flight_number: Annotated[str, StringConstraints(strip_whitespace=True, max_length=20)] | None = None
    customer_name: Name
    customer_email: EmailStr
    customer_phone: Phone
    customer_message: LongText | None = None
    status: BookingStatus = "confirmed"
    quoted_amount: Decimal | None = Field(default=None, ge=0, le=Decimal("99999999"))
    admin_note: LongText | None = None
    source: BookingSource = "phone"

    _blank = field_validator("pickup_location", "dropoff_location", "flight_number", "customer_message", "admin_note", mode="before")(_blank_to_none)


class Page[T](BaseModel):
    items: list[T]
    total: int
    page: int
    page_size: int


# --- Messages -----------------------------------------------------------------


class PublicMessageIn(BaseModel):
    name: Name
    email: EmailStr
    phone: Phone | None = None
    subject: ShortText | None = None
    body: Annotated[str, StringConstraints(strip_whitespace=True, min_length=5, max_length=5000)]
    website: str | None = None  # honeypot

    _blank = field_validator("phone", "subject", mode="before")(_blank_to_none)


class MessageOut(ORM):
    id: int
    name: str
    email: str
    phone: str | None
    subject: str | None
    body: str
    status: MessageStatus
    admin_note: str | None
    read_at: datetime | None
    replied_at: datetime | None
    created_at: datetime


class MessageUpdateIn(BaseModel):
    status: MessageStatus | None = None
    admin_note: LongText | None = None
