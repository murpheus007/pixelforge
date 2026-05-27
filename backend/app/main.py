"""PixelForge backend — FastAPI application."""

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import engine, Base
from app.services.image_generator import close_http_client
from app.routers import generate, gallery


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Create tables on startup."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    await close_http_client()
    await engine.dispose()


app = FastAPI(
    title="PixelForge",
    description="AI Image Generation Platform",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(generate.router, prefix="/api", tags=["generate"])
app.include_router(gallery.router, prefix="/api", tags=["gallery"])


@app.get("/health")
async def health_check():
    return {"status": "ok", "service": "pixelforge-backend"}
