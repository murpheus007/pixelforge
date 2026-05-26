/**
 * PixelForge API client.
 * Communicates with the FastAPI backend.
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface GenerateRequest {
  prompt: string;
  negative_prompt?: string;
  model?: string;
  width?: number;
  height?: number;
  steps?: number;
  guidance_scale?: number;
}

interface GenerateResponse {
  message: string;
  job_id: string;
  status: string;
}

interface GenerationStatus {
  id: string;
  status: string;
  image_url: string;
  error_message: string;
  created_at: string;
  completed_at: string | null;
}

interface GalleryResponse {
  items: Array<{
    id: string;
    prompt: string;
    model: string;
    width: number;
    height: number;
    status: string;
    image_url: string;
    created_at: string;
    completed_at: string | null;
    error_message: string;
  }>;
  total: number;
  page: number;
  page_size: number;
  has_more: boolean;
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail || `Request failed: ${res.status}`);
  }

  return res.json();
}

export const api = {
  createGeneration(data: GenerateRequest): Promise<GenerateResponse> {
    return request<GenerateResponse>("/api/generate", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  getGenerationStatus(id: string): Promise<GenerationStatus> {
    return request<GenerationStatus>(`/api/generate/${id}`);
  },

  getGallery(page: number = 1): Promise<GalleryResponse> {
    return request<GalleryResponse>(`/api/gallery?page=${page}`);
  },

  deleteGeneration(id: string): Promise<{ message: string }> {
    return request<{ message: string }>(`/api/gallery/${id}`, {
      method: "DELETE",
    });
  },
};
