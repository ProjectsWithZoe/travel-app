"use client";

import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BarChart, Bar, LineChart, Line,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import LoadingCircle, { useLoadingProgress } from "@/components/LoadingCircle";

const SESSION_KEY = "voyage_travel_result";

interface StatsData {
  hotelPrices: { tier: string; usd: number }[];
  spendPerTraveler: { category: string; usd: number }[];
  visitorArrivals: { year: string; millions: number }[];
  yoyGrowthRate: { year: string; rate: number }[];
  avgTripLength: number;
  airfareOrigins: [string, string, string];
  airfareTrends: { month: string; origin1: number; origin2: number; origin3: number }[];
  googleTrends: { year: string; index: number }[];
}

const GOLD = "oklch(0.72 0.085 75)";
const CHART_COLOR = "#b5975a";
const MUTED = "#c8bfb0";

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-border py-10 px-10 md:px-12">
      <p className="text-[10px] tracking-[0.3em] uppercase text-muted-foreground mb-8">{title}</p>
      {children}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b border-border py-10 px-10 md:px-12 flex items-center gap-16">
      <p className="text-[10px] tracking-[0.3em] uppercase text-muted-foreground w-52 shrink-0">{label}</p>
      <p className="font-[family-name:var(--font-playfair)] text-4xl font-light text-foreground">{value}</p>
    </div>
  );
}

const tooltipStyle = {
  backgroundColor: "oklch(0.99 0.006 78)",
  border: "1px solid oklch(0.88 0.01 78)",
  borderRadius: "2px",
  fontSize: "11px",
  color: "oklch(0.13 0.005 280)",
  padding: "8px 12px",
};

export default function StatisticsPage() {
  const [city, setCity] = useState<string | null>(null);
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { progress, ready } = useLoadingProgress(loading);

  useEffect(() => {
    const saved = sessionStorage.getItem(`${SESSION_KEY}_city`);
    if (!saved) return;
    setCity(saved);

    const cached = sessionStorage.getItem("voyage_statistics");
    if (cached) {
      try {
        setStats(JSON.parse(cached));
        return;
      } catch { /* fall through to fetch */ }
    }

    setLoading(true);
    fetch("/api/statistics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ city: saved }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.error) throw new Error(data.error);
        setStats(data);
        sessionStorage.setItem("voyage_statistics", JSON.stringify(data));
      })
      .catch((err) => {
        console.error("[Statistics] Fetch error:", err);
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
            Data &amp; Insights
          </p>
          <h1 className="font-[family-name:var(--font-playfair)] text-4xl md:text-6xl font-light text-foreground leading-tight">
            {loading ? <Skeleton className="h-14 w-72" /> : city ?? "Statistics"}
          </h1>
          {city && !loading && (
            <p className="mt-4 text-sm text-muted-foreground font-light">
              Travel intelligence and market data.
            </p>
          )}
        </div>
      </section>

      {/* No city */}
      {!city && !loading && (
        <section className="flex-1 flex items-center justify-center py-32 px-6">
          <div className="text-center max-w-md">
            <div className="h-px w-12 bg-foreground/20 mx-auto mb-10" />
            <p className="font-[family-name:var(--font-playfair)] italic text-2xl text-foreground/50 mb-4">
              No destination selected
            </p>
            <p className="text-xs tracking-[0.2em] uppercase text-muted-foreground leading-relaxed">
              Search for a destination on the home page to view statistics.
            </p>
          </div>
        </section>
      )}

      {error && (
        <p className="text-sm text-red-600 py-12 text-center">{error}</p>
      )}

      {/* Charts */}
      {(loading || stats) && (
        <section className="flex-1 py-8">
          {loading && !ready && (
            <div className="max-w-6xl mx-auto">
              <LoadingCircle progress={progress} />
            </div>
          )}
          {(!loading || ready) && <div className="max-w-6xl mx-auto divide-y divide-border border-y border-border">

            {/* Avg Trip Length — single stat */}
            <div className="flex gap-16 py-10 px-10 md:px-12 items-center">
              <p className="text-[10px] tracking-[0.3em] uppercase text-muted-foreground w-52 shrink-0">
                Avg Trip Length
              </p>
              {loading ? (
                <Skeleton className="h-10 w-24" />
              ) : (
                <p className="font-[family-name:var(--font-playfair)] text-4xl font-light text-foreground">
                  {stats?.avgTripLength} <span className="text-xl text-muted-foreground">days</span>
                </p>
              )}
            </div>

            {/* Hotel Prices */}
            <ChartCard title="Average Hotel Prices (USD / night)">
              {loading ? <Skeleton className="h-48 w-full" /> : (
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={stats?.hotelPrices} barSize={40}>
                    <XAxis dataKey="tier" tick={{ fontSize: 11, fill: "#9a8f85" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: "#9a8f85" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
                    <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`$${v}`, "Avg/night"]} cursor={{ fill: "oklch(0.94 0.008 78)" }} />
                    <Bar dataKey="usd" radius={[2, 2, 0, 0]}>
                      {stats?.hotelPrices.map((_, i) => (
                        <Cell key={i} fill={i === 2 ? CHART_COLOR : MUTED} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </ChartCard>

            {/* Spend per Traveler */}
            <ChartCard title="Average Spend per Traveller (USD / trip)">
              {loading ? <Skeleton className="h-48 w-full" /> : (
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={stats?.spendPerTraveler} barSize={40}>
                    <XAxis dataKey="category" tick={{ fontSize: 11, fill: "#9a8f85" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: "#9a8f85" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
                    <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`$${v}`, "Spend"]} cursor={{ fill: "oklch(0.94 0.008 78)" }} />
                    <Bar dataKey="usd" fill={MUTED} radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </ChartCard>

            {/* Visitor Arrivals */}
            <ChartCard title="Annual Visitor Arrivals (millions)">
              {loading ? <Skeleton className="h-48 w-full" /> : (
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={stats?.visitorArrivals} barSize={40}>
                    <XAxis dataKey="year" tick={{ fontSize: 11, fill: "#9a8f85" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: "#9a8f85" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}M`} />
                    <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}M`, "Arrivals"]} cursor={{ fill: "oklch(0.94 0.008 78)" }} />
                    <Bar dataKey="millions" fill={CHART_COLOR} radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </ChartCard>

            {/* YoY Growth Rate */}
            <ChartCard title="Year-over-Year Tourism Growth (%)">
              {loading ? <Skeleton className="h-48 w-full" /> : (
                <ResponsiveContainer width="100%" height={180}>
                  <LineChart data={stats?.yoyGrowthRate}>
                    <XAxis dataKey="year" tick={{ fontSize: 11, fill: "#9a8f85" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: "#9a8f85" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
                    <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}%`, "Growth"]} />
                    <Line dataKey="rate" stroke={CHART_COLOR} strokeWidth={1.5} dot={{ fill: CHART_COLOR, r: 3 }} activeDot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </ChartCard>

            {/* Airfare Trends */}
            <ChartCard title="Average Airfare by Month (USD, round-trip)">
              {loading ? <Skeleton className="h-48 w-full" /> : (
                <>
                  {(() => {
                    const origins = stats?.airfareOrigins ?? ["Origin 1", "Origin 2", "Origin 3"];
                    const colors = ["#b5975a", "#c8bfb0", "#8a9aaa"];
                    return (
                      <>
                        <div className="flex gap-6 mb-4">
                          {origins.map((label, i) => (
                            <div key={label} className="flex items-center gap-1.5">
                              <span className="h-px w-4 inline-block" style={{ backgroundColor: colors[i] }} />
                              <span className="text-[10px] tracking-[0.15em] uppercase text-muted-foreground">{label}</span>
                            </div>
                          ))}
                        </div>
                        <ResponsiveContainer width="100%" height={180}>
                          <LineChart data={stats?.airfareTrends}>
                            <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#9a8f85" }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fontSize: 11, fill: "#9a8f85" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
                            <Tooltip contentStyle={tooltipStyle} formatter={(v, key) => [`$${v}`, origins[["origin1","origin2","origin3"].indexOf(String(key))] ?? key]} />
                            <Line dataKey="origin1" stroke={colors[0]} strokeWidth={1.5} dot={false} activeDot={{ r: 3 }} />
                            <Line dataKey="origin2" stroke={colors[1]} strokeWidth={1.5} dot={false} activeDot={{ r: 3 }} />
                            <Line dataKey="origin3" stroke={colors[2]} strokeWidth={1.5} dot={false} activeDot={{ r: 3 }} />
                          </LineChart>
                        </ResponsiveContainer>
                      </>
                    );
                  })()}
                </>
              )}
            </ChartCard>

            {/* Google Trends */}
            <ChartCard title="Google Trends Search Interest (index, 100 = peak)">
              {loading ? <Skeleton className="h-48 w-full" /> : (
                <ResponsiveContainer width="100%" height={180}>
                  <LineChart data={stats?.googleTrends}>
                    <XAxis dataKey="year" tick={{ fontSize: 11, fill: "#9a8f85" }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#9a8f85" }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={tooltipStyle} formatter={(v) => [v, "Interest"]} />
                    <Line dataKey="index" stroke={CHART_COLOR} strokeWidth={1.5} dot={{ fill: CHART_COLOR, r: 3 }} activeDot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </ChartCard>

          </div>}
        </section>
      )}
    </main>
  );
}
