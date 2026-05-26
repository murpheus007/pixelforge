"""OpenRouter image generation service."""

import httpx
from typing import Optional
from app.config import settings

OPENROUTER_BASE = "https://openrouter.ai/api/v1"
DEFAULT_MODEL = "black-forest-labs/flux.2-klein-4b"


class ImageGenerationError(Exception):
    def __init__(self, message: str, status_code: int = 500):
        self.message = message
        self.status_code = status_code
        super().__init__(message)


async def generate_image(
    prompt: str,
    model: str = DEFAULT_MODEL,
    width: int = 1024,
    height: int = 1024,
    steps: int = 28,
    guidance_scale: float = 3.5,
    negative_prompt: str = "",
) -> dict:
    """
    Generate an image via OpenRouter.
    Tries multiple endpoints in order of likelihood.
    """
    if not settings.openrouter_api_key:
        raise ImageGenerationError("OpenRouter API key not configured", 500)

    # Attempt 1: OpenAI-compatible images endpoint via OpenRouter
    result = await _try_images_endpoint(
        client=None, prompt=prompt, model=model,
        width=width, height=height, steps=steps,
        guidance_scale=guidance_scale, negative_prompt=negative_prompt
    )
    if result:
        return result

    raise ImageGenerationError(
        "Image generation failed. Check OpenRouter dashboard to confirm "
        f"model '{model}' supports image generation.",
        500
    )


async def _try_images_endpoint(
    client,
    prompt: str,
    model: str,
    width: int,
    height: int,
    steps: int,
    guidance_scale: float,
    negative_prompt: str,
) -> Optional[dict]:
    """OpenAI-compatible /images/generations via OpenRouter."""
    async with httpx.AsyncClient(timeout=300.0) as ac:
        payload = {
            "model": model,
            "prompt": prompt,
            "n": 1,
        }

        response = await ac.post(
            f"{OPENROUTER_BASE}/images/generations",
            headers={
                "Authorization": f"Bearer {settings.openrouter_api_key}",
                "Content-Type": "application/json",
                "HTTP-Referer": "http://localhost:3000",
                "X-Title": "PixelForge",
            },
            json=payload,
        )

        if response.status_code != 200:
            return None

        data = response.json()
        choices = data.get("data", [])
        if not choices:
            return None

        image_url = choices[0].get("url", "")
        if not image_url:
            return None

        return {
            "status": "completed",
            "image_url": image_url,
            "model": model,
            "prompt": prompt,
            "width": width,
            "height": height,
        }
