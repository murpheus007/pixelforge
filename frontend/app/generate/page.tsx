"use client";

import { useState, useEffect, useCallback } from "react";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { api } from "@/lib/api";
import GenerationForm from "@/components/GenerationForm";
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

export default function GeneratePage() {
  const { user } = useUser();
  const [generations, setGenerations] = useState<Generation[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRecent = useCallback(async () => {
    try {
      const data = await api.getGallery(1);
      setGenerations(data.items.slice(0, 6));
    } catch {
      // User might not have generations yet
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecent();
  }, [fetchRecent]);

  const handleGenerationCreated = (gen: Generation) => {
    setGenerations((prev) => [gen, ...prev.slice(0, 5)]);
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <div className="mb-10">
        <h1 className="text-3xl font-bold mb-2">Generate Image</h1>
        <p className="text-gray-400">
          Describe the image you want to create
        </p>
      </div>

      <GenerationForm
        userId={user?.id || ""}
        onCreated={handleGenerationCreated}
      />

      {/* Recent Generations */}
      {generations.length > 0 && (
        <div className="mt-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold">Recent Generations</h2>
            <Link
              href="/gallery"
              className="text-brand-400 hover:text-brand-300 text-sm"
            >
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {generations.map((gen) => (
              <ImageCard key={gen.id} generation={gen} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
