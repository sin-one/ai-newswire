// app/api/news/route.ts
import { NextResponse } from "next/server";

const SEARCH_ENDPOINT = "https://ydc-index.io/v1/search";

// Curated list of mostly news/editorial domains
const NEWS_DOMAINS = [
  // Global / general news
  "nytimes.com",
  "washingtonpost.com",
  "wsj.com",
  "ft.com",
  "economist.com",
  "bbc.com",
  "bbc.co.uk",
  "reuters.com",
  "apnews.com",
  "theguardian.com",
  "telegraph.co.uk",
  "independent.co.uk",
  "thetimes.co.uk",
  "latimes.com",
  "bostonglobe.com",
  "theglobeandmail.com",
  "smh.com.au",
  "theage.com.au",
  "abc.net.au",
  "aljazeera.com",

  // Mags / commentary
  "time.com",
  "theatlantic.com",
  "newyorker.com",
  "foreignaffairs.com",
  "foreignpolicy.com",
  "bloomberg.com",
  "forbes.com",
  "fortune.com",
  "vox.com",
  "slate.com",

  // Business / finance / markets
  "cnbc.com",
  "marketwatch.com",
  "seekingalpha.com",
  "barrons.com",
  "businessinsider.com",
  "axios.com",
  "politico.com",
  "politico.eu",

  // Tech / startup / AI-heavy
  "techcrunch.com",
  "theverge.com",
  "wired.com",
  "arstechnica.com",
  "thenextweb.com",
  "engadget.com",
  "venturebeat.com",
  "semianalysis.com",
  "siliconangle.com",
  "theregister.com",
  "infoworld.com",
  "zdnet.com",
  "gizmodo.com",

  // Policy / think tanks / institutions
  "euractiv.com",
  "lawfaremedia.org",
  "brookings.edu",
  "csis.org",
  "rand.org",
  "carnegieendowment.org",
  "voxeu.org",
  "oecd.org",
  "whitehouse.gov",
  "ec.europa.eu",
];

type SearchWebResult = {
  title: string;
  description?: string;
  page_age?: string;
  url: string;
  thumbnail_url?: string;
  favicon_url?: string;
};

type Article = {
  title: string;
  url: string;
  source: string;
  time: string;
  summary?: string;
  thumbnailUrl?: string;
  faviconUrl?: string;
};

export async function GET() {
  const apiKey = process.env.YDC_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "YDC_API_KEY is not set in .env.local" },
      { status: 500 }
    );
  }

  const url = new URL(SEARCH_ENDPOINT);
  // Explicitly ask for AI *news*
  url.searchParams.set("query", "artificial intelligence news");
  url.searchParams.set("count", "20");
  url.searchParams.set("freshness", "day");

  const res = await fetch(url.toString(), {
    headers: {
      "X-API-Key": apiKey,
    },
  });

  if (!res.ok) {
    const text = await res.text();
    console.error("You.com Search API error:", res.status, text);
    return NextResponse.json(
      {
        error: "Failed to fetch from You.com Search API",
        status: res.status,
        details: text,
      },
      { status: 500 }
    );
  }

  const data = await res.json();

  // Grab web results
  let web: SearchWebResult[] = data?.results?.web ?? [];

  // 🔥 Sort by recency (using page_age) – newest first
  web = web
    .slice()
    .sort((a, b) => {
      const ta = a.page_age ? Date.parse(a.page_age) : 0;
      const tb = b.page_age ? Date.parse(b.page_age) : 0;
      return tb - ta; // descending
    });

  const articles: Article[] = web
    .map((item) => {
      let host = "";
      try {
        host = new URL(item.url).hostname.replace(/^www\./, "");
      } catch {
        host = "unknown";
      }

      return {
        title: item.title,
        url: item.url,
        source: host,
        time: item.page_age ?? "unknown",
        summary: item.description,
        thumbnailUrl: item.thumbnail_url,
        faviconUrl: item.favicon_url,
      };
    })
    .filter((article) =>
      NEWS_DOMAINS.some((domain) => article.source.endsWith(domain))
    );

  return NextResponse.json({ articles });
}
