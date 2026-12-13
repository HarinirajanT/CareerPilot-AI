"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { token } from "@/lib/api";

export default function Navbar({ app = false }: { app?: boolean }) {
  const [signedIn, setSignedIn] = useState(false);
  const path = usePathname();
  const tab = (href: string) => ({
    href,
    "aria-current": path === href ? ("page" as const) : undefined,
    className: `rounded-full px-3 py-2 transition ${
      path === href || (href === "/dashboard" && path === "/resume") ? "bg-beacon text-night" : "text-white/70 hover:bg-white/10 hover:text-white"
    }`,
  });
  useEffect(() => setSignedIn(token.get() !== null), []);

  // Tells the card under the pointer where the pointer is, so it can glow there.
  useEffect(() => {
    function glow(event: PointerEvent) {
      const card = (event.target as Element).closest?.<HTMLElement>(".card, .glass");
      if (!card) return;
      const box = card.getBoundingClientRect();
      card.style.setProperty("--x", `${event.clientX - box.left}px`);
      card.style.setProperty("--y", `${event.clientY - box.top}px`);
    }
    document.addEventListener("pointermove", glow);
    return () => document.removeEventListener("pointermove", glow);
  }, []);

  function logout() {
    token.clear();
    window.location.href = "/";
  }

  return (
    <>
    {app && (
      <div className="backdrop" aria-hidden="true">
        <span className="shooting-star" />
        <span className="shooting-star late" />
        <span className="cloud" />
        <span className="cloud second" />
      </div>
    )}
    <header className="nav-glass sticky top-0 z-20 text-white">
      <nav className="shell flex h-16 items-center justify-between">
        <Link href="/" aria-label="CareerPilot home" className="flex items-center gap-2 font-display text-xl font-bold">
          <svg viewBox="-32 -26 60 52" className="h-6 w-7 -rotate-45" aria-hidden="true">
            <path d="M26 0 L4 -5 L-8 -24 L-15 -24 L-8 -5 L-20 -4 L-26 -12 L-31 -12 L-27 0 L-31 12 L-26 12 L-20 4 L-8 5 L-15 24 L-8 24 L4 5 Z" fill="#ffc857" />
          </svg>
          <span className="hidden sm:inline">CareerPilot</span>
        </Link>
        <div className="flex items-center gap-1 text-sm font-semibold sm:gap-3">
          {app || signedIn ? (
            <>
              <Link {...tab("/")}>Home</Link>
              <Link {...tab("/dashboard")}>Check my fit</Link>
              <Link {...tab("/applications")}>Job tracker</Link>
              <button className="rounded-full border border-white/30 px-3 py-2 hover:bg-white/10" onClick={logout}>Log out</button>
            </>
          ) : (
            <>
              <a href="/#how" className="hidden text-white/70 hover:text-white sm:block">How it works</a>
              <a href="/#features" className="hidden text-white/70 hover:text-white sm:block">What's on board</a>
              <Link href="/login" className="rounded-full border border-white/30 px-4 py-2 hover:bg-white/10">Log in</Link>
            </>
          )}
        </div>
      </nav>
    </header>
    </>
  );
}
