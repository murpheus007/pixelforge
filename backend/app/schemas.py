"""Pydantic schemas for request/response validation."""

import uuid
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


# ── Generation Request ──────────────────────────────────────────

class GenerationRequest(BaseModel):
    prompt: str = Field(..., min_length=1, max_length=2000, description="Image prompt")
    negative_prompt: str = Field(default="", max_length=1000)
    model: str = Field(default="black-forest-labs/flux.2-klein-4b")
    width: int = Field(default=1024, ge=256, le=2048)
    height: int = Field(default=1024, ge=256, le=2048)
    steps: int = Field(default=28, ge=1, le=50)
    guidance_scale: float = Field(default=3.5, ge=1.0, le=20.0)


# ── Generation Response ─────────────────────────────────────────

class GenerationResponse(BaseModel):
    id: uuid.UUID
    prompt: str
    model: str
    width: int
    height: int
    status: str
    image_url: str = ""
    created_at: datetime
    completed_at: Optional[datetime] = None
    error_message: str = ""

    class Config:
        from_attributes = True


class GenerationCreatedResponse(BaseModel):
    message: str = "Generation started"
    job_id: uuid.UUID
    status: str = "pending"


class GenerationStatusResponse(BaseModel):
    id: uuid.UUID
    status: str
    image_url: str = ""
    error_message: str = ""
    created_at: datetime
    completed_at: Optional[datetime] = None


# ── Gallery ─────────────────────────────────────────────────────

class GalleryResponse(BaseModel):
    items: list[GenerationResponse]
    total: int
    page: int
    page_size: int
    has_more: bool


# ── User ────────────────────────────────────────────────────────

class UserCreate(BaseModel):
    clerk_id: str
    email: str


class UserResponse(BaseModel):
    id: uuid.UUID
    email: str
    created_at: datetime

    class Config:
        from_attributes = True
