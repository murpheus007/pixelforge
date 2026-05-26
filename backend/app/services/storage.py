"""MinIO (S3-compatible) image storage service."""

import uuid
import io
import httpx
import boto3
from botocore.config import Config
from app.config import settings


def get_s3_client():
    """Create and return an S3 client configured for MinIO."""
    return boto3.client(
        "s3",
        endpoint_url=f"{'https' if settings.minio_secure else 'http'}://{settings.minio_endpoint}",
        aws_access_key_id=settings.minio_access_key,
        aws_secret_access_key=settings.minio_secret_key,
        config=Config(signature_version="s3v4"),
    )


async def download_and_store_image(image_url: str, generation_id: str) -> tuple[str, str]:
    """
    Download image from URL and store in MinIO.
    Returns (public_url, object_key).
    """
    async with httpx.AsyncClient(timeout=120.0) as client:
        response = await client.get(image_url)
        response.raise_for_status()
        image_data = response.content

    # Generate unique key
    ext = _get_extension(image_url, response.headers.get("content-type", ""))
    object_key = f"generations/{generation_id}{ext}"

    # Upload to MinIO
    s3 = get_s3_client()
    s3.put_object(
        Bucket=settings.minio_bucket,
        Key=object_key,
        Body=io.BytesIO(image_data),
        ContentType=response.headers.get("content-type", "image/png"),
    )

    # Build public URL
    public_url = (
        f"{'https' if settings.minio_secure else 'http'}://"
        f"{settings.minio_endpoint}/{settings.minio_bucket}/{object_key}"
    )

    return public_url, object_key


def _get_extension(url: str, content_type: str) -> str:
    """Determine file extension from URL or content type."""
    url_lower = url.lower()
    if ".png" in url_lower:
        return ".png"
    if ".jpg" in url_lower or ".jpeg" in url_lower:
        return ".jpg"
    if ".webp" in url_lower:
        return ".webp"

    ct_map = {
        "image/png": ".png",
        "image/jpeg": ".jpg",
        "image/webp": ".webp",
    }
    return ct_map.get(content_type, ".png")


def get_presigned_url(object_key: str, expires_in: int = 3600) -> str:
    """Generate a presigned URL for direct image access."""
    s3 = get_s3_client()
    return s3.generate_presigned_url(
        "get_object",
        Params={"Bucket": settings.minio_bucket, "Key": object_key},
        ExpiresIn=expires_in,
    )


def delete_image(object_key: str) -> bool:
    """Delete an image from MinIO storage."""
    if not object_key:
        return False
    s3 = get_s3_client()
    s3.delete_object(Bucket=settings.minio_bucket, Key=object_key)
    return True
