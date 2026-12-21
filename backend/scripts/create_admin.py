"""Creates the admin account, or resets its password.

    python -m scripts.create_admin you@example.com

Run from the backend/ folder. The password is asked twice and never shown.
"""

import getpass
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from email_validator import EmailNotValidError, validate_email  # noqa: E402
from sqlalchemy import func, select  # noqa: E402

from app.db import SessionLocal  # noqa: E402
from app.models import AdminUser  # noqa: E402
from app.security import hash_password  # noqa: E402


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit("Usage: python -m scripts.create_admin you@example.com")
    try:
        email = validate_email(sys.argv[1], check_deliverability=False).normalized.lower()
    except EmailNotValidError as e:
        sys.exit(f"Invalid email: {e}")

    password = getpass.getpass("New admin password (min. 10 characters): ")
    if len(password) < 10:
        sys.exit("Password too short (min. 10 characters).")
    if getpass.getpass("Repeat the password: ") != password:
        sys.exit("The passwords do not match.")

    with SessionLocal() as db:
        user = db.scalar(select(AdminUser).where(func.lower(AdminUser.email) == email))
        if user:
            user.password_hash = hash_password(password)
            user.is_active = True
            action = "Password reset for"
        else:
            db.add(AdminUser(email=email, password_hash=hash_password(password), is_active=True))
            action = "Admin created:"
        db.commit()
    print(f"{action} {email}")


if __name__ == "__main__":
    main()
