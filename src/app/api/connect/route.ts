import { NextResponse } from "next/server";
import { youtube } from "@/lib/platforms";
import { tiktok } from "@/lib/platforms";
import { instagram } from "@/lib/platforms";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const platform = searchParams.get("platform");

  switch (platform) {
    case "youtube":
      return NextResponse.redirect(youtube.getAuthUrl());
    case "tiktok":
      return NextResponse.redirect(tiktok.getAuthUrl());
    case "instagram":
      return NextResponse.redirect(instagram.getAuthUrl());
    default:
      return NextResponse.json({ error: "Invalid platform" }, { status: 400 });
  }
}
