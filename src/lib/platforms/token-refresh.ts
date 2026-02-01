/**
 * Token Auto-Refresh Middleware
 * 
 * Checks if platform tokens are expired/expiring and refreshes them
 * before any publish operation. Supports Google (YouTube) and TikTok.
 * Instagram long-lived tokens last 60 days and need manual refresh.
 */

import { prisma } from "@/lib/prisma";
import { PlatformType } from "@prisma/client";

interface TokenResult {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: Date;
  refreshed: boolean;
}

/**
 * Ensure fresh tokens for a platform. Call before any API operation.
 * Returns the (possibly refreshed) access token.
 */
export async function ensureFreshToken(
  platformId: string
): Promise<TokenResult> {
  const platform = await prisma.platform.findUnique({
    where: { id: platformId },
  });

  if (!platform || !platform.credentials) {
    throw new Error("Platform not found or not connected");
  }

  const creds = platform.credentials as Record<string, unknown>;
  const accessToken = creds.access_token as string;
  const refreshToken = creds.refresh_token as string | undefined;
  const expiresAt = creds.expires_at
    ? new Date(creds.expires_at as number * 1000)
    : null;

  // Check if token is still valid (with 5-min buffer)
  const bufferMs = 5 * 60 * 1000;
  const isExpired = expiresAt && expiresAt.getTime() - bufferMs < Date.now();

  if (!isExpired) {
    return { accessToken, refreshToken, refreshed: false };
  }

  // Token is expired — try to refresh
  console.log(`[token-refresh] ${platform.platformType} token expired, refreshing...`);

  switch (platform.platformType) {
    case "YOUTUBE":
      return refreshGoogleToken(platformId, refreshToken, creds);
    case "TIKTOK":
      return refreshTikTokToken(platformId, refreshToken, creds);
    case "INSTAGRAM":
      return refreshInstagramToken(platformId, accessToken, creds);
    default:
      // No refresh support — return existing token
      return { accessToken, refreshed: false };
  }
}

async function refreshGoogleToken(
  platformId: string,
  refreshToken: string | undefined,
  existingCreds: Record<string, unknown>
): Promise<TokenResult> {
  if (!refreshToken) {
    throw new Error("No refresh token available for YouTube. Re-authenticate.");
  }

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });

  const data = await res.json();

  if (data.error) {
    throw new Error(`Google refresh failed: ${data.error_description || data.error}`);
  }

  const newCreds = {
    ...existingCreds,
    access_token: data.access_token,
    expires_at: Math.floor(Date.now() / 1000) + (data.expires_in || 3600),
    // Google doesn't always return a new refresh_token
    ...(data.refresh_token && { refresh_token: data.refresh_token }),
  };

  await prisma.platform.update({
    where: { id: platformId },
    data: { credentials: newCreds },
  });

  console.log(`[token-refresh] YouTube token refreshed successfully`);

  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token || refreshToken,
    expiresAt: new Date((newCreds.expires_at as number) * 1000),
    refreshed: true,
  };
}

async function refreshTikTokToken(
  platformId: string,
  refreshToken: string | undefined,
  existingCreds: Record<string, unknown>
): Promise<TokenResult> {
  if (!refreshToken) {
    throw new Error("No refresh token available for TikTok. Re-authenticate.");
  }

  const res = await fetch("https://open.tiktokapis.com/v2/oauth/token/", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_key: process.env.TIKTOK_CLIENT_KEY!,
      client_secret: process.env.TIKTOK_CLIENT_SECRET!,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });

  const data = await res.json();

  if (data.error || !data.access_token) {
    throw new Error(`TikTok refresh failed: ${data.error_description || data.error || "Unknown"}`);
  }

  const newCreds = {
    ...existingCreds,
    access_token: data.access_token,
    refresh_token: data.refresh_token || refreshToken,
    expires_at: Math.floor(Date.now() / 1000) + (data.expires_in || 86400),
  };

  await prisma.platform.update({
    where: { id: platformId },
    data: { credentials: newCreds },
  });

  console.log(`[token-refresh] TikTok token refreshed successfully`);

  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token || refreshToken,
    expiresAt: new Date((newCreds.expires_at as number) * 1000),
    refreshed: true,
  };
}

async function refreshInstagramToken(
  platformId: string,
  accessToken: string,
  existingCreds: Record<string, unknown>
): Promise<TokenResult> {
  // IG long-lived tokens can be refreshed if not expired (valid for 60 days)
  const res = await fetch(
    `https://graph.instagram.com/refresh_access_token?${new URLSearchParams({
      grant_type: "ig_refresh_token",
      access_token: accessToken,
    })}`
  );

  const data = await res.json();

  if (data.error) {
    throw new Error(`Instagram refresh failed: ${data.error.message || data.error}`);
  }

  const newCreds = {
    ...existingCreds,
    access_token: data.access_token,
    expires_at: Math.floor(Date.now() / 1000) + (data.expires_in || 5184000), // 60 days
  };

  await prisma.platform.update({
    where: { id: platformId },
    data: { credentials: newCreds },
  });

  console.log(`[token-refresh] Instagram token refreshed successfully`);

  return {
    accessToken: data.access_token,
    expiresAt: new Date((newCreds.expires_at as number) * 1000),
    refreshed: true,
  };
}

/**
 * Batch refresh all tokens that are expiring within the next hour.
 * Run this periodically (e.g., from cron) to prevent publish failures.
 */
export async function refreshExpiringTokens(): Promise<{
  checked: number;
  refreshed: number;
  failed: string[];
}> {
  const oneHourFromNow = Math.floor(Date.now() / 1000) + 3600;

  const platforms = await prisma.platform.findMany({
    where: { isConnected: true },
  });

  let refreshed = 0;
  const failed: string[] = [];

  for (const platform of platforms) {
    const creds = platform.credentials as Record<string, unknown> | null;
    if (!creds?.expires_at) continue;

    const expiresAt = creds.expires_at as number;
    if (expiresAt > oneHourFromNow) continue;

    try {
      await ensureFreshToken(platform.id);
      refreshed++;
    } catch (err) {
      const msg = `${platform.platformType}: ${err instanceof Error ? err.message : String(err)}`;
      failed.push(msg);
      console.error(`[token-refresh] Failed: ${msg}`);
    }
  }

  return {
    checked: platforms.length,
    refreshed,
    failed,
  };
}
