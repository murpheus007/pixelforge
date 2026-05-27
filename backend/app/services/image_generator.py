"""OpenRouter image generation service."""

import httpx
from typing import Optional, Any
from app.config import settings

OPENROUTER_BASE = "https://openrouter.ai/api/v1"
DEFAULT_MODEL = "black-forest-labs/flux.2-klein-4b"

# Global client for connection pooling
_http_client: Optional[httpx.AsyncClient] = None

def get_http_client() -> httpx.AsyncClient:
    global _http_client
    if _http_client is None or _http_client.is_closed:
        _http_client = httpx.AsyncClient(timeout=300.0)
    return _http_client

async def close_http_client():
    global _http_client
    if _http_client:
        await _http_client.aclose()
        _http_client = None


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
    """
    if not settings.openrouter_api_key:
        raise ImageGenerationError("OpenRouter API key not configured", 500)

    client = get_http_client()
    
    # OpenRouter uses the chat completions endpoint for image generation
    # with specific modalities and image_config.
    payload = {
        "model": model,
        "messages": [
            {
                "role": "user",
                "content": prompt
            }
        ],
        "modalities": ["image"],
        "image_config": {
            "width": width,
            "height": height,
            "num_inference_steps": steps,
            "guidance_scale": guidance_scale,
        }
    }
    
    # Optional: Add image_config if supported by the model
    # For Flux.2-klein, it's often better to keep it simple first
    # but we can try to pass width/height if needed.
    
    response = await client.post(
        f"{OPENROUTER_BASE}/chat/completions",
        headers={
            "Authorization": f"Bearer {settings.openrouter_api_key}",
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost:3000",
            "X-Title": "PixelForge",
        },
        json=payload,
    )

    if response.status_code != 200:
        error_detail = response.text
        try:
            error_json = response.json()
            error_detail = error_json.get("error", {}).get("message", error_detail)
        except:
            pass
        raise ImageGenerationError(f"OpenRouter API error ({response.status_code}): {error_detail}", response.status_code)

    data = response.json()
    choices = data.get("choices", [])
    if not choices:
        raise ImageGenerationError("No choices returned from OpenRouter")

    message = choices[0].get("message", {})
    images = message.get("images", [])
    if not images:
        # Fallback check if it's in content (unlikely for image modality)
        raise ImageGenerationError("No images returned from OpenRouter")

    image_data = images[0]
    image_url = ""
    if isinstance(image_data, str):
        image_url = image_data
    elif isinstance(image_data, dict):
        image_url = image_data.get("image_url", {}).get("url", "") or image_data.get("url", "")

    if not image_url:
        raise ImageGenerationError("Could not find image URL in OpenRouter response")

    return {
        "status": "completed",
        "image_url": image_url,
        "model": model,
        "prompt": prompt,
        "width": width,
        "height": height,
    }


# Removed _try_images_endpoint as it's no longer used
