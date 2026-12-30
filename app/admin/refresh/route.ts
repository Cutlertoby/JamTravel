import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { POSTS_TAG } from "@/lib/posts";

export const runtime = "nodejs";

// Clears the public pages' cache after a change in the dashboard. Lives under
// /admin so middleware.ts requires the admin cookie. The sitemap isn't covered:
// Next.js only clears tagged pages, so it waits for its hourly refresh.
export async function POST() {
  revalidateTag(POSTS_TAG);
  return NextResponse.json({ ok: true });
}
