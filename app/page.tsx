"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { motion } from "framer-motion";

type Article = {
  title: string;
  url: string;
  source: string;
  time: string;
  summary?: string;
  thumbnailUrl?: string;
  faviconUrl?: string;
};

type KeyPlayer = {
  label: string;
  count: number;
};

export default function HomePage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch("/api/news");
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `Request failed with ${res.status}`);
      }

      const data = await res.json();
      setArticles(data.articles || []);
      setLastUpdated(new Date().toISOString());
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to load news");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Top sources for sidebar
  const topSources = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const a of articles) {
      if (!a.source) continue;
      counts[a.source] = (counts[a.source] || 0) + 1;
    }
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7);
  }, [articles]);

  // Key players: simple keyword-based entity detection over titles + summaries
  const keyPlayers: KeyPlayer[] = useMemo(() => {
    if (!articles.length) return [];

    const ENTITY_DEFS: { label: string; patterns: string[] }[] = [
      { label: "OpenAI", patterns: ["openai", "chatgpt"] },
      { label: "Anthropic", patterns: ["anthropic", "claude"] },
      { label: "Google / DeepMind", patterns: ["google", "deepmind", "gemini"] },
      { label: "Microsoft", patterns: ["microsoft", "copilot"] },
      { label: "Meta", patterns: ["meta", "facebook", "instagram"] },
      { label: "Nvidia", patterns: ["nvidia"] },
      { label: "Amazon / AWS", patterns: ["amazon", "aws"] },
      { label: "Apple", patterns: ["apple"] },
      { label: "xAI / Musk", patterns: ["xai", "elon musk", "grok"] },
      { label: "EU / Regulators", patterns: ["eu ai act", "european union", "brussels", "regulator"] },
      { label: "US Government", patterns: ["white house", "biden", "us government"] },
      { label: "UK Government", patterns: ["uk government", "no 10", "downing street"] },
      { label: "Startups / VC", patterns: ["funding", "raised", "valuation", "startup"] },
    ];

    const counts: Record<string, number> = {};

    for (const article of articles) {
      const text = `${article.title ?? ""} ${article.summary ?? ""}`.toLowerCase();
      for (const ent of ENTITY_DEFS) {
        if (ent.patterns.some((p) => text.includes(p))) {
          counts[ent.label] = (counts[ent.label] || 0) + 1;
        }
      }
    }

    return Object.entries(counts)
      .map(([label, count]) => ({ label, count }))
      .filter((kp) => kp.count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, 7);
  }, [articles]);

  const formattedLastUpdated = useMemo(() => {
    if (!lastUpdated) return null;
    const d = new Date(lastUpdated);
    return d.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    });
  }, [lastUpdated]);

  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-50">
      {/* HEX / NEON BACKGROUND */}
      <div className="pointer-events-none absolute inset-0 -z-20">
        {/* Hex-ish grid pattern */}
        <div
          className="
            absolute inset-0 opacity-25
            bg-[radial-gradient(circle_at_1px_1px,#0f172a_1px,transparent_0)]
            [background-size:32px_32px]
          "
        />
        {/* Neon orbs */}
        <div className="absolute -top-40 left-1/2 h-[520px] w-[620px] -translate-x-1/2 rounded-full bg-cyan-500/25 blur-[140px]" />
        <div className="absolute bottom-[-20%] right-[-10%] h-[420px] w-[420px] rounded-full bg-fuchsia-600/30 blur-[160px]" />
        <div className="absolute top-1/4 -left-40 h-[260px] w-[260px] rounded-full bg-emerald-500/20 blur-[130px]" />
      </div>

      {/* Neon frame edges */}
      <div className="pointer-events-none absolute inset-4 -z-10 rounded-[32px] border border-cyan-400/10 shadow-[0_0_60px_rgba(34,211,238,0.25)]" />
      <div className="pointer-events-none absolute inset-x-10 top-16 -z-10 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />

      {/* TOP NAV */}
      <nav className="fixed top-0 left-0 right-0 z-40 border-b border-cyan-400/20 bg-slate-950/70 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="relative h-7 w-7">
              <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-cyan-400 to-fuchsia-500 blur-[4px]" />
              <div className="relative flex h-full w-full items-center justify-center rounded-xl bg-slate-950">
                <span className="text-xs font-bold tracking-[0.18em] text-cyan-300">
                  AI
                </span>
              </div>
            </div>
            <span className="text-sm font-semibold tracking-[0.16em] text-slate-100 uppercase">
              Newswire
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <div className="relative">
                <div className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <div className="absolute inset-0 h-2.5 w-2.5 rounded-full bg-emerald-400 opacity-30 animate-ping" />
              </div>
              <span className="uppercase tracking-[0.16em] text-[10px] text-slate-300">
                Live
              </span>
            </div>
            <button
              onClick={load}
              className="rounded-full border border-cyan-400/40 bg-cyan-400/10 px-3 py-1 text-[10px] uppercase tracking-[0.16em] text-cyan-200 hover:bg-cyan-400/20 transition"
            >
              Refresh
            </button>
          </div>
        </div>
      </nav>

      {/* Spacer for fixed nav */}
      <div className="h-16" />

      {/* MAIN CONTENT */}
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl flex-col gap-6 px-4 pb-10 pt-4 md:flex-row">
        {/* LEFT: FEED */}
        <div className="flex-1 md:pr-4">
          {/* Hero + meta */}
          <header className="mb-6 space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-slate-950/80 px-3 py-1 text-[11px] uppercase tracking-[0.16em] text-cyan-100 shadow-[0_18px_40px_rgba(0,0,0,0.8)]"
            >
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <span>Curated AI News Stream</span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.05 }}
            >
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight text-white drop-shadow-[0_0_30px_rgba(34,211,238,0.25)]">
                AI Newswire
              </h1>
              <p className="mt-3 max-w-2xl text-sm md:text-[15px] text-slate-300 leading-relaxed">
                Real-time coverage of artificial intelligence from tier-one
                publishers, tech outlets, and policy hubs. Ranked by recency,
                filtered for signal.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.08 }}
              className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400"
            >
              <span>
                Stories:{" "}
                <span className="font-mono text-cyan-200">
                  {articles.length.toString().padStart(2, "0")}
                </span>
              </span>
              {formattedLastUpdated && (
                <span>
                  Last updated:{" "}
                  <span className="font-mono text-slate-200">
                    {formattedLastUpdated}
                  </span>
                </span>
              )}
              <span className="text-slate-500">
                Source:{" "}
                <span className="font-mono text-slate-200">/api/news</span>
              </span>
            </motion.div>

            
          </header>

          {/* Feed content */}
          <section className="space-y-3 pb-10">
            {loading && (
              <p className="text-sm text-slate-400">
                Syncing with the network…
              </p>
            )}

            {error && !loading && (
              <p className="text-sm text-rose-400">
                Error loading news: {error}
              </p>
            )}

            {!loading && !error && articles.length === 0 && (
              <p className="text-sm text-slate-500">
                No stories returned yet for this query.
              </p>
            )}

            {!loading &&
              !error &&
              articles.map((article, i) => (
                <motion.article
                  key={article.url}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03, duration: 0.4 }}
                  whileHover={{ scale: 1.015, rotateX: 0.4, rotateY: -0.4 }}
                  className="
                    group relative
                    rounded-2xl 
                    border border-cyan-400/15 
                    bg-slate-950/80 
                    backdrop-blur-xl
                    p-5 
                    shadow-[0_24px_60px_rgba(0,0,0,0.85)]
                    transition
                    hover:border-cyan-300/60
                    hover:shadow-[0_28px_80px_rgba(8,47,73,0.9)]
                  "
                >
                  {/* Neon edge accent */}
                  <div className="pointer-events-none absolute inset-0 rounded-2xl border border-cyan-400/5 group-hover:border-cyan-400/40 group-hover:shadow-[0_0_40px_rgba(34,211,238,0.6)] transition" />

                  <div className="relative flex gap-4">
                    {/* Text content */}
                    <div className="flex-1">
                      <a
                        href={article.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-base md:text-lg font-medium text-slate-50 transition group-hover:text-cyan-200"
                      >
                        {article.title}
                      </a>

                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                        <span className="inline-flex items-center gap-1.5">
                          {article.faviconUrl && (
                            <img
                              src={article.faviconUrl}
                              alt=""
                              className="h-3.5 w-3.5 rounded-sm object-cover"
                            />
                          )}
                          <span>{article.source}</span>
                        </span>
                        <span className="h-1 w-1 rounded-full bg-cyan-400" />
                        <span>{article.time}</span>
                      </div>

                      {article.summary && (
                        <p className="mt-2 text-sm md:text-[15px] text-slate-200 leading-relaxed">
                          {article.summary}
                        </p>
                      )}
                    </div>

                    {/* Thumbnail / image */}
                    {article.thumbnailUrl && (
                      <div className="hidden h-24 w-36 flex-shrink-0 overflow-hidden rounded-xl relative sm:block">
                        <img
                          src={article.thumbnailUrl}
                          alt=""
                          className="
                            h-full w-full object-cover 
                            transition duration-500 
                            group-hover:scale-110 group-hover:brightness-110
                          "
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent" />
                      </div>
                    )}

                    {!article.thumbnailUrl && article.faviconUrl && (
                      <div className="hidden h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-slate-900/80 sm:flex">
                        <img
                          src={article.faviconUrl}
                          alt=""
                          className="h-7 w-7 rounded-lg object-cover"
                        />
                      </div>
                    )}
                  </div>
                </motion.article>
              ))}

            {!loading && !error && articles.length > 0 && (
              <div className="mt-10 border-t border-cyan-400/15 pt-6 text-center text-[11px] uppercase tracking-[0.18em] text-slate-500">
                End of feed
              </div>
            )}
          </section>
        </div>

        {/* RIGHT: SIDEBAR PANEL */}
        <aside className="mt-2 w-full max-w-xs flex-shrink-0 space-y-4 md:mt-0">
          {/* Panel: Top sources */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="
              rounded-2xl border border-fuchsia-400/25 
              bg-slate-950/85 
              p-4 
              shadow-[0_20px_60px_rgba(24,0,44,0.9)]
              backdrop-blur-xl
            "
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-fuchsia-200">
                Top Sources
              </h2>
              <div className="h-px w-8 bg-gradient-to-r from-fuchsia-400/60 to-cyan-400/60" />
            </div>

            {topSources.length === 0 && (
              <p className="text-xs text-slate-500">
                Sources will appear here once stories load.
              </p>
            )}

            <ul className="space-y-2 text-xs">
              {topSources.map(([source, count], idx) => (
                <li
                  key={source}
                  className="flex items-center justify-between rounded-lg bg-white/5 px-2.5 py-1.5"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-fuchsia-300">
                      {(idx + 1).toString().padStart(2, "0")}
                    </span>
                    <span className="text-slate-100">{source}</span>
                  </div>
                  <span className="font-mono text-[10px] text-cyan-200">
                    ×{count}
                  </span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Panel: Key Players */}
          <motion.div
            initial={{ opacity: 0, x: 20, y: 6 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{ duration: 0.4, delay: 0.16 }}
            className="
              rounded-2xl border border-emerald-400/25 
              bg-slate-950/90 
              p-4 
              shadow-[0_20px_60px_rgba(6,78,59,0.9)]
              backdrop-blur-xl
            "
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-200">
                Key Players
              </h2>
              <div className="h-px w-8 bg-gradient-to-r from-emerald-400/60 to-cyan-400/60" />
            </div>

            {keyPlayers.length === 0 && (
              <p className="text-xs text-slate-500">
                Entities like OpenAI, Google, Nvidia, and regulators will appear
                here based on today&apos;s stories.
              </p>
            )}

            <ul className="space-y-2 text-xs">
              {keyPlayers.map((kp, idx) => (
                <li
                  key={kp.label}
                  className="flex items-center justify-between rounded-lg bg-white/5 px-2.5 py-1.5"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-emerald-300">
                      {(idx + 1).toString().padStart(2, "0")}
                    </span>
                    <span className="text-slate-100">{kp.label}</span>
                  </div>
                  <span className="font-mono text-[10px] text-cyan-200">
                    ×{kp.count}
                  </span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Panel: System status */}
          <motion.div
            initial={{ opacity: 0, x: 20, y: 10 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{ duration: 0.35, delay: 0.22 }}
            className="
              rounded-2xl border border-cyan-400/25 
              bg-slate-950/85 
              p-4 
              shadow-[0_18px_50px_rgba(8,47,73,0.9)]
              backdrop-blur-xl
              text-xs
            "
          >
            <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-200">
              System Telemetry
            </h2>
            <div className="space-y-2 text-[11px] text-slate-300">
              <div className="flex items-center justify-between">
                <span>Status</span>
                <span className="font-mono text-emerald-300">
                  {loading ? "SYNCING" : error ? "DEGRADED" : "STABLE"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Stories</span>
                <span className="font-mono text-cyan-200">
                  {articles.length.toString().padStart(2, "0")}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Endpoint</span>
                <span className="font-mono text-slate-400">/api/news</span>
              </div>
              <div className="mt-2 h-px bg-gradient-to-r from-cyan-400/40 to-fuchsia-400/40" />
              <p className="mt-2 text-[10px] text-slate-500">
                Feed derived from You.com Search API with domain-level curation,
                recency ranking, and entity detection over titles and summaries.
              </p>
            </div>
          </motion.div>
        </aside>
      </div>
    </main>
  );
}
