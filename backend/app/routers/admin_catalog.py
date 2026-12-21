"""Admin: excursions & activities, their photos, and transfer routes.
Every change asks the website to refresh its cached catalogue."""

from datetime import datetime

from fastapi import APIRouter, BackgroundTasks, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .. import notify
from ..db import get_db
from ..models import Experience, ExperiencePhoto, TransferRoute
from ..schemas import (
    ExperienceIn,
    ExperienceListItem,
    ExperienceOut,
    PhotoOut,
    PhotoUpdateIn,
    ReorderIn,
    StatusIn,
    TransferIn,
    TransferOut,
)
from ..security import current_admin, require_same_origin_json
from ..serializers import has_page
from ..storage import delete_photo_file, save_photo

router = APIRouter(prefix="/api/admin", tags=["admin: catalogue"], dependencies=[Depends(current_admin), Depends(require_same_origin_json)])

MAX_PHOTOS = 12


def _commit(db: Session, what: str) -> None:
    try:
        db.commit()
    except IntegrityError as e:
        db.rollback()
        msg = str(e.orig)
        field = "slug" if "slug" in msg else "code" if "code" in msg else None
        detail = f"Another {what} already uses this {field}" if field else f"Could not save the {what}"
        raise HTTPException(status.HTTP_409_CONFLICT, detail=detail) from None


def _refresh_site(tasks: BackgroundTasks) -> None:
    tasks.add_task(notify.refresh_site_catalog)


# --- Experiences --------------------------------------------------------------


def _experience_out(e: Experience) -> ExperienceOut:
    out = ExperienceOut.model_validate(e)
    out.has_page = has_page(e)
    return out


def _get_experience(db: Session, experience_id: int) -> Experience:
    e = db.get(Experience, experience_id)
    if not e:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Excursion or activity not found")
    return e


def _apply(e: Experience, body: ExperienceIn) -> None:
    data = body.model_dump(exclude={"has_page", "itinerary"})
    for k, v in data.items():
        setattr(e, k, v)
    if body.has_page:
        e.itinerary = [s.model_dump(exclude_none=True) for s in body.itinerary]
        # A page needs at least an empty list (NULL = no page).
        e.overview = body.overview or []
    else:
        for k in ("overview", "highlights", "itinerary", "included", "not_included", "good_to_know"):
            setattr(e, k, None)
    if e.status == "published" and not e.published_at:
        e.published_at = datetime.now()


@router.get("/experiences", response_model=list[ExperienceListItem])
def list_experiences(db: Session = Depends(get_db)):
    items = []
    for e in db.scalars(select(Experience).order_by(Experience.type, Experience.sort_order, Experience.id)).all():
        item = ExperienceListItem.model_validate(e)
        cover = next((p for p in e.photos if p.is_cover), None)
        item.cover_path = cover.file_path if cover else None
        item.photo_count = sum(1 for p in e.photos if p.file_path)
        item.empty_slots = sum(1 for p in e.photos if not p.file_path)
        items.append(item)
    return items


@router.get("/experiences/{experience_id}", response_model=ExperienceOut)
def get_experience(experience_id: int, db: Session = Depends(get_db)):
    return _experience_out(_get_experience(db, experience_id))


@router.post("/experiences", response_model=ExperienceOut, status_code=status.HTTP_201_CREATED)
def create_experience(body: ExperienceIn, tasks: BackgroundTasks, db: Session = Depends(get_db)):
    e = Experience()
    _apply(e, body)
    # Every experience gets a cover slot so the site can show a placeholder.
    e.photos = [ExperiencePhoto(is_cover=True, position=0, hint=body.title)]
    db.add(e)
    _commit(db, "excursion")
    db.refresh(e)
    _refresh_site(tasks)
    return _experience_out(e)


@router.put("/experiences/{experience_id}", response_model=ExperienceOut)
def update_experience(experience_id: int, body: ExperienceIn, tasks: BackgroundTasks, db: Session = Depends(get_db)):
    e = _get_experience(db, experience_id)
    _apply(e, body)
    _commit(db, "excursion")
    db.refresh(e)
    _refresh_site(tasks)
    return _experience_out(e)


@router.patch("/experiences/{experience_id}/status", response_model=ExperienceOut)
def set_experience_status(experience_id: int, body: StatusIn, tasks: BackgroundTasks, db: Session = Depends(get_db)):
    e = _get_experience(db, experience_id)
    e.status = body.status
    if body.status == "published" and not e.published_at:
        e.published_at = datetime.now()
    db.commit()
    db.refresh(e)
    _refresh_site(tasks)
    return _experience_out(e)


@router.delete("/experiences/{experience_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_experience(experience_id: int, tasks: BackgroundTasks, db: Session = Depends(get_db)):
    e = _get_experience(db, experience_id)
    paths = [p.file_path for p in e.photos]
    db.delete(e)  # bookings keep their copy of the title (experience_id → NULL)
    db.commit()
    for p in paths:
        delete_photo_file(p)
    _refresh_site(tasks)


# --- Photos -------------------------------------------------------------------


def _get_photo(db: Session, photo_id: int) -> ExperiencePhoto:
    p = db.get(ExperiencePhoto, photo_id)
    if not p:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Photo not found")
    return p


def _make_cover(e: Experience, photo: ExperiencePhoto) -> None:
    for p in e.photos:
        if p.is_cover and p.id != photo.id:
            p.is_cover = False
            p.position = max((x.position for x in e.photos), default=0) + 1
    photo.is_cover = True
    photo.position = 0


@router.post("/experiences/{experience_id}/photos", response_model=PhotoOut, status_code=status.HTTP_201_CREATED)
async def upload_photo(
    experience_id: int,
    tasks: BackgroundTasks,
    file: UploadFile = File(...),
    slot_id: int | None = Form(None, description="Fill / replace this photo slot instead of adding a new photo"),
    alt_text: str | None = Form(None, max_length=255),
    is_cover: bool = Form(False),
    db: Session = Depends(get_db),
):
    e = _get_experience(db, experience_id)
    if slot_id is not None:
        photo = _get_photo(db, slot_id)
        if photo.experience_id != e.id:
            raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Photo not found")
    else:
        if len(e.photos) >= MAX_PHOTOS:
            raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, detail=f"Maximum {MAX_PHOTOS} photos")
        photo = ExperiencePhoto(experience_id=e.id, position=max((p.position for p in e.photos), default=0) + 1)
        e.photos.append(photo)

    stored = await save_photo(file)
    old = photo.file_path
    photo.file_path, photo.width, photo.height = stored.path, stored.width, stored.height
    if alt_text and alt_text.strip():
        photo.alt_text = alt_text.strip()
    if is_cover or not any(p.is_cover for p in e.photos):
        _make_cover(e, photo)
    db.commit()
    db.refresh(photo)
    if old and old != stored.path:
        delete_photo_file(old)
    _refresh_site(tasks)
    return photo


@router.patch("/photos/{photo_id}", response_model=PhotoOut)
def update_photo(photo_id: int, body: PhotoUpdateIn, tasks: BackgroundTasks, db: Session = Depends(get_db)):
    p = _get_photo(db, photo_id)
    data = body.model_dump(exclude_unset=True)
    for k in ("alt_text", "hint", "focus"):
        if k in data:
            setattr(p, k, data[k])
    if data.get("is_cover"):
        _make_cover(p.experience, p)
    db.commit()
    db.refresh(p)
    _refresh_site(tasks)
    return p


@router.delete("/photos/{photo_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_photo(photo_id: int, tasks: BackgroundTasks, keep_slot: bool = True, db: Session = Depends(get_db)):
    """keep_slot=true (default) empties the photo but keeps its place, so the
    site shows the placeholder again. keep_slot=false removes it entirely."""
    p = _get_photo(db, photo_id)
    path = p.file_path
    if keep_slot or p.is_cover:
        p.file_path = None
        p.width = p.height = None
    else:
        db.delete(p)
    db.commit()
    delete_photo_file(path)
    _refresh_site(tasks)


@router.post("/experiences/{experience_id}/photos/reorder", response_model=list[PhotoOut])
def reorder_photos(experience_id: int, body: ReorderIn, tasks: BackgroundTasks, db: Session = Depends(get_db)):
    e = _get_experience(db, experience_id)
    gallery = {p.id: p for p in e.photos if not p.is_cover}
    if set(body.photo_ids) != set(gallery):
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Send every gallery photo id exactly once")
    for i, pid in enumerate(body.photo_ids, start=1):
        gallery[pid].position = i
    db.commit()
    db.refresh(e)
    _refresh_site(tasks)
    return e.photos


# --- Transfers ----------------------------------------------------------------


def _get_transfer(db: Session, transfer_id: int) -> TransferRoute:
    t = db.get(TransferRoute, transfer_id)
    if not t:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Transfer route not found")
    return t


@router.get("/transfers", response_model=list[TransferOut])
def list_transfers(db: Session = Depends(get_db)):
    return db.scalars(select(TransferRoute).order_by(TransferRoute.sort_order, TransferRoute.id)).all()


@router.post("/transfers", response_model=TransferOut, status_code=status.HTTP_201_CREATED)
def create_transfer(body: TransferIn, tasks: BackgroundTasks, db: Session = Depends(get_db)):
    t = TransferRoute(**body.model_dump())
    db.add(t)
    _commit(db, "transfer route")
    db.refresh(t)
    _refresh_site(tasks)
    return t


@router.put("/transfers/{transfer_id}", response_model=TransferOut)
def update_transfer(transfer_id: int, body: TransferIn, tasks: BackgroundTasks, db: Session = Depends(get_db)):
    t = _get_transfer(db, transfer_id)
    for k, v in body.model_dump().items():
        setattr(t, k, v)
    _commit(db, "transfer route")
    db.refresh(t)
    _refresh_site(tasks)
    return t


@router.delete("/transfers/{transfer_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_transfer(transfer_id: int, tasks: BackgroundTasks, db: Session = Depends(get_db)):
    db.delete(_get_transfer(db, transfer_id))
    db.commit()
    _refresh_site(tasks)
