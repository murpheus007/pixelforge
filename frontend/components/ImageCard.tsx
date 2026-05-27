"use client";

import Image from "next/image";
import { useState } from "react";
import { Trash2, Maximize2, Download, Copy, ExternalLink, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";

interface Generation {
  id: string;
  prompt: string;
  status: string;
  image_url: string;
  error_message: string;
  model?: string;
  width?: number;
  height?: number;
}

interface ImageCardProps {
  generation: Generation;
  onDelete?: (id: string) => void;
}

export default function ImageCard({ generation, onDelete }: ImageCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (generation.status === "pending" || generation.status === "processing") {
    return (
      <div className="glass-panel aspect-square flex flex-col items-center justify-center p-4 rounded-2xl relative overflow-hidden group">
        {/* Pulsing visual glow card behind */}
        <div className="absolute inset-0 bg-brand-500/5 animate-pulse" />
        <div className="relative z-10 text-center">
          <RefreshCw className="animate-spin h-6 w-6 text-brand-400 mx-auto mb-2.5" />
          <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Compiling...</span>
        </div>
      </div>
    );
  }

  if (generation.status === "failed") {
    return (
      <div className="bg-rose-950/20 border border-rose-900/40 rounded-2xl aspect-square flex items-center justify-center p-5 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-rose-500/30" />
        <div className="text-center">
          <span className="text-xl mb-1.5 block">⚠️</span>
          <p className="text-[10px] font-bold text-rose-400 tracking-wide uppercase mb-1">Failed</p>
          <p className="text-[10px] text-rose-500 line-clamp-3 leading-relaxed font-light">
            {generation.error_message || "Generation failed"}
          </p>
        </div>
      </div>
    );
  }

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(generation.prompt);
    toast.success("Prompt copied to clipboard!", {
      style: {
        background: "#0f172a",
        color: "#f1f5f9",
        border: "1px solid #1e293b",
      },
    });
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!onDelete || deleting) return;
    
    if (confirm("Are you sure you want to delete this generation? This action is permanent.")) {
      setDeleting(true);
      try {
        await onDelete(generation.id);
        toast.success("Generation deleted.", {
          style: {
            background: "#0f172a",
            color: "#f1f5f9",
            border: "1px solid #1e293b",
          },
        });
      } catch (err) {
        toast.error("Failed to delete generation.");
      } finally {
        setDeleting(false);
        setIsOpen(false);
      }
    }
  };

  return (
    <>
      <div
        onClick={() => setIsOpen(true)}
        className="group relative glass-card rounded-2xl overflow-hidden cursor-pointer aspect-square flex items-center justify-center bg-slate-950 shadow-md transition-all duration-300 hover:scale-[1.02]"
      >
        {generation.image_url ? (
          <Image
            src={generation.image_url}
            alt={generation.prompt}
            width={512}
            height={512}
            className="w-full h-full object-cover relative z-10 transition-transform duration-500 group-hover:scale-105"
            unoptimized
          />
        ) : (
          <div className="aspect-square flex items-center justify-center text-slate-600 text-xs font-semibold relative z-10">
            No Image Output
          </div>
        )}

        {/* Dynamic Hover Action Overlay */}
        <div className="absolute inset-0 bg-slate-950/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-4 z-20">
          <div className="flex justify-end gap-1.5">
            {onDelete && (
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="p-2 rounded-xl bg-slate-900/80 hover:bg-rose-950/80 text-slate-400 hover:text-rose-400 border border-slate-800/80 transition-all"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
            <button className="p-2 rounded-xl bg-slate-900/80 text-slate-300 border border-slate-800/80 hover:bg-brand-900/60 transition-all">
              <Maximize2 className="w-3.5 h-3.5 text-brand-400" />
            </button>
          </div>

          <p className="text-[11px] text-slate-200 line-clamp-3 leading-relaxed font-light">
            {generation.prompt}
          </p>
        </div>
      </div>

      {/* High-Fidelity Lightbox Modal */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setIsOpen(false)}
        >
          <div 
            className="glass-panel w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row relative animate-in zoom-in-95 duration-200 border border-slate-800/60"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Image Section */}
            <div className="md:w-1/2 bg-black flex items-center justify-center aspect-square relative max-h-[500px] md:max-h-none">
              {generation.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={generation.image_url}
                  alt={generation.prompt}
                  className="w-full h-full object-contain"
                />
              ) : (
                <span className="text-slate-600 text-sm">No Image</span>
              )}
            </div>

            {/* Modal Metadata Section */}
            <div className="md:w-1/2 p-6 md:p-8 flex flex-col justify-between bg-slate-950/80 border-t md:border-t-0 md:border-l border-slate-800/50">
              <div className="space-y-6">
                <div>
                  <span className="text-[10px] font-bold tracking-widest uppercase text-brand-400">Payload Prompt</span>
                  <p className="text-sm text-slate-200 mt-1.5 leading-relaxed font-light pr-6">
                    {generation.prompt}
                  </p>
                </div>

                {/* Grid stats */}
                <div className="grid grid-cols-2 gap-4 border-y border-slate-800/60 py-4">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-500">Core Model</span>
                    <p className="text-xs text-slate-300 font-semibold mt-1 truncate">
                      {generation.model || "flux.2-klein-4b"}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-500">Resolution</span>
                    <p className="text-xs text-slate-300 font-semibold mt-1">
                      {generation.width && generation.height ? `${generation.width} × ${generation.height}` : "1024 × 1024"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action controls buttons */}
              <div className="mt-8 flex flex-wrap gap-2 pt-4 border-t border-slate-800/40">
                <button
                  onClick={handleCopyPrompt}
                  className="flex items-center gap-2 bg-slate-900 hover:bg-slate-850 text-slate-200 text-xs font-bold px-4 py-2.5 rounded-xl border border-slate-800 transition-all flex-1 justify-center"
                >
                  <Copy className="w-3.5 h-3.5 text-brand-400" /> Copy Prompt
                </button>

                {generation.image_url && (
                  <a
                    href={generation.image_url}
                    download={`pixelforge-${generation.id}.png`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all flex-1 justify-center border border-brand-500/30"
                  >
                    <Download className="w-3.5 h-3.5" /> Download
                  </a>
                )}

                {onDelete && (
                  <button
                    onClick={handleDelete}
                    disabled={deleting}
                    className="flex items-center gap-2 bg-rose-950/20 hover:bg-rose-900/30 text-rose-400 text-xs font-bold px-4 py-2.5 rounded-xl border border-rose-900/30 transition-all justify-center"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Close button */}
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 transition-all z-30"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </>
  );
}
