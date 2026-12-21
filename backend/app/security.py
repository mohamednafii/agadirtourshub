"""Admin authentication: Argon2 password hashes + a signed token in an
httpOnly cookie, and a small in-memory rate limiter."""

import hashlib
import threading
import time
from collections import defaultdict, deque
from datetime import UTC, datetime, timedelta

import jwt
from fastapi import Depends, HTTPException, Request, status
from pwdlib import PasswordHash
from sqlalchemy.orm import Session

from .config import get_settings
from .db import get_db
from .models import AdminUser

COOKIE_NAME = "ath_admin"
_hasher = PasswordHash.recommended()


def hash_password(password: str) -> str:
    return _hasher.hash(password)


def verify_password(password: str, password_hash: str) -> bool:
    try:
        return _hasher.verify(password, password_hash)
    except Exception:
        return False


def _password_version(user: AdminUser) -> str:
    # Changing the password changes this value, which signs out every
    # existing session.
    return hashlib.sha256(user.password_hash.encode()).hexdigest()[:16]


def create_session_token(user: AdminUser) -> str:
    s = get_settings()
    now = datetime.now(UTC)
    payload = {
        "sub": str(user.id),
        "pv": _password_version(user),
        "iat": now,
        "exp": now + timedelta(hours=s.session_hours),
    }
    return jwt.encode(payload, s.jwt_secret, algorithm="HS256")


def set_session_cookie(response, token: str) -> None:
    s = get_settings()
    response.set_cookie(
        COOKIE_NAME,
        token,
        max_age=s.session_hours * 3600,
        httponly=True,
        secure=s.cookie_secure,
        samesite="lax",
        path="/",
    )


def clear_session_cookie(response) -> None:
    s = get_settings()
    response.delete_cookie(COOKIE_NAME, path="/", secure=s.cookie_secure, httponly=True, samesite="lax")


_UNAUTHORIZED = HTTPException(status.HTTP_401_UNAUTHORIZED, detail="Not signed in")


def current_admin(request: Request, db: Session = Depends(get_db)) -> AdminUser:
    token = request.cookies.get(COOKIE_NAME)
    if not token:
        raise _UNAUTHORIZED
    try:
        payload = jwt.decode(token, get_settings().jwt_secret, algorithms=["HS256"], options={"require": ["exp", "sub"]})
    except jwt.PyJWTError:
        raise _UNAUTHORIZED from None
    user = db.get(AdminUser, int(payload["sub"]))
    if not user or not user.is_active or payload.get("pv") != _password_version(user):
        raise _UNAUTHORIZED
    return user


def require_same_origin_json(request: Request) -> None:
    """Extra CSRF guard for admin writes: browsers cannot send a cross-site
    request with this custom header without a CORS preflight, which we
    don't allow for other sites."""
    if request.method in ("POST", "PUT", "PATCH", "DELETE") and request.headers.get("x-requested-with") != "agadirtourshub-admin":
        raise HTTPException(status.HTTP_403_FORBIDDEN, detail="Missing admin request header")


# --- Rate limiting ----------------------------------------------------------


class RateLimiter:
    """Sliding window, in memory (one API process). Good enough to stop
    password guessing and form spam on a small site."""

    def __init__(self, limit: int, window_seconds: int):
        self.limit = limit
        self.window = window_seconds
        self._hits: dict[str, deque[float]] = defaultdict(deque)
        self._lock = threading.Lock()

    def _prune(self, q: deque[float], now: float) -> None:
        while q and now - q[0] > self.window:
            q.popleft()

    def blocked(self, key: str) -> bool:
        now = time.monotonic()
        with self._lock:
            q = self._hits[key]
            self._prune(q, now)
            return len(q) >= self.limit

    def hit(self, key: str) -> None:
        now = time.monotonic()
        with self._lock:
            q = self._hits[key]
            self._prune(q, now)
            q.append(now)

    def reset(self, key: str) -> None:
        with self._lock:
            self._hits.pop(key, None)


login_failures = RateLimiter(limit=5, window_seconds=15 * 60)
public_forms = RateLimiter(limit=8, window_seconds=60 * 60)


def client_ip(request: Request) -> str:
    # Behind the Next.js rewrite / hosting proxy the visitor's IP is the
    # first entry of X-Forwarded-For.
    fwd = request.headers.get("x-forwarded-for")
    if fwd:
        return fwd.split(",")[0].strip()
    return request.client.host if request.client else "unknown"
