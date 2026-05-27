import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import { QueueProvider } from "@/components/QueueContext";
import { ToastProvider } from "@/components/Toast";
import "./globals.css";

export const metadata: Metadata = {
  title: "PixelForge — Premium AI Image Generation Platform",
  description: "Create stunning high-fidelity AI artwork from simple text instructions.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className="antialiased min-h-screen text-slate-100 selection:bg-brand-500 selection:text-white">
          <ToastProvider>
            <QueueProvider>
              {children}
            </QueueProvider>
          </ToastProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}

