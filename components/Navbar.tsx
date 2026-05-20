"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/relevant-news", label: "Relevant News" },
  { href: "/statistics", label: "Statistics" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(!isHome);

  useEffect(() => {
    if (!isHome) {
      setScrolled(true);
      return;
    }
    const handleScroll = () => setScrolled(window.scrollY > 60);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isHome]);

  const transparent = isHome && !scrolled;

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500",
        transparent
          ? "bg-transparent border-b border-transparent"
          : "bg-background/96 backdrop-blur-md border-b border-border"
      )}
    >
      <nav className="max-w-7xl mx-auto px-6 lg:px-12 h-16 flex items-center justify-between">
        <Link
          href="/"
          className={cn(
            "font-[family-name:var(--font-playfair)] italic text-xl tracking-wide transition-colors duration-500",
            transparent ? "text-white" : "text-foreground"
          )}
        >
          Voyage
        </Link>

        <ul className="hidden md:flex items-center gap-10">
          {navLinks.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                className={cn(
                  "text-[11px] tracking-[0.18em] uppercase transition-colors duration-300",
                  transparent
                    ? "text-white/60 hover:text-white"
                    : "text-muted-foreground hover:text-foreground",
                  pathname === href &&
                    (transparent ? "text-white" : "text-foreground")
                )}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Mobile menu placeholder */}
        <button
          className={cn(
            "md:hidden text-[11px] tracking-[0.18em] uppercase transition-colors duration-300",
            transparent ? "text-white/60" : "text-muted-foreground"
          )}
        >
          Menu
        </button>
      </nav>
    </header>
  );
}
