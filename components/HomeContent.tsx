"use client";

import { useRef, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, Sun, PlaneTakeoff, Compass, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import LoadingCircle, { useLoadingProgress } from "@/components/LoadingCircle";

interface Flight {
  origin: string;
  airport: string;
  duration: string;
}

interface TravelResult {
  bestTime: string[];
  flights: Flight[];
  alternatives: { name: string; description: string }[];
}

const SESSION_KEY = "voyage_travel_result";

export default function HomeContent() {
  const [city, setCity] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TravelResult | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const saved = sessionStorage.getItem(SESSION_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch { return null; }
  });
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(() => {
    if (typeof window === "undefined") return "";
    return sessionStorage.getItem(`${SESSION_KEY}_city`) ?? "";
  });
  const resultsRef = useRef<HTMLDivElement>(null);
  const { progress, ready } = useLoadingProgress(loading);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!city.trim()) return;

    setLoading(true);
    setResult(null);
    setError(null);
    setSubmitted(city.trim());
    sessionStorage.removeItem("voyage_news");
    sessionStorage.removeItem("voyage_statistics");

    try {
      console.log("[TravelPlanner] Submitting query for:", city.trim());
      const res = await fetch("/api/travel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ city: city.trim() }),
      });

      console.log("[TravelPlanner] Response status:", res.status);
      const data = await res.json();
      console.log("[TravelPlanner] Response data:", data);

      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      setResult(data);
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(data));
      sessionStorage.setItem(`${SESSION_KEY}_city`, city.trim());

      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } catch (err) {
      console.error("[TravelPlanner] Fetch error:", err);
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section
        className="relative min-h-screen flex flex-col items-center justify-center text-white overflow-hidden"
        style={{
          backgroundImage: "url('/background.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* Dark overlay to keep text legible */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 25% 65%, rgba(22,32,64,0.85) 0%, transparent 55%), radial-gradient(ellipse at 75% 25%, rgba(45,22,55,0.6) 0%, transparent 55%), linear-gradient(160deg, rgba(5,7,9,0.75) 0%, rgba(11,16,32,0.7) 55%, rgba(7,9,15,0.75) 100%)",
          }}
        />
        {/* Subtle grain overlay */}
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E\")",
          }}
        />

        <div className="relative z-10 max-w-3xl mx-auto px-6 text-center">
          {/* Eyebrow */}
          <div className="flex items-center justify-center gap-4 mb-10">
            <div className="h-px w-12 bg-white/20" />
            <p className="text-[10px] tracking-[0.4em] uppercase text-white/40">
              Curated Travel Intelligence
            </p>
            <div className="h-px w-12 bg-white/20" />
          </div>

          {/* Headline */}
          <h1
            className="font-[family-name:var(--font-playfair)] text-5xl md:text-7xl lg:text-[5.5rem] font-light leading-[1.08] mb-8 tracking-tight"
          >
            Where will your
            <br />
            <em className="italic">story begin?</em>
          </h1>

          <p className="text-white/50 text-sm md:text-base max-w-sm mx-auto mb-16 leading-relaxed font-light tracking-wide">
            Discover the world&rsquo;s finest destinations, perfectly timed and
            expertly curated for the discerning traveller.
          </p>

          {/* Search form */}
          <form onSubmit={handleSubmit} className="w-full max-w-xl mx-auto">
            <div className="flex items-stretch border border-white/20 hover:border-white/35 transition-colors duration-300">
              <div className="flex items-center pl-5 text-white/30">
                <MapPin className="h-4 w-4" />
              </div>
              <input
                type="text"
                value={city}
                onChange={(e) => {
                  const v = e.target.value;
                  setCity(v.length > 0 ? v[0].toUpperCase() + v.slice(1) : v);
                }}
                placeholder="Enter a destination…"
                className="flex-1 bg-transparent text-white placeholder:text-white/30 px-4 py-4 text-sm outline-none font-light tracking-wide"
              />
              <button
                type="submit"
                disabled={!city.trim() || loading}
                className={cn(
                  "flex items-center gap-2 px-7 py-4 text-[11px] tracking-[0.2em] uppercase transition-all duration-300",
                  city.trim() && !loading
                    ? "bg-white text-black hover:bg-white/90"
                    : "bg-white/10 text-white/40 cursor-not-allowed"
                )}
              >
                {loading ? (
                  <span className="flex gap-1">
                    <span className="animate-pulse">·</span>
                    <span className="animate-pulse delay-75">·</span>
                    <span className="animate-pulse delay-150">·</span>
                  </span>
                ) : (
                  <>
                    Explore <ArrowRight className="h-3 w-3" />
                  </>
                )}
              </button>
            </div>
          </form>

          {error && (
            <p className="mt-6 text-red-400/80 text-xs tracking-wide">{error}</p>
          )}
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
          <div className="h-10 w-px bg-gradient-to-b from-white/30 to-transparent" />
          <p className="text-[9px] tracking-[0.3em] uppercase text-white/25">Scroll</p>
        </div>
      </section>

      {/* ── Results ──────────────────────────────────────────── */}
      {(loading || result) && (
        <section
          ref={resultsRef}
          className="min-h-screen bg-background py-28 px-6"
        >
          {loading && !ready && (
            <div className="max-w-6xl mx-auto">
              <LoadingCircle progress={progress} />
            </div>
          )}

          {(!loading || ready) && (
          <div className="max-w-6xl mx-auto">
            {/* Section header */}
            <div className="mb-16">
              <p className="text-[10px] tracking-[0.35em] uppercase text-muted-foreground mb-3">
                Travel Intelligence
              </p>
              <h2 className="font-[family-name:var(--font-playfair)] text-3xl md:text-4xl font-light text-foreground">
                {submitted}
              </h2>
            </div>

            <div className="divide-y divide-border border-y border-border">
              {/* Best Time */}
              <div className="flex gap-16 bg-background px-10 py-10 md:px-12 md:py-12">
                <div className="flex items-center gap-3 w-52 shrink-0">
                  <Sun className="h-4 w-4 text-[oklch(0.72_0.085_75)] shrink-0" />
                  <p className="text-[10px] tracking-[0.3em] uppercase text-muted-foreground">
                    Best Time to Visit
                  </p>
                </div>
                {loading ? (
                  <div className="flex-1 space-y-3 pt-0.5">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                    <Skeleton className="h-4 w-4/6" />
                  </div>
                ) : (
                  <ul className="flex-1 space-y-2">
                    {(Array.isArray(result?.bestTime)
                      ? result.bestTime
                      : String(result?.bestTime ?? "").split(/\.\s+/).filter(Boolean)
                    ).map((point, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-foreground/80 font-light">
                        <span className="mt-2 h-1 w-1 rounded-full bg-foreground/30 shrink-0" />
                        {point.replace(/\.$/,"")}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Flights */}
              <div className="flex gap-16 bg-background px-10 py-10 md:px-12 md:py-12">
                <div className="flex items-center gap-3 w-52 shrink-0">
                  <PlaneTakeoff className="h-4 w-4 text-muted-foreground shrink-0" />
                  <p className="text-[10px] tracking-[0.3em] uppercase text-muted-foreground">
                    Getting There
                  </p>
                </div>
                {loading ? (
                  <div className="flex-1 grid grid-cols-3 gap-8 pt-0.5">
                    {[0, 1, 2].map((i) => (
                      <div key={i} className="space-y-2">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-3 w-16" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <ul className="flex-1 grid grid-cols-3 gap-8">
                    {result?.flights.map((f) => (
                      <li key={f.origin}>
                        <p className="text-sm text-foreground font-light">
                          {f.origin} → {submitted}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">{f.duration}</p>
                        <p className="text-[11px] tracking-[0.1em] uppercase text-muted-foreground/60 mt-0.5">{f.airport}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Alternatives */}
              <div className="flex gap-16 bg-background px-10 py-10 md:px-12 md:py-12">
                <div className="flex items-center gap-3 w-52 shrink-0">
                  <Compass className="h-4 w-4 text-muted-foreground shrink-0" />
                  <p className="text-[10px] tracking-[0.3em] uppercase text-muted-foreground">
                    You Might Also Love
                  </p>
                </div>
                {loading ? (
                  <div className="flex-1 grid grid-cols-3 gap-8 pt-0.5">
                    {[0, 1, 2].map((i) => (
                      <div key={i} className="space-y-2">
                        <Skeleton className="h-4 w-28" />
                        <Skeleton className="h-3 w-full" />
                        <Skeleton className="h-3 w-4/5" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <ul className="flex-1 grid grid-cols-3 gap-8">
                    {result?.alternatives.map((alt) => (
                      <li key={alt.name}>
                        <p className="font-[family-name:var(--font-playfair)] italic text-base text-foreground mb-1">
                          {alt.name}
                        </p>
                        <p className="text-xs leading-relaxed text-muted-foreground font-light">
                          {alt.description}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Start over */}
            {result && (
              <div className="mt-16 flex justify-center">
                <button
                  onClick={() => {
                    setResult(null);
                    setCity("");
                    setSubmitted("");
                    sessionStorage.removeItem(SESSION_KEY);
                    sessionStorage.removeItem(`${SESSION_KEY}_city`);
                    sessionStorage.removeItem("voyage_news");
                    sessionStorage.removeItem("voyage_statistics");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="text-[11px] tracking-[0.2em] uppercase text-muted-foreground hover:text-foreground transition-colors border-b border-transparent hover:border-foreground/30 pb-0.5"
                >
                  Plan another journey
                </button>
              </div>
            )}
          </div>
          )}
        </section>
      )}
    </>
  );
}
