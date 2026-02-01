import { NextResponse } from "next/server";
import { tiktok } from "@/lib/platforms";
import { prisma } from "@/lib/prisma";

const BASE_URL = () => process.env.APP_URL || "http://localhost:3000";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const error = searchParams.get("error");

  if (error) {
    return NextResponse.redirect(`${BASE_URL()}/dashboard?error=tiktok_denied`);
  }

  if (!code) {
    return NextResponse.json({ error: "No code provided" }, { status: 400 });
  }

  try {
    const tokenData = await tiktok.exchangeCode(code);

    if (tokenData.error) {
      console.error("TikTok token error:", tokenData);
      return NextResponse.redirect(`${BASE_URL()}/dashboard?error=tiktok_token_failed`);
    }

    let user = await prisma.user.findFirst();
    if (!user) {
      user = await prisma.user.create({
        data: { name: "Bloom User", email: "bloom-dev@localhost" },
      });
    }

    await prisma.platform.upsert({
      where: {
        userId_platformType: {
          userId: user.id,
          platformType: "TIKTOK",
        },
      },
      update: {
        credentials: tokenData as object,
        isConnected: true,
        displayName: tokenData.open_id || "TikTok Account",
      },
      create: {
        userId: user.id,
        platformType: "TIKTOK",
        credentials: tokenData as object,
        isConnected: true,
        displayName: tokenData.open_id || "TikTok Account",
      },
    });

    return NextResponse.redirect(`${BASE_URL()}/dashboard?connected=tiktok`);
  } catch (err) {
    console.error("TikTok OAuth error:", err);
    return NextResponse.redirect(`${BASE_URL()}/dashboard?error=tiktok_failed`);
  }
}
