import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Cartoon Shorts Factory",
  description: "Safe fictional cartoon short-form video production workflow."
};

const navItems = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/factory", label: "Factory Studio" },
  { href: "/projects/new", label: "New Project" },
  { href: "/ideas", label: "Ideas" },
  { href: "/characters", label: "Characters" },
  { href: "/assets", label: "Assets" },
  { href: "/review", label: "Review" },
  { href: "/settings", label: "Settings" }
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">
        <div className="min-h-screen">
          <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
            <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
              <Link href="/dashboard" className="focus-ring rounded-panel">
                <p className="text-xs font-black uppercase text-ocean">AI Cartoon Shorts Factory</p>
                <h1 className="text-2xl font-black tracking-normal text-ink">Private Cartoon Shorts Command Centre</h1>
              </Link>
              <nav className="flex flex-wrap gap-2" aria-label="Main navigation">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="focus-ring rounded-panel border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-700 hover:border-ocean hover:text-ocean"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
