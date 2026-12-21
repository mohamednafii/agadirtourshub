from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import AdminUser
from ..schemas import AdminOut, LoginIn, PasswordChangeIn
from ..security import (
    clear_session_cookie,
    client_ip,
    create_session_token,
    current_admin,
    hash_password,
    login_failures,
    require_same_origin_json,
    set_session_cookie,
    verify_password,
)

router = APIRouter(prefix="/api/admin/auth", tags=["admin: auth"], dependencies=[Depends(require_same_origin_json)])

# Verified against when the email is unknown, so the response time does not
# reveal which emails exist.
_DUMMY_HASH = hash_password("not-a-real-password")


@router.post("/login", response_model=AdminOut)
def login(body: LoginIn, request: Request, response: Response, db: Session = Depends(get_db)):
    email = str(body.email).lower()
    keys = (f"ip:{client_ip(request)}", f"email:{email}")
    if any(login_failures.blocked(k) for k in keys):
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, detail="Too many attempts. Wait 15 minutes and try again.")

    user = db.scalar(select(AdminUser).where(func.lower(AdminUser.email) == email))
    ok = verify_password(body.password, user.password_hash if user else _DUMMY_HASH)
    if not user or not ok or not user.is_active:
        for k in keys:
            login_failures.hit(k)
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, detail="Wrong email or password")

    for k in keys:
        login_failures.reset(k)
    user.last_login_at = datetime.now()
    db.commit()
    set_session_cookie(response, create_session_token(user))
    return user


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(response: Response):
    clear_session_cookie(response)


@router.get("/me", response_model=AdminOut)
def me(admin: AdminUser = Depends(current_admin)):
    return admin


@router.post("/password", status_code=status.HTTP_204_NO_CONTENT)
def change_password(body: PasswordChangeIn, response: Response, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    if not verify_password(body.current_password, admin.password_hash):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, detail="The current password is wrong")
    admin.password_hash = hash_password(body.new_password)
    db.commit()
    # Old sessions stop working; keep this browser signed in.
    set_session_cookie(response, create_session_token(admin))
