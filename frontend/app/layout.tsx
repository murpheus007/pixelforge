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
    <ClerkProviderWrapper>
      <html lang="en">
        <body className="antialiased min-h-screen text-slate-100 selection:bg-brand-500 selection:text-white">
          <ToastProvider>
            <QueueProvider>
              {children}
            </QueueProvider>
          </ToastProvider>
        </body>
      </html>
    </ClerkProviderWrapper>
  );
}

// Wrapper that conditionally applies ClerkProvider
function ClerkProviderWrapper({ children }: { children: React.ReactNode }) {
  const pk = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  const sk = process.env.CLERK_SECRET_KEY;
  
  if (pk && sk && !pk.includes("placeholder") && !sk.includes("placeholder")) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { ClerkProvider } = require("@clerk/nextjs");
    return <ClerkProvider publishableKey={pk}>{children}</ClerkProvider>;
  }
  
  return <>{children}</>;
}
