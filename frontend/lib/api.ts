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
  options: RequestInit = {},
  userId?: string
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (userId) {
    headers["x-user-id"] = userId;
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail || `Request failed: ${res.status}`);
  }

  return res.json();
}

export const api = {
  createGeneration(data: GenerateRequest, userId?: string): Promise<GenerateResponse> {
    return request<GenerateResponse>(
      "/api/generate",
      {
        method: "POST",
        body: JSON.stringify(data),
      },
      userId
    );
  },

  getGenerationStatus(id: string, userId?: string): Promise<GenerationStatus> {
    return request<GenerationStatus>(`/api/generate/${id}`, {}, userId);
  },

  getGallery(page: number = 1, userId?: string): Promise<GalleryResponse> {
    return request<GalleryResponse>(`/api/gallery?page=${page}`, {}, userId);
  },

  deleteGeneration(id: string, userId?: string): Promise<{ message: string }> {
    return request<{ message: string }>(
      `/api/gallery/${id}`,
      {
        method: "DELETE",
      },
      userId
    );
  },
};
