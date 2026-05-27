"use client";

import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { api } from "@/lib/api";
import toast from "react-hot-toast";

export interface QueueItem {
  id: string;
  prompt: string;
  status: string;
  created_at: string;
  image_url?: string;
  error_message?: string;
}

interface QueueContextType {
  queue: QueueItem[];
  addJob: (id: string, prompt: string) => void;
  removeJob: (id: string) => void;
}

const QueueContext = createContext<QueueContextType | undefined>(undefined);

export function QueueProvider({ children }: { children: React.ReactNode }) {
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const pollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Load from local storage
  useEffect(() => {
    const saved = localStorage.getItem("pixelforge_queue");
    if (saved) {
      try {
        setQueue(JSON.parse(saved));
      } catch {
        // ignore
      }
    }
  }, []);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem("pixelforge_queue", JSON.stringify(queue));
  }, [queue]);

  const addJob = (id: string, prompt: string) => {
    const newItem: QueueItem = {
      id,
      prompt,
      status: "pending",
      created_at: new Date().toISOString(),
    };
    setQueue((prev) => [newItem, ...prev]);
    toast.success("Image generation requested!", {
      icon: "✨",
      style: {
        background: "#0f172a",
        color: "#f1f5f9",
        border: "1px solid #334155",
      },
    });
  };

  const removeJob = (id: string) => {
    setQueue((prev) => prev.filter((item) => item.id !== id));
  };

  // Poll for outstanding jobs
  useEffect(() => {
    const activeJobs = queue.filter(
      (item) => item.status === "pending" || item.status === "processing"
    );

    if (activeJobs.length === 0) {
      if (pollTimerRef.current) {
        clearInterval(pollTimerRef.current);
        pollTimerRef.current = null;
      }
      return;
    }

    if (!pollTimerRef.current) {
      pollTimerRef.current = setInterval(async () => {
        // Poll status for all active jobs
        for (const job of activeJobs) {
          try {
            // Note: Since x-user-id is required by the API, we can fetch from localStorage 
            // or just use fallback. To be reliable, we fetch the status.
            const userId = localStorage.getItem("pixelforge_userId") || "anonymous";
            const res = await api.getGenerationStatus(job.id, userId);
            
            if (res.status === "completed" || res.status === "failed") {
              setQueue((prev) =>
                prev.map((item) => {
                  if (item.id === job.id) {
                    return {
                      ...item,
                      status: res.status,
                      image_url: res.image_url,
                      error_message: res.error_message,
                    };
                  }
                  return item;
                })
              );

              if (res.status === "completed") {
                toast.success("Your image has been generated!", {
                  icon: "🎨",
                  duration: 6000,
                  style: {
                    background: "#0f172a",
                    color: "#f1f5f9",
                    border: "1px solid #1e293b",
                  },
                });
              } else {
                toast.error(`Generation failed: ${res.error_message || "Unknown error"}`, {
                  style: {
                    background: "#0f172a",
                    color: "#f87171",
                    border: "1px solid #7f1d1d",
                  },
                });
              }
            } else if (res.status !== job.status) {
              // Update status from pending to processing
              setQueue((prev) =>
                prev.map((item) =>
                  item.id === job.id ? { ...item, status: res.status } : item
                )
              );
            }
          } catch (e) {
            // fail silently and retry
          }
        }
      }, 3000);
    }

    return () => {
      if (pollTimerRef.current) {
        clearInterval(pollTimerRef.current);
        pollTimerRef.current = null;
      }
    };
  }, [queue]);

  return (
    <QueueContext.Provider value={{ queue, addJob, removeJob }}>
      {children}
      {/* Dynamic Queue Widget drawer */}
      {queue.length > 0 && (
        <QueueDrawer queue={queue} removeJob={removeJob} />
      )}
    </QueueContext.Provider>
  );
}

export function useQueue() {
  const context = useContext(QueueContext);
  if (!context) throw new Error("useQueue must be used within QueueProvider");
  return context;
}

function QueueDrawer({ queue, removeJob }: { queue: QueueItem[]; removeJob: (id: string) => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const activeCount = queue.filter(
    (item) => item.status === "pending" || item.status === "processing"
  ).length;

  if (queue.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      {/* Toggle button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="glass-panel hover:bg-slate-900/60 shadow-xl px-5 py-3 rounded-full flex items-center gap-3 transition-all hover:scale-105 group"
      >
        <span className="relative flex h-3 w-3">
          {activeCount > 0 && (
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
          )}
          <span className={`relative inline-flex rounded-full h-3 w-3 ${activeCount > 0 ? "bg-brand-500" : "bg-emerald-500"}`}></span>
        </span>
        <span className="text-sm font-semibold text-slate-200">
          {activeCount > 0 ? `Generating ${activeCount} image${activeCount > 1 ? "s" : ""}` : "All tasks completed"}
        </span>
        <span className="text-slate-400 group-hover:text-slate-200 transition-colors">
          {isOpen ? "↓" : "↑"}
        </span>
      </button>

      {/* Drawer content */}
      {isOpen && (
        <div className="glass-panel w-80 max-h-96 overflow-y-auto rounded-2xl p-4 mt-3 shadow-2xl animate-in slide-in-from-bottom-5 duration-300">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-2 mb-3">
            <h4 className="font-bold text-sm text-slate-200">Generation Queue</h4>
            <button
              onClick={() => {
                // Remove all completed
                queue.filter(j => j.status === "completed" || j.status === "failed").forEach(j => removeJob(j.id));
              }}
              className="text-xs text-slate-400 hover:text-slate-200 transition-colors"
            >
              Clear Completed
            </button>
          </div>

          <div className="space-y-3">
            {queue.map((job) => (
              <div
                key={job.id}
                className="bg-slate-900/40 rounded-xl p-3 border border-slate-800/50 flex flex-col gap-2 relative group"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs text-slate-300 font-medium line-clamp-2 pr-4">
                    {job.prompt}
                  </p>
                  <button
                    onClick={() => removeJob(job.id)}
                    className="text-slate-500 hover:text-slate-300 absolute top-2 right-2 text-xs transition-colors"
                  >
                    ×
                  </button>
                </div>

                <div className="flex items-center justify-between text-[10px]">
                  <span
                    className={`px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                      job.status === "completed"
                        ? "bg-emerald-950/50 text-emerald-400 border border-emerald-800/30"
                        : job.status === "failed"
                        ? "bg-rose-950/50 text-rose-400 border border-rose-800/30"
                        : "bg-indigo-950/50 text-indigo-400 border border-indigo-800/30 animate-pulse"
                    }`}
                  >
                    {job.status}
                  </span>
                  
                  {job.status === "completed" && job.image_url && (
                    <a
                      href={job.image_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-brand-400 hover:underline font-semibold"
                    >
                      View Image →
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
