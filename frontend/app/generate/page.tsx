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

  // Expose user ID to local storage so queue background worker has access
  useEffect(() => {
    if (user?.id) {
      localStorage.setItem("pixelforge_userId", user.id);
    }
  }, [user]);

  const fetchRecent = useCallback(async () => {
    if (!user?.id) return;
    try {
      const data = await api.getGallery(1, user.id);
      setGenerations(data.items.slice(0, 6));
    } catch {
      // User might not have generations yet
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchRecent();
  }, [fetchRecent]);

  const handleGenerationCreated = () => {
    // Rely on Context Queue, but trigger a soft-refresh on history list
    setTimeout(() => {
      fetchRecent();
    }, 1000);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation bar */}
      <nav className="glass-panel sticky top-0 z-40 px-6 py-4 flex items-center justify-between border-b border-slate-800/40">
        <Link href="/" className="text-2xl font-black tracking-tight text-slate-100 flex items-center gap-2 group">
          <span className="bg-gradient-to-r from-brand-400 to-indigo-400 w-8 h-8 rounded-xl flex items-center justify-center font-bold text-slate-950 shadow-lg group-hover:scale-105 transition-all">P</span>
          <span className="font-extrabold bg-gradient-to-r from-slate-100 to-slate-300 bg-clip-text text-transparent">PixelForge</span>
        </Link>
        <div className="flex items-center gap-6">
          <Link
            href="/generate"
            className="text-sm font-semibold text-brand-400 hover:text-brand-300 transition-colors"
          >
            Generate
          </Link>
          <Link
            href="/gallery"
            className="text-sm font-semibold text-slate-300 hover:text-white transition-colors"
          >
            Gallery
          </Link>
        </div>
      </nav>

      {/* Main Workspace split */}
      <div className="max-w-7xl w-full mx-auto px-6 py-10 flex-1 grid lg:grid-cols-12 gap-8 items-start">
        {/* Left config form panel */}
        <div className="lg:col-span-5 glass-panel rounded-3xl p-6 border border-slate-800/60 shadow-xl">
          <div className="mb-6">
            <h1 className="text-2xl font-extrabold text-slate-100">Generation Workspace</h1>
            <p className="text-xs text-slate-400 mt-1">Configure parameters and compile graphics</p>
          </div>

          <GenerationForm
            userId={user?.id || ""}
            onCreated={handleGenerationCreated}
          />
        </div>

        {/* Right canvas/history feed panel */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="glass-panel rounded-3xl p-6 border border-slate-800/60 shadow-xl flex-1 min-h-[400px] flex flex-col justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-200 mb-2">Live Graphics Sandbox</h2>
              <p className="text-xs text-slate-400">Interact with compiled graphics dynamically in a premium environment.</p>
            </div>

            {/* Showcase latest generated items or standard beautiful ambient spot */}
            {generations.length > 0 && generations[0].image_url ? (
              <div className="my-6 relative rounded-2xl overflow-hidden border border-slate-800 aspect-video flex items-center justify-center bg-slate-950 group">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={generations[0].image_url}
                  alt={generations[0].prompt}
                  className="max-h-[350px] w-auto h-full object-contain relative z-10 transition-transform duration-500 group-hover:scale-102"
                />
                <div 
                  className="absolute inset-0 opacity-20 blur-3xl scale-110" 
                  style={{ 
                    backgroundImage: `url(${generations[0].image_url})`, 
                    backgroundPosition: "center", 
                    backgroundSize: "cover" 
                  }} 
                />
              </div>
            ) : (
              <div className="my-6 border-2 border-dashed border-slate-800/60 rounded-2xl p-10 flex flex-col items-center justify-center text-center bg-slate-950/20 aspect-video">
                <span className="text-4xl mb-3">🎨</span>
                <h3 className="font-semibold text-slate-400 text-sm">Graphics Sandbox Empty</h3>
                <p className="text-xs text-slate-600 mt-1 max-w-xs">Submit a generation payload on the left control panel to view artwork outputs here.</p>
              </div>
            )}

            <div className="flex items-center justify-between border-t border-slate-800/60 pt-4 text-xs text-slate-500">
              <span>Sandbox State: Active</span>
              {generations.length > 0 && (
                <span className="truncate max-w-[250px]">Latest prompt: {generations[0].prompt}</span>
              )}
            </div>
          </div>

          {/* Recent generations list */}
          {generations.length > 0 && (
            <div className="glass-panel rounded-3xl p-6 border border-slate-800/60 shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">Recent Masterpieces</h2>
                <Link
                  href="/gallery"
                  className="text-brand-400 hover:text-brand-300 text-xs font-semibold"
                >
                  Browse gallery →
                </Link>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {generations.map((gen) => (
                  <ImageCard key={gen.id} generation={gen} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
