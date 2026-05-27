import httpx
import asyncio
import os

async def test_openrouter():
    api_key = os.environ.get("OPENROUTER_API_KEY", "")
    if not api_key:
        from app.config import settings
        api_key = settings.openrouter_api_key
    if not api_key:
        print("Error: OPENROUTER_API_KEY is not set.")
        return
    url = "https://openrouter.ai/api/v1/chat/completions"
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "PixelForge-Test",
    }
    payload = {
        "model": "black-forest-labs/flux.2-klein-4b",
        "messages": [
            {
                "role": "user",
                "content": "A simple red square"
            }
        ],
        "modalities": ["image"],
    }
    
    async with httpx.AsyncClient(timeout=60.0) as client:
        print(f"Testing {url}...")
        response = await client.post(url, headers=headers, json=payload)
        print(f"Status Code: {response.status_code}")
        try:
            print(f"Response: {response.json()}")
        except:
            print(f"Text: {response.text}")

if __name__ == "__main__":
    asyncio.run(test_openrouter())
