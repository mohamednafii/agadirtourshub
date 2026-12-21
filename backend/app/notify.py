"""Side effects run after a response is sent: emails (Hostinger SMTP) and
the website cache refresh. Failures are logged, never shown to visitors."""

import logging
import smtplib
import ssl
import threading
from email.message import EmailMessage
from email.utils import formataddr

import httpx

from .config import get_settings
from .models import Booking, ContactMessage

log = logging.getLogger(__name__)


# --- Website cache --------------------------------------------------------------


# A visit that was reading the catalogue at the moment of an edit can put the
# old version back in the site's cache just after the first refresh. A second
# refresh a few seconds later clears it. Edits in quick succession share one
# second refresh.
_SECOND_REFRESH_DELAY = 3.0
_second_refresh: threading.Timer | None = None
_second_refresh_lock = threading.Lock()


def refresh_site_catalog() -> None:
    """Asks the Next.js site to drop its cached catalogue, so an edit made
    in the admin shows on the site at the next visit."""
    global _second_refresh
    if not get_settings().revalidate_secret:
        return
    _post_revalidate()
    with _second_refresh_lock:
        if _second_refresh is not None:
            _second_refresh.cancel()
        _second_refresh = threading.Timer(_SECOND_REFRESH_DELAY, _post_revalidate)
        _second_refresh.daemon = True
        _second_refresh.start()


def _post_revalidate() -> None:
    s = get_settings()
    try:
        r = httpx.post(
            f"{s.site_url}/api/revalidate",
            headers={"x-revalidate-secret": s.revalidate_secret},
            json={"tag": "catalog"},
            timeout=10,
        )
        if r.status_code != 200:
            log.warning("Site revalidate returned %s", r.status_code)
    except httpx.HTTPError as e:
        log.warning("Site revalidate failed: %s", e)


# --- Email ----------------------------------------------------------------------


def _send(to: str, subject: str, body: str, reply_to: str | None = None) -> None:
    s = get_settings()
    if not s.smtp_enabled or not to:
        log.info("Email skipped (SMTP not configured): %s → %s", subject, to)
        return
    subject = " ".join(subject.split())  # no line breaks in headers
    msg = EmailMessage()
    msg["From"] = formataddr(("AgadirToursHub", s.mail_from))
    msg["To"] = to
    msg["Subject"] = subject
    if reply_to:
        msg["Reply-To"] = reply_to
    msg.set_content(body)
    try:
        if s.smtp_port == 465:
            with smtplib.SMTP_SSL(s.smtp_host, s.smtp_port, context=ssl.create_default_context(), timeout=20) as smtp:
                smtp.login(s.smtp_user, s.smtp_password)
                smtp.send_message(msg)
        else:
            with smtplib.SMTP(s.smtp_host, s.smtp_port, timeout=20) as smtp:
                smtp.starttls(context=ssl.create_default_context())
                smtp.login(s.smtp_user, s.smtp_password)
                smtp.send_message(msg)
    except (smtplib.SMTPException, OSError) as e:
        log.error("Email to %s failed: %s", to, e)


def _booking_lines(b: Booking) -> list[str]:
    party = f"{b.adults} adult(s)" + (f", {b.children} child(ren)" if b.children else "")
    when = b.service_date.strftime("%A %d %B %Y") + (f" at {b.service_time.strftime('%H:%M')}" if b.service_time else "")
    lines = [f"Reference: {b.reference}", f"Service: {b.service_title}", f"Date: {when}", f"People: {party}"]
    if b.pickup_location:
        lines.append(f"Pickup: {b.pickup_location}")
    if b.dropoff_location:
        lines.append(f"Drop-off: {b.dropoff_location}")
    if b.trip_type == "round_trip" and b.return_date:
        lines.append(f"Return: {b.return_date:%d/%m/%Y}" + (f" at {b.return_time:%H:%M}" if b.return_time else ""))
    if b.flight_number:
        lines.append(f"Flight: {b.flight_number}")
    return lines


def booking_received(b: Booking) -> None:
    s = get_settings()
    details = "\n".join(_booking_lines(b))
    _send(
        s.admin_notify_email,
        f"New booking request {b.reference} — {b.service_title}",
        f"{details}\n\nCustomer: {b.customer_name}\nEmail: {b.customer_email}\nPhone: {b.customer_phone}\n"
        f"Message: {b.customer_message or '-'}\n\nOpen the admin: {s.site_url}/admin/bookings?id={b.id}\n",
        reply_to=b.customer_email,
    )
    _send(
        b.customer_email,
        f"We received your request {b.reference} — AgadirToursHub",
        f"Hello {b.customer_name},\n\nThank you for your request. Our team will check availability and "
        f"confirm the final price with you shortly. Nothing is booked or charged yet.\n\n{details}\n\n"
        f"AgadirToursHub\n{s.site_url}\n",
        reply_to=s.admin_notify_email or None,
    )


_STATUS_TEXT = {
    "confirmed": ("Your booking {ref} is confirmed", "Good news: your booking is confirmed."),
    "rejected": ("About your request {ref}", "Unfortunately we cannot offer this trip on the requested date. Reply to this email and we will suggest another option."),
    "cancelled": ("Your booking {ref} is cancelled", "Your booking has been cancelled. Reply to this email if this is a mistake."),
}


def booking_status_changed(b: Booking) -> None:
    text = _STATUS_TEXT.get(b.status)
    if not text:
        return
    s = get_settings()
    subject, intro = text
    price = f"\nPrice: {b.quoted_amount:,.0f} {b.currency}" if b.quoted_amount is not None and b.status == "confirmed" else ""
    _send(
        b.customer_email,
        subject.format(ref=b.reference) + " — AgadirToursHub",
        f"Hello {b.customer_name},\n\n{intro}\n\n" + "\n".join(_booking_lines(b)) + price + f"\n\nAgadirToursHub\n{s.site_url}\n",
        reply_to=s.admin_notify_email or None,
    )


def message_received(m: ContactMessage) -> None:
    s = get_settings()
    _send(
        s.admin_notify_email,
        f"New message from {m.name}" + (f" — {m.subject}" if m.subject else ""),
        f"From: {m.name} <{m.email}>\nPhone: {m.phone or '-'}\n\n{m.body}\n\nOpen the admin: {s.site_url}/admin/messages?id={m.id}\n",
        reply_to=m.email,
    )
