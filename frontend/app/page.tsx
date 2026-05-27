import Link from "next/link";
import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Visual background ambient spotlights */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] aspect-square rounded-full bg-brand-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] aspect-square rounded-full bg-violet-500/10 blur-[120px] pointer-events-none" />

      {/* Navbar */}
      <nav className="glass-panel sticky top-0 z-40 px-6 py-4 flex items-center justify-between border-b border-slate-800/40">
        <Link href="/" className="text-2xl font-black tracking-tight text-slate-100 flex items-center gap-2 group">
          <span className="bg-gradient-to-r from-brand-400 to-indigo-400 w-8 h-8 rounded-xl flex items-center justify-center font-bold text-slate-950 shadow-lg group-hover:scale-105 transition-all">P</span>
          <span className="font-extrabold bg-gradient-to-r from-slate-100 to-slate-300 bg-clip-text text-transparent">PixelForge</span>
        </Link>
        <div className="flex items-center gap-6">
          <SignedIn>
            <Link
              href="/generate"
              className="text-sm font-semibold text-slate-300 hover:text-white hover:underline underline-offset-4 transition-all"
            >
              Generate
            </Link>
            <Link
              href="/gallery"
              className="text-sm font-semibold text-slate-300 hover:text-white hover:underline underline-offset-4 transition-all"
            >
              Gallery
            </Link>
            <div className="border-l border-slate-800 h-5 pl-2">
              <UserButton appearance={{ elements: { avatarBox: "h-9 w-9 border border-slate-700/80 shadow-md" } }} />
            </div>
          </SignedIn>
          <SignedOut>
            <SignInButton mode="modal">
              <button className="bg-brand-600 hover:bg-brand-500 shadow-lg hover:shadow-brand-500/20 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all hover:scale-105 active:scale-95">
                Sign In
              </button>
            </SignInButton>
          </SignedOut>
        </div>
      </nav>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-16 relative z-10">
        <div className="max-w-4xl text-center">
          <span className="px-4 py-1.5 rounded-full text-xs font-semibold bg-brand-500/10 text-brand-400 border border-brand-500/20 mb-6 inline-block animate-pulse">
            Introducing Next-Gen Image Engine
          </span>
          <h1 className="text-5xl md:text-8xl font-black mb-6 tracking-tight leading-none bg-gradient-to-r from-slate-100 via-indigo-200 to-brand-300 bg-clip-text text-transparent">
            Unleash Your <span className="bg-gradient-to-r from-brand-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">Imagination</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-400 mb-10 leading-relaxed max-w-2xl mx-auto font-light">
            Generate breathtaking, ultra-realistic digital artwork instantly. Just describe your vision, configure your aspect ratio, and let AI carve the details.
          </p>
          
          <div className="flex items-center justify-center gap-4">
            <SignedIn>
              <Link
                href="/generate"
                className="bg-brand-600 hover:bg-brand-500 shadow-xl hover:shadow-brand-500/20 text-white px-10 py-4 rounded-2xl text-lg font-bold transition-all hover:scale-105 active:scale-95 flex items-center gap-2"
              >
                Start Generating <span className="text-xl">→</span>
              </Link>
            </SignedIn>
            <SignedOut>
              <SignInButton mode="modal">
                <button className="bg-brand-600 hover:bg-brand-500 shadow-xl hover:shadow-brand-500/20 text-white px-10 py-4 rounded-2xl text-lg font-bold transition-all hover:scale-105 active:scale-95 flex items-center gap-2">
                  Get Started Free <span className="text-xl">→</span>
                </button>
              </SignInButton>
            </SignedOut>
          </div>

          {/* Feature cards */}
          <div className="grid md:grid-cols-3 gap-6 mt-20 max-w-5xl mx-auto">
            {[
              {
                title: "Advanced Text-to-Image",
                desc: "Fitted with state-of-the-art FLUX.2 Klein generation engines.",
                icon: "🔮",
              },
              {
                title: "Flexible Aspect Ratios",
                desc: "Choose from 1:1, 16:9 cinematic widescreen, or social-optimized formats.",
                icon: "📐",
              },
              {
                title: "Persistent queue tracking",
                desc: "Leave the page, reload, or check back later. Your items are tracked in background tasks safely.",
                icon: "🔄",
              },
            ].map((f) => (
              <div
                key={f.title}
                className="glass-card rounded-2xl p-6 text-left relative overflow-hidden group hover:translate-y-[-4px]"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-brand-500/5 rounded-full blur-2xl group-hover:bg-brand-500/10 transition-colors" />
                <span className="text-3xl mb-4 block">{f.icon}</span>
                <h3 className="font-extrabold text-lg mb-2 text-slate-100 group-hover:text-brand-300 transition-colors">{f.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed font-light">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-slate-900 px-6 text-center text-xs text-slate-600">
        © {new Date().getFullYear()} PixelForge. Driven by Google DeepMind guidelines.
      </footer>
    </div>
  );
}
