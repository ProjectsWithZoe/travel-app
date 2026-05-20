"use client";

import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import LoadingCircle, { useLoadingProgress } from "@/components/LoadingCircle";

const SESSION_KEY = "voyage_travel_result";

interface NewsItem {
  headline: string;
  summary: string;
  category: string;
}

const categoryColors: Record<string, string> = {
  Events: "text-amber-700",
  Culture: "text-indigo-700",
  Hospitality: "text-emerald-700",
  Advisory: "text-red-700",
  Season: "text-sky-700",
};

export default function RelevantNewsPage() {
  const [city, setCity] = useState<string | null>(null);
  const [news, setNews] = useState<NewsItem[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { progress, ready } = useLoadingProgress(loading);

  useEffect(() => {
    const saved = sessionStorage.getItem(`${SESSION_KEY}_city`);
    if (!saved) return;
    setCity(saved);

    const cached = sessionStorage.getItem("voyage_news");
    if (cached) {
      try {
        setNews(JSON.parse(cached));
        return;
      } catch { /* fall through to fetch */ }
    }

    setLoading(true);
    fetch("/api/news", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ city: saved }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setNews(data);
          sessionStorage.setItem("voyage_news", JSON.stringify(data));
        } else throw new Error(data.error ?? "Something went wrong.");
      })
      .catch((err) => {
        console.error("[RelevantNews] Fetch error:", err);
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="min-h-screen bg-background flex flex-col">
      {/* Page Hero */}
      <section className="pt-40 pb-16 px-6 border-b border-border">
        <div className="max-w-6xl mx-auto">
          <p className="text-[10px] tracking-[0.35em] uppercase text-muted-foreground mb-4">
            Dispatches
          </p>
          <h1 className="font-[family-name:var(--font-playfair)] text-4xl md:text-6xl font-light text-foreground leading-tight">
            {loading ? (
              <Skeleton className="h-14 w-72" />
            ) : city ? (
              `${city}`
            ) : (
              "Relevant News"
            )}
          </h1>
          {city && !loading && (
            <p className="mt-4 text-sm text-muted-foreground font-light">
              Curated intelligence for your journey.
            </p>
          )}
        </div>
      </section>

      {/* Content */}
      <section className="flex-1 py-16 px-6">
        <div className="max-w-6xl mx-auto">
          {/* No city selected */}
          {!city && !loading && (
            <div className="flex items-center justify-center py-32">
              <div className="text-center max-w-md">
                <div className="h-px w-12 bg-foreground/20 mx-auto mb-10" />
                <p className="font-[family-name:var(--font-playfair)] italic text-2xl text-foreground/50 mb-4">
                  No destination selected
                </p>
                <p className="text-xs tracking-[0.2em] uppercase text-muted-foreground leading-relaxed">
                  Search for a destination on the home page to see relevant news.
                </p>
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <p className="text-sm text-red-600 py-12 text-center">{error}</p>
          )}

          {/* Loading circle */}
          {loading && !ready && <LoadingCircle progress={progress} />}

          {/* News items */}
          {(news && (!loading || ready)) && (
            <div className="divide-y divide-border border-y border-border">
              {news.map((item, i) => (
                <div key={i} className="flex gap-16 py-10 px-10 md:px-12">
                  <p
                    className={`text-[10px] tracking-[0.25em] uppercase w-20 shrink-0 mt-1 ${
                      categoryColors[item.category] ?? "text-muted-foreground"
                    }`}
                  >
                    {item.category}
                  </p>
                  <div className="flex-1">
                    <p className="font-[family-name:var(--font-playfair)] text-lg text-foreground mb-2">
                      {item.headline}
                    </p>
                    <p className="text-sm text-foreground/70 font-light leading-relaxed">
                      {item.summary}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
