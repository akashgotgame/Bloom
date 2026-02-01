/**
 * TikTok Content Posting API
 * Docs: https://developers.tiktok.com/doc/content-posting-api-get-started
 *
 * Flow:
 * 1. User authorizes via OAuth → get auth code
 * 2. Exchange code for access_token + refresh_token
 * 3. Init upload → get upload_url
 * 4. Upload video file to upload_url
 * 5. Publish with caption
 */

const TIKTOK_BASE = "https://open.tiktokapis.com/v2";
const TIKTOK_AUTH_BASE = "https://www.tiktok.com/v2/auth/authorize";

export function getAuthUrl() {
  const params = new URLSearchParams({
    client_key: process.env.TIKTOK_CLIENT_KEY!,
    response_type: "code",
    scope: "user.info.basic,video.publish,video.upload",
    redirect_uri: `${process.env.APP_URL || "http://localhost:3000"}/api/auth/callback/tiktok`,
    state: "bloom_tiktok_auth",
  });
  return `${TIKTOK_AUTH_BASE}/?${params}`;
}

export async function exchangeCode(code: string) {
  const res = await fetch(`${TIKTOK_BASE}/oauth/token/`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_key: process.env.TIKTOK_CLIENT_KEY!,
      client_secret: process.env.TIKTOK_CLIENT_SECRET!,
      code,
      grant_type: "authorization_code",
      redirect_uri: `${process.env.APP_URL || "http://localhost:3000"}/api/auth/callback/tiktok`,
    }),
  });
  return res.json();
}

export async function refreshAccessToken(refreshToken: string) {
  const res = await fetch(`${TIKTOK_BASE}/oauth/token/`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_key: process.env.TIKTOK_CLIENT_KEY!,
      client_secret: process.env.TIKTOK_CLIENT_SECRET!,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });
  return res.json();
}

export interface TikTokUploadParams {
  accessToken: string;
  videoPath: string;
  title: string;
  privacyLevel?: "PUBLIC_TO_EVERYONE" | "MUTUAL_FOLLOW_FRIENDS" | "SELF_ONLY";
  disableComment?: boolean;
  disableDuet?: boolean;
  disableStitch?: boolean;
}

export async function initVideoUpload(
  accessToken: string,
  videoSize: number
) {
  const res = await fetch(`${TIKTOK_BASE}/post/publish/inbox/video/init/`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      source_info: {
        source: "FILE_UPLOAD",
        video_size: videoSize,
        chunk_size: videoSize, // single chunk for files < 64MB
        total_chunk_count: 1,
      },
    }),
  });
  return res.json();
}

export async function uploadVideoChunk(
  uploadUrl: string,
  videoBuffer: Buffer,
  videoSize: number
) {
  const res = await fetch(uploadUrl, {
    method: "PUT",
    headers: {
      "Content-Type": "video/mp4",
      "Content-Length": videoSize.toString(),
      "Content-Range": `bytes 0-${videoSize - 1}/${videoSize}`,
    },
    body: new Uint8Array(videoBuffer),
  });
  return res.status;
}

export async function publishVideo(
  accessToken: string,
  publishId: string,
  title: string,
  privacyLevel: string = "PUBLIC_TO_EVERYONE"
) {
  const res = await fetch(`${TIKTOK_BASE}/post/publish/video/init/`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      post_info: {
        title,
        privacy_level: privacyLevel,
        disable_comment: false,
        disable_duet: false,
        disable_stitch: false,
      },
      source_info: {
        source: "PULL_FROM_URL",
        video_url: publishId,
      },
    }),
  });
  return res.json();
}
