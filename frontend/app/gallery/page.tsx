"use client";

import { useState, useEffect, useCallback } from "react";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { api } from "@/lib/api";
import ImageCard from "@/components/ImageCard";
import { Search, Image as ImageIcon, Sparkles, ChevronLeft, ChevronRight } from "lucide-react";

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
  const [searchQuery, setSearchQuery] = useState("");

  const fetchPage = useCallback(
    async (p: number) => {
      if (!user?.id) return;
      setLoading(true);
      try {
        const data = await api.getGallery(p, user.id);
        setGenerations(data.items);
        setHasMore(data.has_more);
      } catch {
        setGenerations([]);
      } finally {
        setLoading(false);
      }
    },
    [user?.id]
  );

  useEffect(() => {
    fetchPage(page);
  }, [page, fetchPage]);

  const handleDelete = async (id: string) => {
    if (!user?.id) return;
    await api.deleteGeneration(id, user.id);
    fetchPage(page);
  };

  // Local search filtering
  const filteredGenerations = generations.filter((gen) =>
    gen.prompt.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation */}
      <nav className="glass-panel sticky top-0 z-40 px-6 py-4 flex items-center justify-between border-b border-slate-800/40">
        <Link href="/" className="text-2xl font-black tracking-tight text-slate-100 flex items-center gap-2 group">
          <span className="bg-gradient-to-r from-brand-400 to-indigo-400 w-8 h-8 rounded-xl flex items-center justify-center font-bold text-slate-950 shadow-lg group-hover:scale-105 transition-all">P</span>
          <span className="font-extrabold bg-gradient-to-r from-slate-100 to-slate-300 bg-clip-text text-transparent">PixelForge</span>
        </Link>
        <div className="flex items-center gap-6">
          <Link
            href="/generate"
            className="text-sm font-semibold text-slate-300 hover:text-white transition-colors"
          >
            Generate
          </Link>
          <Link
            href="/gallery"
            className="text-sm font-semibold text-brand-400 hover:text-brand-300 transition-colors"
          >
            Gallery
          </Link>
        </div>
      </nav>

      {/* Main content grid */}
      <div className="max-w-6xl w-full mx-auto px-6 py-10 flex-1">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-100">Your Masterpieces</h1>
            <p className="text-sm text-slate-400 mt-1">A curated archive of your compiled AI graphics.</p>
          </div>

          {/* Search bar */}
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search prompt keywords..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full glass-input pl-10 pr-4 py-2.5 text-sm"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-40">
            <div className="relative flex items-center justify-center">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-400" />
              <div className="absolute animate-pulse text-xs text-brand-300/60 font-black">P</div>
            </div>
          </div>
        ) : filteredGenerations.length === 0 ? (
          <div className="glass-panel rounded-3xl p-16 text-center border border-slate-800/60 max-w-xl mx-auto mt-10">
            <span className="text-5xl mb-4 block">🔮</span>
            <h3 className="text-lg font-bold text-slate-300">No Generations Discovered</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              {searchQuery ? "No matches found for your search term. Try another keyword!" : "You haven't generated any masterpieces yet. Embark on your first generation task now."}
            </p>
            {!searchQuery && (
              <Link
                href="/generate"
                className="mt-6 inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold px-6 py-3 rounded-xl transition-all"
              >
                <Sparkles className="w-3.5 h-3.5" /> Start Generating
              </Link>
            )}
          </div>
        ) : (
          <>
            {/* Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
              {filteredGenerations.map((gen) => (
                <ImageCard
                  key={gen.id}
                  generation={gen}
                  onDelete={handleDelete}
                />
              ))}
            </div>

            {/* Pagination controls */}
            <div className="flex items-center justify-center gap-3 mt-12">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-800 hover:border-slate-700 transition-all"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div className="glass-panel px-4 py-2 rounded-xl border border-slate-800/80 text-xs font-bold text-slate-400">
                Page {page}
              </div>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={!hasMore}
                className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-800 hover:border-slate-700 transition-all"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
