# PixelForge — AI Image Generation Platform

A fullstack AI image generation web app built with Next.js, FastAPI, and OpenRouter.

## Quick Start

### 1. Configure Environment

```bash
cp .env.example .env
# Edit .env and add your OpenRouter API key
```

### 2. Launch Everything

```bash
docker compose up --build
```

This starts:
- **Frontend**: http://localhost:3001
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs
- **MinIO Console**: http://localhost:9001
- **PostgreSQL**: localhost:5433
- **Redis**: localhost:6380

### 3. First Request

Sign in via Clerk, go to `/generate`, type a prompt, and submit. The image will appear in ~10-30 seconds.

## Architecture

```
Frontend (Next.js) → FastAPI Backend → Redis Queue → Celery Worker
                                                       ↓
                                              OpenRouter API (FLUX.2)
                                                       ↓
                                              MinIO Storage → Back to DB
```

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14, TypeScript, Tailwind CSS |
| Auth | Clerk |
| Backend API | FastAPI (Python) |
| Task Queue | Celery + Redis |
| AI Model | FLUX.2 Klein 4B via OpenRouter |
| Database | PostgreSQL |
| Image Storage | MinIO (S3-compatible) |
| Container | Docker Compose |

## Environment Variables

| Variable | Description |
|---|---|
| `OPENROUTER_API_KEY` | **Required** — Get from [openrouter.ai](https://openrouter.ai/keys) |
| `CLERK_PUBLISHABLE_KEY` | Frontend auth key from Clerk dashboard |
| `CLERK_SECRET_KEY` | Backend auth key from Clerk dashboard |

## Project Structure

```
pixelforge/
├── docker-compose.yml          # All services
├── .env.example                # Template for secrets
├── backend/
│   ├── app/
│   │   ├── main.py            # FastAPI entry point
│   │   ├── config.py          # Settings from env vars
│   │   ├── database.py        # Async SQLAlchemy setup
│   │   ├── models.py          # User + Generation tables
│   │   ├── schemas.py         # Pydantic request/response models
│   │   ├── routers/
│   │   │   ├── generate.py    # POST /api/generate, GET /api/generate/:id
│   │   │   └── gallery.py     # GET /api/gallery, DELETE /api/gallery/:id
│   │   ├── services/
│   │   │   ├── image_generator.py  # OpenRouter API integration
│   │   │   └── storage.py          # MinIO image storage/retrieval
│   │   └── tasks.py           # Celery task definitions
│   └── celery_worker.py       # Celery app config
└── frontend/
    ├── app/
    │   ├── page.tsx           # Landing page
    │   ├── generate/page.tsx  # Image generation UI
    │   ├── gallery/page.tsx   # User's image gallery
    │   └── globals.css        # Tailwind styles
    ├── components/
    │   ├── GenerationForm.tsx # Prompt form with polling
    │   └── ImageCard.tsx      # Image display card
    └── lib/api.ts             # Frontend API client
```

## API Endpoints

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/generate` | Submit a generation job |
| `GET` | `/api/generate/:id` | Check job status + image URL |
| `GET` | `/api/gallery?page=1` | List user's generations |
| `DELETE` | `/api/gallery/:id` | Delete a generation |
| `GET` | `/docs` | Interactive API documentation (Swagger) |

## Cost Estimate

| Item | Cost |
|---|---|
| OpenRouter FLUX.2 Klein | $0.014 per image |
| Clerk | Free tier |
| All infrastructure | Free (local Docker) |
| **Total for 100 test images** | **~$1.40** |
