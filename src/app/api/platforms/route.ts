import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/platforms - List user's connected platforms
export async function GET() {
  // Try session first, fall back to first user (dev mode)
  const session = await getServerSession(authOptions);
  let userId = session?.user?.id;

  if (!userId) {
    const user = await prisma.user.findFirst();
    userId = user?.id;
  }

  if (!userId) {
    return NextResponse.json([]);
  }

  const platforms = await prisma.platform.findMany({
    where: { userId },
    select: {
      id: true,
      platformType: true,
      isConnected: true,
      displayName: true,
      createdAt: true,
    },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json(platforms);
}
