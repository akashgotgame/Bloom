import { NextRequest, NextResponse } from "next/server";
import { refreshExpiringTokens } from "@/lib/platforms/token-refresh";

/**
 * Token Refresh Cron — POST /api/cron/refresh-tokens
 * 
 * Refreshes all platform tokens expiring within the next hour.
 * Run every 30 minutes via cron for reliability.
 * 
 * Supports:
 * - Google (YouTube) OAuth2 refresh
 * - TikTok OAuth2 refresh
 * - Instagram long-lived token refresh
 * 
 * Auth: pass ?secret=<CRON_SECRET> for production security.
 * Can be called by Vercel Cron, external cron (curl), or Clawdbot cron.
 */
export async function POST(req: NextRequest) {
  const secret = req.nextUrl.searchParams.get("secret");
  if (process.env.CRON_SECRET && secret !== process.env.CRON_SECRET) {
    console.warn("[token-refresh-cron] Unauthorized attempt");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const startTime = Date.now();
  console.log("[token-refresh-cron] Starting token refresh check...");

  try {
    const result = await refreshExpiringTokens();

    const elapsed = Date.now() - startTime;
    console.log(
      `[token-refresh-cron] Complete in ${elapsed}ms — checked: ${result.checked}, refreshed: ${result.refreshed}, failed: ${result.failed.length}`
    );

    if (result.failed.length > 0) {
      console.error("[token-refresh-cron] Failures:", result.failed);
    }

    return NextResponse.json({
      ...result,
      elapsedMs: elapsed,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    const elapsed = Date.now() - startTime;
    console.error(`[token-refresh-cron] Fatal error after ${elapsed}ms:`, err);
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Refresh failed",
        elapsedMs: elapsed,
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    status: "ok",
    endpoint: "token-refresh-cron",
    description: "POST to refresh expiring platform tokens. Pass ?secret=<CRON_SECRET> for auth.",
  });
}
