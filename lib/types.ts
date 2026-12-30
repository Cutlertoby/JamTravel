// ---------------------------------------------------------------------------
// Article schema — mirrors the Supabase `posts` table the Make.com pipeline
// writes to. Keep field names in sync with the pipeline + CRM.
// ---------------------------------------------------------------------------

// The pipeline writes new articles as `pending_review`; the CRM moves them to
// approved → published, or rejected. (`draft` kept as a defensive alias.)
export type PostStatus =
  | "pending_review"
  | "approved"
  | "published"
  | "rejected"
  | "draft";

export interface Section {
  h2: string;
  paragraphs: string[];
  link?: string | null;
  cta_text?: string | null;
  cta_url?: string | null;
}

export interface Step {
  heading: string;
  body: string;
}

export interface Faq {
  question: string;
  answer: string;
}

export interface Post {
  id: string | number;
  title: string;
  slug: string;
  standfirst?: string | null;
  category?: string | null;
  primary_keyword?: string | null;
  meta_description?: string | null;
  intro_paragraphs?: string[] | null;
  quick_answer?: string | null;
  sections?: Section[] | null;
  pull_quote?: string | null;
  steps?: Step[] | null;
  tip_list_heading?: string | null;
  tip_list?: string[] | null;
  faqs?: Faq[] | null;
  closing_paragraphs?: string[] | null;
  cta_headline?: string | null;
  cta_subtext?: string | null;
  read_time_minutes?: number | null;
  // Manual image override. When set, this is used instead of the automatic
  // Pexels lookup. Optional column — articles without it fall back as before.
  image_url?: string | null;
  site?: string | null;
  status: PostStatus;
  created_at: string;
}

// The only fields list views (homepage, category, search, related) need.
// Full article text is ~15x larger, so lists must never fetch it. Typed
// separately from Post so reading an unfetched field is a compile error, not
// silently blank.
export const SUMMARY_FIELDS = [
  "id",
  "title",
  "slug",
  "standfirst",
  "category",
  "primary_keyword",
  "meta_description",
  "read_time_minutes",
  "image_url",
  "site",
  "status",
  "created_at",
] as const;

export type PostSummary = Pick<Post, (typeof SUMMARY_FIELDS)[number]>;

// ---------------------------------------------------------------------------
// Site configuration — single place to tweak branding, nav, store links.
// ---------------------------------------------------------------------------

export const SITE = {
  name: "Positive Jam Travel",
  shortName: "PJT",
  tagline: "Travel guides for Southeast Asia",
  description:
    "Practical travel guides for Southeast Asia — connectivity, payments, transport and everything worth sorting before you land.",
  // Author byline shown on articles
  author: "Editorial Team",
  // Generic site-level fallback image (used only when a page has no
  // article-specific image, e.g. the homepage's default OG tag)
  heroImage: "https://picsum.photos/seed/positivejamtravel/1200/750",
  ogImage: "https://picsum.photos/seed/positivejamtravel/1200/630",
  // Footer
  legalName: "Positive Jam Travel",
  servingLine: "Independent travel guides",
} as const;

// The `site` column value in Supabase this deployment reads. Every public
// query filters on it, so it must stay unique per deployed site.
export const SITE_KEY = "positivejamtravel";

// ---------------------------------------------------------------------------
// All sites sharing this Supabase `posts` table. The public side of each
// deployment only ever reads its own SITE_KEY, but the admin desk can switch
// between them so one dashboard can review and publish for every site.
// Keep this list identical across deployments.
//
// `url` is the site's live origin, used to build absolute cross-site links in
// article bodies. Leave it empty and the site is simply never linked to —
// no broken links — so it's safe to fill these in as domains go live.
// ---------------------------------------------------------------------------
export const SITES: { key: string; label: string; url: string }[] = [
  {
    key: "nusmarchgradshow",
    label: "NUS March Grad Show",
    url: "https://nusmarchgradshow.com",
  },
  { key: "ashmistry", label: "Ashmistry", url: "https://www.ashmistry.com" },
  {
    key: "positivejamtravel",
    label: "Positive Jam Travel",
    url: "https://positivejamfest.com",
  },
];

export function siteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "http://localhost:3000"
  );
}

// ---------------------------------------------------------------------------
// App promotion — shown only at the bottom of individual articles (this is a
// third-party news site; LocalPay is an advertiser/partner here, not the
// site's own brand). Keep this separate from SITE.
// ---------------------------------------------------------------------------
export const APP_PROMO = {
  name: "LocalPay",
  appStoreUrl:
    "https://apps.apple.com/app/localpay-stablecoin-wallet/id6745826996",
  googlePlayUrl:
    "https://play.google.com/store/apps/details?id=com.bespoketechnicalleadership.localpayappasia",
} as const;
