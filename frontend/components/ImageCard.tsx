"use client";

import Image from "next/image";
import { useState } from "react";

interface Generation {
  id: string;
  prompt: string;
  status: string;
  image_url: string;
  error_message: string;
}

interface ImageCardProps {
  generation: Generation;
  onDelete?: (id: string) => void;
}

export default function ImageCard({ generation, onDelete }: ImageCardProps) {
  const [showPrompt, setShowPrompt] = useState(false);

  if (generation.status === "pending" || generation.status === "processing") {
    return (
      <div className="bg-gray-900 border border-gray-800 rounded-xl aspect-square flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-400 mx-auto mb-2" />
          <p className="text-xs text-gray-500">Generating...</p>
        </div>
      </div>
    );
  }

  if (generation.status === "failed") {
    return (
      <div className="bg-red-900/20 border border-red-800/50 rounded-xl aspect-square flex items-center justify-center p-4">
        <p className="text-xs text-red-400 text-center">
          {generation.error_message || "Generation failed"}
        </p>
      </div>
    );
  }

  return (
    <div
      className="group relative bg-gray-900 border border-gray-800 rounded-xl overflow-hidden cursor-pointer"
      onMouseEnter={() => setShowPrompt(true)}
      onMouseLeave={() => setShowPrompt(false)}
    >
      {generation.image_url ? (
        <Image
          src={generation.image_url}
          alt={generation.prompt}
          width={512}
          height={512}
          className="w-full h-auto aspect-square object-cover"
          unoptimized
        />
      ) : (
        <div className="aspect-square flex items-center justify-center text-gray-600">
          No image
        </div>
      )}

      {/* Overlay with prompt */}
      {showPrompt && (
        <div className="absolute inset-0 bg-black/70 flex flex-col justify-end p-3 transition-opacity">
          <p className="text-xs text-gray-200 line-clamp-3">
            {generation.prompt}
          </p>
          {onDelete && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(generation.id);
              }}
              className="mt-2 text-xs text-red-400 hover:text-red-300"
            >
              Delete
            </button>
          )}
        </div>
      )}
    </div>
  );
}
