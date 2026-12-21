"""AgadirToursHub API.

Run locally:  uvicorn app.main:app --reload   (from the backend/ folder)
API docs:     http://localhost:8000/docs  (development only)
"""

import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text

from .config import get_settings
from .db import engine
from .routers import admin_auth, admin_catalog, admin_inbox, public

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")

settings = get_settings()
is_dev = settings.environment == "development"

app = FastAPI(
    title="AgadirToursHub API",
    version="1.0.0",
    docs_url="/docs" if is_dev else None,
    redoc_url=None,
    openapi_url="/openapi.json" if is_dev else None,
)

if settings.cors_origin_list:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
        allow_headers=["Content-Type", "X-Requested-With"],
    )


@app.middleware("http")
async def security_headers(request, call_next):
    response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    if request.url.path.startswith("/api/admin"):
        response.headers["Cache-Control"] = "no-store"
    return response


app.include_router(public.router)
app.include_router(admin_auth.router)
app.include_router(admin_inbox.router)
app.include_router(admin_catalog.router)

# Photos uploaded with STORAGE=local.
settings.upload_dir.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.upload_dir), name="uploads")


@app.get("/api/health", tags=["public"])
def health():
    """Checks that the API can reach the Hostinger database."""
    with engine.connect() as conn:
        conn.execute(text("SELECT 1"))
    return {"ok": True, "database": "connected"}
