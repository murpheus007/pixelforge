"use client";

import { useState, useEffect, useCallback } from "react";
import { useUser } from "@clerk/nextjs";
import { api } from "@/lib/api";
import ImageCard from "@/components/ImageCard";

interface Generation {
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
}

export default function GalleryPage() {
  const { user } = useUser();
  const [generations, setGenerations] = useState<Generation[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const fetchPage = useCallback(
    async (p: number) => {
      setLoading(true);
      try {
        const data = await api.getGallery(p);
        setGenerations(data.items);
        setHasMore(data.hasMore);
      } catch {
        setGenerations([]);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchPage(page);
  }, [page, fetchPage]);

  const handleDelete = async (id: string) => {
    await api.deleteGeneration(id);
    fetchPage(page);
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="mb-10">
        <h1 className="text-3xl font-bold mb-2">Your Gallery</h1>
        <p className="text-gray-400">
          All your generated images in one place
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-400" />
        </div>
      ) : generations.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <p className="text-lg mb-2">No generations yet</p>
          <p className="text-sm">Go to Generate to create your first image</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {generations.map((gen) => (
              <ImageCard
                key={gen.id}
                generation={gen}
                onDelete={handleDelete}
              />
            ))}
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-center gap-4 mt-10">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-4 py-2 rounded-lg bg-gray-800 text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-700 transition-colors"
            >
              ← Previous
            </button>
            <span className="text-gray-400 text-sm">Page {page}</span>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={!hasMore}
              className="px-4 py-2 rounded-lg bg-gray-800 text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-700 transition-colors"
            >
              Next →
            </button>
          </div>
        </>
      )}
    </div>
  );
}
