"""Celery task definitions for async image generation."""

import asyncio
from datetime import datetime, UTC
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker

from celery_worker import celery_app
from app.config import settings
from app.models import Generation, User
from app.services.image_generator import generate_image, close_http_client
from app.services.storage import download_and_store_image

# Sync engine for Celery worker (runs in sync context)
sync_engine = create_async_engine(settings.database_url, echo=False)
AsyncSessionLocal = async_sessionmaker(sync_engine, class_=AsyncSession, expire_on_commit=False)


def _run(coro):
    """Run an async coroutine safely in the Celery worker context.

    Handles three cases:
    1. No event loop exists -> asyncio.run()
    2. Event loop exists but is not running -> loop.run_until_complete()
    3. Event loop is already running -> create a new loop in a thread

    The "Future attached to a different loop" error happens when code
    uses asyncio.run() (which creates a new loop) while another loop
    already exists in the current thread (common inside Celery workers).
    """
    try:
        loop = asyncio.get_running_loop()
    except RuntimeError:
        # No running loop — safe to create one
        try:
            return asyncio.run(coro)
        except RuntimeError:
            # Edge case: closed loop exists in this thread
            loop = asyncio.new_event_loop()
            asyncio.set_event_loop(loop)
            try:
                return loop.run_until_complete(coro)
            finally:
                loop.close()
    else:
        # A loop is already running — create a new one in isolation
        new_loop = asyncio.new_event_loop()
        try:
            return new_loop.run_until_complete(coro)
        finally:
            new_loop.close()


@celery_app.task(bind=True, name="generate_image_task", max_retries=2)
def generate_image_task(self, generation_id: str, prompt: str, **kwargs):
    """
    Async image generation task.
    1. Calls OpenRouter API
    2. Downloads and stores image in MinIO
    3. Updates generation record in DB
    """
    async def _execute():
        async with AsyncSessionLocal() as session:
            try:
                # Update status to processing
                gen = await session.get(Generation, generation_id)
                if not gen:
                    return {"error": "Generation not found"}

                gen.status = "processing"
                await session.commit()

                # Generate image via OpenRouter
                result = await generate_image(
                    prompt=prompt,
                    model=kwargs.get("model", "black-forest-labs/flux.2-klein-4b"),
                    width=kwargs.get("width", 1024),
                    height=kwargs.get("height", 1024),
                    steps=kwargs.get("steps", 28),
                    guidance_scale=kwargs.get("guidance_scale", 3.5),
                    negative_prompt=kwargs.get("negative_prompt", ""),
                )

                # Download and store image
                image_url = result["image_url"]
                stored_url, image_key = await download_and_store_image(
                    image_url, generation_id
                )

                # Update generation record
                gen.status = "completed"
                gen.image_url = stored_url
                gen.image_key = image_key
                gen.completed_at = datetime.now(UTC)
                await session.commit()

                return {
                    "status": "completed",
                    "generation_id": generation_id,
                    "image_url": stored_url,
                }

            except Exception as e:
                # Update with error
                async with AsyncSessionLocal() as session:
                    try:
                        gen = await session.get(Generation, generation_id)
                        if gen:
                            gen.status = "failed"
                            gen.error_message = str(e)[:500]
                            await session.commit()
                    except Exception:
                        pass

                # Retry on transient errors
                if self.request.retries < self.max_retries:
                    raise self.retry(exc=e, countdown=10)

                return {"status": "failed", "error": str(e)}

    return _run(_execute())


@celery_app.task(name="cleanup_failed_generations")
def cleanup_failed_generations():
    """Daily cleanup task for stale pending/processing generations."""
    async def _execute():
        async with AsyncSessionLocal() as session:
            from sqlalchemy import update
            cutoff = datetime.now(UTC).replace(hour=0, minute=0, second=0, microsecond=0)
            stmt = (
                update(Generation)
                .where(Generation.status.in_(["pending", "processing"]))
                .where(Generation.created_at < cutoff)
                .values(status="failed", error_message="Timed out")
            )
            await session.execute(stmt)
            await session.commit()

    return _run(_execute())
