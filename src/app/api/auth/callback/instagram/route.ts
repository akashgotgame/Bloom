import { NextResponse } from "next/server";
import { instagram } from "@/lib/platforms";
import { prisma } from "@/lib/prisma";

const BASE_URL = () => process.env.APP_URL || "http://localhost:3000";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const error = searchParams.get("error");

  if (error) {
    return NextResponse.redirect(`${BASE_URL()}/dashboard?error=ig_denied`);
  }

  if (!code) {
    return NextResponse.json({ error: "No code provided" }, { status: 400 });
  }

  try {
    const shortTokenData = await instagram.exchangeCode(code);
    if (!shortTokenData.access_token) {
      console.error("IG token error:", shortTokenData);
      return NextResponse.redirect(`${BASE_URL()}/dashboard?error=ig_token_failed`);
    }

    const longTokenData = await instagram.getLongLivedToken(shortTokenData.access_token);
    const activeToken = longTokenData.access_token || shortTokenData.access_token;

    const { igId, username } = await instagram.getInstagramAccountId(activeToken);

    const credentials = {
      access_token: activeToken,
      token_type: longTokenData.token_type || "bearer",
      expires_in: longTokenData.expires_in,
      ig_user_id: igId,
    };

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
          platformType: "INSTAGRAM",
        },
      },
      update: {
        credentials: credentials as object,
        isConnected: true,
        displayName: username || `IG ${igId}`,
      },
      create: {
        userId: user.id,
        platformType: "INSTAGRAM",
        credentials: credentials as object,
        isConnected: true,
        displayName: username || `IG ${igId}`,
      },
    });

    return NextResponse.redirect(`${BASE_URL()}/dashboard?connected=instagram`);
  } catch (err) {
    console.error("Instagram OAuth error:", err);
    return NextResponse.redirect(`${BASE_URL()}/dashboard?error=ig_failed`);
  }
}
