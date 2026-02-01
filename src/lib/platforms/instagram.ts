/**
 * Instagram Graph API — Content Publishing (via Instagram Login)
 * Docs: https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login
 *
 * Uses the newer Instagram Login flow with instagram_business_* scopes.
 *
 * Flow for Reels:
 * 1. POST /media — create container with video_url + caption
 * 2. Poll GET /media/{id}?fields=status_code until FINISHED
 * 3. POST /media_publish — publish the container
 */

const GRAPH_BASE = "https://graph.instagram.com/v21.0";
const FB_GRAPH_BASE = "https://graph.facebook.com/v21.0";

export function getAuthUrl() {
  const redirectUri = `${process.env.APP_URL || "http://localhost:3000"}/api/auth/callback/instagram`;
  const params = new URLSearchParams({
    client_id: process.env.META_APP_ID!,
    redirect_uri: redirectUri,
    scope: [
      "instagram_business_basic",
      "instagram_business_content_publish",
      "instagram_business_manage_comments",
    ].join(","),
    response_type: "code",
    // enable_fb_login=0 forces Instagram login instead of Facebook
  });
  return `https://www.instagram.com/oauth/authorize?${params}`;
}

export async function exchangeCode(code: string) {
  const redirectUri = `${process.env.APP_URL || "http://localhost:3000"}/api/auth/callback/instagram`;
  // Short-lived token exchange via Instagram endpoint
  const res = await fetch("https://api.instagram.com/oauth/access_token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.META_APP_ID!,
      client_secret: process.env.META_APP_SECRET!,
      grant_type: "authorization_code",
      redirect_uri: redirectUri,
      code,
    }),
  });
  return res.json();
}

export async function getLongLivedToken(shortToken: string) {
  const res = await fetch(`${GRAPH_BASE}/access_token?${new URLSearchParams({
    grant_type: "ig_exchange_token",
    client_secret: process.env.META_APP_SECRET!,
    access_token: shortToken,
  })}`);
  return res.json();
}

export async function getInstagramAccountId(accessToken: string) {
  // With Instagram Login, we get the IG user directly
  const meRes = await fetch(
    `${GRAPH_BASE}/me?fields=user_id,username,name&access_token=${accessToken}`
  );
  const me = await meRes.json();
  const igId = me.user_id || me.id;
  const username = me.username || me.name;
  if (!igId) throw new Error("Could not retrieve Instagram account ID");

  return { pageId: null, igId, username };
}

export interface IGReelParams {
  igUserId: string;
  accessToken: string;
  videoUrl: string; // must be publicly accessible
  caption: string;
  coverUrl?: string;
  shareToFeed?: boolean;
}

export async function createReelContainer({
  igUserId,
  accessToken,
  videoUrl,
  caption,
  shareToFeed = true,
}: IGReelParams) {
  const res = await fetch(`${GRAPH_BASE}/${igUserId}/media`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      media_type: "REELS",
      video_url: videoUrl,
      caption,
      share_to_feed: shareToFeed,
      access_token: accessToken,
    }),
  });
  const data = await res.json();
  return data.id as string; // creation_id
}

export async function checkContainerStatus(
  containerId: string,
  accessToken: string
) {
  const res = await fetch(
    `${GRAPH_BASE}/${containerId}?fields=status_code,status&access_token=${accessToken}`
  );
  return res.json();
}

export async function publishContainer(
  igUserId: string,
  containerId: string,
  accessToken: string
) {
  const res = await fetch(`${GRAPH_BASE}/${igUserId}/media_publish`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      creation_id: containerId,
      access_token: accessToken,
    }),
  });
  return res.json();
}

/**
 * Full upload flow: create container → poll until ready → publish
 */
export async function uploadReel(params: IGReelParams): Promise<{
  mediaId: string;
  url: string;
}> {
  // Step 1: Create container
  const containerId = await createReelContainer(params);

  // Step 2: Poll until finished (max 5 min)
  const maxAttempts = 30;
  for (let i = 0; i < maxAttempts; i++) {
    await new Promise((r) => setTimeout(r, 10000)); // 10s between polls
    const status = await checkContainerStatus(containerId, params.accessToken);

    if (status.status_code === "FINISHED") {
      // Step 3: Publish
      const published = await publishContainer(
        params.igUserId,
        containerId,
        params.accessToken
      );
      return {
        mediaId: published.id,
        url: `https://www.instagram.com/reel/${published.id}`,
      };
    }

    if (status.status_code === "ERROR") {
      throw new Error(`IG upload failed: ${JSON.stringify(status)}`);
    }
  }

  throw new Error("IG upload timed out after 5 minutes");
}
