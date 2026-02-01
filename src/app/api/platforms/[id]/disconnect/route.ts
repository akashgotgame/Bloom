import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

async function getUserId() {
  const { getServerSession } = await import("next-auth");
  const { authOptions } = await import("@/lib/auth");
  const session = await getServerSession(authOptions);
  if (session?.user?.id) return session.user.id;
  const user = await prisma.user.findFirst();
  return user?.id || null;
}

// POST /api/platforms/:id/disconnect - Disconnect a platform
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = await getUserId();
  const { id } = await params;

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const platform = await prisma.platform.findFirst({
    where: { id, userId },
  });

  if (!platform) {
    return NextResponse.json({ error: "Platform not found" }, { status: 404 });
  }

  // Clear credentials and mark as disconnected
  await prisma.platform.update({
    where: { id },
    data: {
      isConnected: false,
      credentials: { unset: true } as never,
      displayName: null,
    },
  });

  return NextResponse.json({ success: true, platform: platform.platformType });
}
