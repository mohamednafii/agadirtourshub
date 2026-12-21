"""Photo uploads: checked and converted to WebP with Pillow, then stored
either on the API server's disk (local, for development) or on Cloudinary
(production: hosts like Render erase their disk on every restart)."""

import hashlib
import io
import logging
import secrets
import time
from dataclasses import dataclass
from pathlib import Path

import httpx
from fastapi import HTTPException, UploadFile, status
from PIL import Image, ImageOps, UnidentifiedImageError

from .config import get_settings

log = logging.getLogger(__name__)

ALLOWED_FORMATS = {"JPEG", "PNG", "WEBP", "MPO"}
MAX_SIDE = 2000
WEBP_QUALITY = 82
Image.MAX_IMAGE_PIXELS = 60_000_000  # refuse decompression bombs

LOCAL_PREFIX = "/uploads/"


@dataclass
class StoredImage:
    path: str  # what goes in experience_photos.file_path
    width: int
    height: int


def _bad(msg: str) -> HTTPException:
    return HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, detail=msg)


async def _read_limited(upload: UploadFile) -> bytes:
    limit = get_settings().max_upload_mb * 1024 * 1024
    data = await upload.read(limit + 1)
    if len(data) > limit:
        raise _bad(f"Photo is larger than {get_settings().max_upload_mb} MB")
    if not data:
        raise _bad("Empty file")
    return data


def _to_webp(data: bytes) -> tuple[bytes, int, int]:
    try:
        with Image.open(io.BytesIO(data)) as probe:
            fmt = probe.format
            probe.verify()
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError):
        raise _bad("This file is not a valid image") from None
    if fmt not in ALLOWED_FORMATS:
        raise _bad("Use a JPG, PNG or WebP photo")

    with Image.open(io.BytesIO(data)) as img:
        img = ImageOps.exif_transpose(img)
        if img.mode not in ("RGB", "RGBA"):
            img = img.convert("RGBA" if "transparency" in img.info or img.mode in ("LA", "P") else "RGB")
        img.thumbnail((MAX_SIDE, MAX_SIDE), Image.Resampling.LANCZOS)
        out = io.BytesIO()
        # Saving without exif drops GPS and camera metadata.
        img.save(out, "WEBP", quality=WEBP_QUALITY, method=5)
        return out.getvalue(), img.width, img.height


def _upload_dir() -> Path:
    d = get_settings().upload_dir / "experiences"
    d.mkdir(parents=True, exist_ok=True)
    return d


def _cloudinary_upload(webp: bytes, public_id: str) -> str:
    s = get_settings()
    ts = str(int(time.time()))
    params = {"folder": s.cloudinary_folder, "public_id": public_id, "timestamp": ts}
    to_sign = "&".join(f"{k}={params[k]}" for k in sorted(params)) + s.cloudinary_api_secret
    signature = hashlib.sha1(to_sign.encode()).hexdigest()
    r = httpx.post(
        f"https://api.cloudinary.com/v1_1/{s.cloudinary_cloud_name}/image/upload",
        data={**params, "api_key": s.cloudinary_api_key, "signature": signature},
        files={"file": (f"{public_id}.webp", webp, "image/webp")},
        timeout=60,
    )
    if r.status_code != 200:
        log.error("Cloudinary upload failed: %s %s", r.status_code, r.text[:300])
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, detail="Photo storage is unavailable, try again")
    return r.json()["secure_url"]


async def save_photo(upload: UploadFile) -> StoredImage:
    data = await _read_limited(upload)
    webp, w, h = _to_webp(data)
    name = secrets.token_hex(10)
    if get_settings().storage == "cloudinary":
        return StoredImage(_cloudinary_upload(webp, name), w, h)
    (_upload_dir() / f"{name}.webp").write_bytes(webp)
    return StoredImage(f"{LOCAL_PREFIX}experiences/{name}.webp", w, h)


def delete_photo_file(path: str | None) -> None:
    """Removes a file this API stored locally. Bundled site images
    (/images/...) and Cloudinary files are left alone."""
    if not path or not path.startswith(LOCAL_PREFIX + "experiences/"):
        return
    f = _upload_dir() / Path(path).name
    try:
        f.unlink(missing_ok=True)
    except OSError:
        log.warning("Could not delete %s", f)
