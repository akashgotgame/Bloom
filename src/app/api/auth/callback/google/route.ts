import { NextResponse } from "next/server";
import { youtube } from "@/lib/platforms";
import { prisma } from "@/lib/prisma";

const BASE_URL = () => process.env.APP_URL || "http://localhost:3000";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const error = searchParams.get("error");

  if (error) {
    return NextResponse.redirect(`${BASE_URL()}/dashboard?error=google_denied`);
  }

  if (!code) {
    return NextResponse.json({ error: "No code provided" }, { status: 400 });
  }

  try {
    const tokens = await youtube.setCredentials(code);

    // Get channel info to verify connection
    youtube.setTokens(tokens as { access_token: string; refresh_token?: string });
    const channel = await youtube.getChannelInfo();

    // Store credentials — find or create a dev user
    let user = await prisma.user.findFirst();
    if (!user) {
      user = await prisma.user.create({
        data: {
          name: channel.title || "Bloom User",
          email: `bloom-dev@localhost`,
        },
      });
    }

    await prisma.platform.upsert({
      where: {
        userId_platformType: {
          userId: user.id,
          platformType: "YOUTUBE",
        },
      },
      update: {
        credentials: tokens as object,
        isConnected: true,
        displayName: channel.title || "YouTube Channel",
      },
      create: {
        userId: user.id,
        platformType: "YOUTUBE",
        credentials: tokens as object,
        isConnected: true,
        displayName: channel.title || "YouTube Channel",
      },
    });

    return NextResponse.redirect(
      `${BASE_URL()}/dashboard?connected=youtube&channel=${encodeURIComponent(channel.title || "")}`
    );
  } catch (err) {
    console.error("Google OAuth error:", err);
    return NextResponse.redirect(`${BASE_URL()}/dashboard?error=google_failed`);
  }
}
