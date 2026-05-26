"""Gallery routes for browsing generation history."""

import uuid
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.database import get_db
from app.models import Generation, User
from app.schemas import GalleryResponse, GenerationResponse
from app.routers.generate import get_current_user
from app.services.storage import delete_image

router = APIRouter()

PAGE_SIZE = 12


@router.get("/gallery", response_model=GalleryResponse)
async def list_gallery(
    page: int = Query(default=1, ge=1),
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """List user's generation history, newest first."""
    offset = (page - 1) * PAGE_SIZE

    # Get total count
    count_result = await db.execute(
        select(func.count(Generation.id)).where(Generation.user_id == user.id)
    )
    total = count_result.scalar()

    # Get page of results
    result = await db.execute(
        select(Generation)
        .where(Generation.user_id == user.id)
        .order_by(Generation.created_at.desc())
        .offset(offset)
        .limit(PAGE_SIZE)
    )
    items = result.scalars().all()

    return GalleryResponse(
        items=[GenerationResponse.model_validate(g) for g in items],
        total=total,
        page=page,
        page_size=PAGE_SIZE,
        has_more=offset + PAGE_SIZE < total,
    )


@router.delete("/gallery/{generation_id}")
async def delete_generation(
    generation_id: uuid.UUID,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete a generation and its stored image."""
    gen = await db.get(Generation, generation_id)

    if not gen or gen.user_id != user.id:
        raise HTTPException(status_code=404, detail="Generation not found")

    # Delete from MinIO
    if gen.image_key:
        delete_image(gen.image_key)

    # Delete from DB
    await db.delete(gen)
    await db.commit()

    return {"message": "Generation deleted"}
