"use client";

import { useState, useEffect, useRef } from "react";
import { api } from "@/lib/api";

interface GenerationFormProps {
  userId: string;
  onCreated: (gen: unknown) => void;
}

const ASPECT_RATIOS = [
  { label: "1:1", width: 1024, height: 1024 },
  { label: "16:9", width: 1344, height: 768 },
  { label: "9:16", width: 768, height: 1344 },
  { label: "4:3", width: 1152, height: 896 },
];

export default function GenerationForm({ userId, onCreated }: GenerationFormProps) {
  const [prompt, setPrompt] = useState("");
  const [negativePrompt, setNegativePrompt] = useState("");
  const [aspectRatio, setAspectRatio] = useState(ASPECT_RATIOS[0]);
  const [submitting, setSubmitting] = useState(false);
  const [currentJob, setCurrentJob] = useState<string | null>(null);
  const [result, setResult] = useState<{ image_url: string; status: string } | null>(null);
  const [error, setError] = useState("");
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Poll for job completion
  useEffect(() => {
    if (!currentJob) return;

    pollRef.current = setInterval(async () => {
      try {
        const status = await api.getGenerationStatus(currentJob);
        if (status.status === "completed") {
          setResult(status);
          setCurrentJob(null);
          setSubmitting(false);
          onCreated(status);
          if (pollRef.current) clearInterval(pollRef.current);
        } else if (status.status === "failed") {
          setError(status.error_message || "Generation failed");
          setCurrentJob(null);
          setSubmitting(false);
          if (pollRef.current) clearInterval(pollRef.current);
        }
      } catch {
        // Keep polling
      }
    }, 3000);

    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [currentJob, onCreated]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || submitting) return;

    setSubmitting(true);
    setError("");
    setResult(null);

    try {
      const res = await api.createGeneration({
        prompt: prompt.trim(),
        negative_prompt: negativePrompt.trim(),
        width: aspectRatio.width,
        height: aspectRatio.height,
      });
      setCurrentJob(res.job_id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit");
      setSubmitting(false);
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Prompt */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Prompt
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="A cyberpunk cat wearing neon sunglasses in a rainy Tokyo street..."
            rows={3}
            className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent resize-none"
            maxLength={2000}
          />
          <p className="text-xs text-gray-500 mt-1">{prompt.length}/2000</p>
        </div>

        {/* Negative Prompt */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Negative Prompt{" "}
            <span className="text-gray-500 font-normal">(optional)</span>
          </label>
          <input
            type="text"
            value={negativePrompt}
            onChange={(e) => setNegativePrompt(e.target.value)}
            placeholder="blurry, low quality, distorted..."
            className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
          />
        </div>

        {/* Aspect Ratio */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Aspect Ratio
          </label>
          <div className="flex gap-2">
            {ASPECT_RATIOS.map((ar) => (
              <button
                key={ar.label}
                type="button"
                onClick={() => setAspectRatio(ar)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  aspectRatio.label === ar.label
                    ? "bg-brand-600 text-white"
                    : "bg-gray-800 text-gray-400 hover:bg-gray-700"
                }`}
              >
                {ar.label}
              </button>
            ))}
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={!prompt.trim() || submitting}
          className="w-full bg-brand-600 hover:bg-brand-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white py-3 rounded-xl font-semibold transition-all"
        >
          {submitting ? (
            <span className="flex items-center justify-center gap-2">
              <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
              {currentJob ? "Generating..." : "Submitting..."}
            </span>
          ) : (
            "Generate Image"
          )}
        </button>
      </form>

      {/* Error */}
      {error && (
        <div className="mt-4 bg-red-900/30 border border-red-800 rounded-xl px-4 py-3 text-red-300 text-sm">
          {error}
        </div>
      )}

      {/* Result */}
      {result?.image_url && (
        <div className="mt-8">
          <h3 className="text-lg font-semibold mb-4">Your Image</h3>
          <div className="rounded-xl overflow-hidden border border-gray-800">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={result.image_url}
              alt={prompt}
              className="w-full h-auto"
            />
          </div>
          <a
            href={result.image_url}
            download
            className="mt-4 inline-block bg-gray-800 hover:bg-gray-700 text-white px-6 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            Download Image
          </a>
        </div>
      )}
    </div>
  );
}
