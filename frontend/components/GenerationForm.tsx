"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useQueue } from "@/components/QueueContext";
import { Sparkles, Sliders, Layers, Monitor, RotateCcw } from "lucide-react";

interface GenerationFormProps {
  userId: string;
  onCreated: () => void;
}

const ASPECT_RATIOS = [
  { label: "1:1 Square", width: 1024, height: 1024, icon: "⏹️" },
  { label: "16:9 Cinema", width: 1344, height: 768, icon: "🌅" },
  { label: "9:16 Portrait", width: 768, height: 1344, icon: "📱" },
  { label: "4:3 Classic", width: 1152, height: 896, icon: "📺" },
];

const MODELS = [
  { id: "black-forest-labs/flux.2-klein-4b", name: "Flux.2 Klein (Fast, Default)", desc: "Optimized speed & sharp detail" },
  { id: "black-forest-labs/flux-1-schnell", name: "Flux.1 Schnell (Ultra-Fast)", desc: "Rapid generation in high clarity" },
  { id: "stabilityai/stable-diffusion-xl", name: "SDXL 1.0 (Artistic)", desc: "Stunning aesthetic styles and illustrations" },
];

const PROMPT_CHIPS = [
  "A cyberpunk cat wearing neon sunglasses in Tokyo street",
  "Ethereal fairytale castle floating on cloud, watercolor style",
  "8k photograph of a futuristic sports car driving through neon canyon",
  "Retro anime portrait of a scientist in a space laboratory, vintage style",
];

export default function GenerationForm({ userId, onCreated }: GenerationFormProps) {
  const { addJob } = useQueue();
  const [prompt, setPrompt] = useState("");
  const [negativePrompt, setNegativePrompt] = useState("");
  const [selectedModel, setSelectedModel] = useState(MODELS[0].id);
  const [aspectRatio, setAspectRatio] = useState(ASPECT_RATIOS[0]);
  const [steps, setSteps] = useState(28);
  const [guidanceScale, setGuidanceScale] = useState(3.5);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || submitting) return;

    setSubmitting(true);
    setError("");

    try {
      const res = await api.createGeneration({
        prompt: prompt.trim(),
        negative_prompt: negativePrompt.trim(),
        model: selectedModel,
        width: aspectRatio.width,
        height: aspectRatio.height,
        steps: steps,
        guidance_scale: guidanceScale,
      }, userId);

      // Register with the global persistent background queue
      addJob(res.job_id, prompt.trim());
      setPrompt("");
      setNegativePrompt("");
      onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit payload");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="text-slate-200">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Model dropdown */}
        <div>
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-300 mb-2">
            <Layers className="w-4 h-4 text-brand-400" />
            AI Image Generator Model
          </label>
          <div className="relative">
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="w-full glass-input appearance-none pr-10 text-sm font-medium cursor-pointer"
            >
              {MODELS.map((model) => (
                <option key={model.id} value={model.id} className="bg-slate-900 text-slate-100 py-2">
                  {model.name}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-400">
              ▼
            </div>
          </div>
        </div>

        {/* Prompt Input */}
        <div>
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-300 mb-2">
            <Sparkles className="w-4 h-4 text-brand-400" />
            Prompt Description
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="A cyberpunk cat wearing neon sunglasses in a rainy Tokyo street..."
            rows={3}
            className="w-full glass-input resize-none text-sm placeholder-slate-600 focus:ring-brand-500/80"
            maxLength={2000}
          />
          <div className="flex items-center justify-between mt-1 text-[10px] text-slate-500">
            <span>{prompt.length}/2000 characters</span>
            <button
              type="button"
              onClick={() => setPrompt("")}
              className="hover:text-slate-300 transition-colors flex items-center gap-1"
            >
              <RotateCcw className="w-2.5 h-2.5" /> Clear
            </button>
          </div>

          {/* Prompt chips suggestions */}
          <div className="mt-2 flex flex-wrap gap-1.5">
            {PROMPT_CHIPS.map((chip, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setPrompt(chip)}
                className="text-[10px] bg-slate-900/60 hover:bg-slate-900/90 text-slate-400 hover:text-slate-200 px-2 py-1 rounded-lg border border-slate-800/80 transition-all truncate max-w-[200px]"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        {/* Negative Prompt */}
        <div>
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-300 mb-2">
            <Monitor className="w-4 h-4 text-slate-500" />
            Negative Prompt <span className="text-slate-500 font-normal text-xs">(optional)</span>
          </label>
          <input
            type="text"
            value={negativePrompt}
            onChange={(e) => setNegativePrompt(e.target.value)}
            placeholder="blurry, low quality, distorted, extra limbs..."
            className="w-full glass-input text-sm placeholder-slate-600"
          />
        </div>

        {/* Aspect Ratio Selector */}
        <div>
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-300 mb-2">
            <Sliders className="w-4 h-4 text-brand-400" />
            Aspect Ratio Selection
          </label>
          <div className="grid grid-cols-2 gap-2">
            {ASPECT_RATIOS.map((ar) => (
              <button
                key={ar.label}
                type="button"
                onClick={() => setAspectRatio(ar)}
                className={`p-3 rounded-xl text-left border transition-all flex items-center justify-between ${
                  aspectRatio.label === ar.label
                    ? "bg-brand-600/20 text-brand-300 border-brand-500/80 shadow-md shadow-brand-500/5"
                    : "bg-slate-900/30 hover:bg-slate-900/60 text-slate-400 border-slate-800/60"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-sm">{ar.icon}</span>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold">{ar.label}</span>
                    <span className="text-[10px] text-slate-500">{ar.width} × {ar.height}</span>
                  </div>
                </div>
                <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${aspectRatio.label === ar.label ? "border-brand-400" : "border-slate-700"}`}>
                  {aspectRatio.label === ar.label && (
                    <div className="w-2 h-2 rounded-full bg-brand-400" />
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Advanced Slider controls block */}
        <div className="bg-slate-900/20 rounded-2xl p-4 border border-slate-800/40 space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            ⚙️ Generation Tuning
          </h4>
          
          {/* Steps */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-slate-400 font-semibold">Inference Steps</span>
              <span className="text-brand-400 font-bold bg-brand-500/10 px-2 py-0.5 rounded-md">{steps}</span>
            </div>
            <input
              type="range"
              min="1"
              max="50"
              value={steps}
              onChange={(e) => setSteps(Number(e.target.value))}
              className="w-full accent-brand-500 bg-slate-800 h-1 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[8px] text-slate-600 mt-1">
              <span>1 step (Fastest)</span>
              <span>50 steps (Refined)</span>
            </div>
          </div>

          {/* Guidance Scale */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-slate-400 font-semibold">Guidance Scale</span>
              <span className="text-brand-400 font-bold bg-brand-500/10 px-2 py-0.5 rounded-md">{guidanceScale}</span>
            </div>
            <input
              type="range"
              min="1.0"
              max="20.0"
              step="0.5"
              value={guidanceScale}
              onChange={(e) => setGuidanceScale(Number(e.target.value))}
              className="w-full accent-brand-500 bg-slate-800 h-1 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[8px] text-slate-600 mt-1">
              <span>1.0 (Loose)</span>
              <span>20.0 (Strict)</span>
            </div>
          </div>
        </div>

        {/* Submit payload button */}
        <button
          type="submit"
          disabled={!prompt.trim() || submitting}
          className="w-full bg-brand-600 hover:bg-brand-500 shadow-xl hover:shadow-brand-500/20 disabled:bg-slate-800 disabled:cursor-not-allowed disabled:shadow-none text-white py-3.5 rounded-xl font-bold transition-all hover:scale-[1.01] flex items-center justify-center gap-2 border border-brand-500/30"
        >
          {submitting ? (
            <span className="flex items-center justify-center gap-2">
              <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
              Submitting Task...
            </span>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-slate-100" />
              Generate Image Masterpiece
            </>
          )}
        </button>
      </form>

      {/* Error */}
      {error && (
        <div className="mt-4 bg-red-950/40 border border-red-800/40 rounded-2xl px-4 py-3 text-red-400 text-xs font-semibold">
          ⚠️ {error}
        </div>
      )}
    </div>
  );
}
