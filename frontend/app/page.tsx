import Link from "next/link";
import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <nav className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <Link href="/" className="text-2xl font-bold text-brand-400">
          PixelForge
        </Link>
        <div className="flex items-center gap-4">
          <SignedIn>
            <Link
              href="/generate"
              className="text-sm text-gray-300 hover:text-white transition-colors"
            >
              Generate
            </Link>
            <Link
              href="/gallery"
              className="text-sm text-gray-300 hover:text-white transition-colors"
            >
              Gallery
            </Link>
            <UserButton />
          </SignedIn>
          <SignedOut>
            <SignInButton mode="modal">
              <button className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                Sign In
              </button>
            </SignInButton>
          </SignedOut>
        </div>
      </nav>

      {/* Hero */}
      <main className="flex-1 flex items-center justify-center px-6">
        <div className="max-w-3xl text-center">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-brand-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Create Stunning Images with AI
          </h1>
          <p className="text-xl text-gray-400 mb-10 leading-relaxed">
            Transform your ideas into beautiful images. Just describe what you
            imagine and let AI bring it to life in seconds.
          </p>
          <div className="flex items-center justify-center gap-4">
            <SignedIn>
              <Link
                href="/generate"
                className="bg-brand-600 hover:bg-brand-700 text-white px-8 py-3 rounded-xl text-lg font-semibold transition-all hover:scale-105"
              >
                Start Generating →
              </Link>
            </SignedIn>
            <SignedOut>
              <SignInButton mode="modal">
                <button className="bg-brand-600 hover:bg-brand-700 text-white px-8 py-3 rounded-xl text-lg font-semibold transition-all hover:scale-105">
                  Get Started Free
                </button>
              </SignInButton>
            </SignedOut>
          </div>

          {/* Feature cards */}
          <div className="grid md:grid-cols-3 gap-6 mt-16">
            {[
              {
                title: "Text to Image",
                desc: "Describe anything and watch it become real",
              },
              {
                title: "Multiple Styles",
                desc: "Photos, art, illustrations, and more",
              },
              {
                title: "Instant Results",
                desc: "Powered by state-of-the-art AI models",
              },
            ].map((f) => (
              <div
                key={f.title}
                className="bg-gray-900/50 border border-gray-800 rounded-xl p-6"
              >
                <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
                <p className="text-gray-400 text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
