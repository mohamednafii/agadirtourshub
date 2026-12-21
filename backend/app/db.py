from collections.abc import Iterator

from sqlalchemy import URL, create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from .config import get_settings

_s = get_settings()

# URL.create escapes special characters in the password (@, :, /...).
DATABASE_URL = URL.create(
    "mysql+pymysql",
    username=_s.db_user,
    password=_s.db_password,
    host=_s.db_host,
    port=_s.db_port,
    database=_s.db_name,
    query={"charset": "utf8mb4"},
)

# Shared hosting limits simultaneous connections and closes idle ones:
# keep the pool small, test connections before use and recycle them early.
engine = create_engine(
    DATABASE_URL,
    pool_size=3,
    max_overflow=4,
    pool_pre_ping=True,
    pool_recycle=280,
    connect_args={"connect_timeout": 10},
)

SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


def get_db() -> Iterator[Session]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
