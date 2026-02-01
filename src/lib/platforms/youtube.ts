import { google } from "googleapis";

function getRedirectUri() {
  return `${process.env.APP_URL || "http://localhost:3000"}/api/auth/callback/google`;
}

// Lazy singleton — created once, reused
let _oauth2Client: InstanceType<typeof google.auth.OAuth2> | null = null;

function getOAuth2Client() {
  if (!_oauth2Client) {
    _oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      getRedirectUri()
    );
  }
  return _oauth2Client;
}

export function getAuthUrl() {
  return getOAuth2Client().generateAuthUrl({
    access_type: "offline",
    scope: [
      "https://www.googleapis.com/auth/youtube.upload",
      "https://www.googleapis.com/auth/youtube",
    ],
    prompt: "consent",
  });
}

export async function setCredentials(code: string) {
  const client = getOAuth2Client();
  const { tokens } = await client.getToken(code);
  client.setCredentials(tokens);
  return tokens;
}

export function setTokens(tokens: { access_token: string; refresh_token?: string }) {
  getOAuth2Client().setCredentials(tokens);
}

export interface UploadShortsParams {
  filePath: string;
  title: string;
  description: string;
  tags?: string[];
  privacyStatus?: "public" | "private" | "unlisted";
}

export async function uploadShort({
  filePath,
  title,
  description,
  tags = [],
  privacyStatus = "public",
}: UploadShortsParams) {
  const fs = await import("fs");
  const yt = google.youtube({ version: "v3", auth: getOAuth2Client() });

  const res = await yt.videos.insert({
    part: ["snippet", "status"],
    requestBody: {
      snippet: {
        title,
        description,
        tags,
        categoryId: "22",
      },
      status: {
        privacyStatus,
        selfDeclaredMadeForKids: false,
      },
    },
    media: {
      body: fs.createReadStream(filePath),
    },
  });

  return {
    videoId: res.data.id,
    url: `https://youtube.com/shorts/${res.data.id}`,
    status: res.data.status,
  };
}

export async function getChannelInfo() {
  const yt = google.youtube({ version: "v3", auth: getOAuth2Client() });

  const res = await yt.channels.list({
    part: ["snippet", "statistics"],
    mine: true,
  });

  const channel = res.data.items?.[0];
  if (!channel) throw new Error("No channel found");

  return {
    id: channel.id,
    title: channel.snippet?.title,
    subscriberCount: channel.statistics?.subscriberCount,
    videoCount: channel.statistics?.videoCount,
  };
}
