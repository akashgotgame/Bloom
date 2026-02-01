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

// POST /api/schedule/bulk - Bulk operations on scheduled posts
export async function POST(request: NextRequest) {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { action, ids } = body as { action: "cancel" | "retry"; ids?: string[] };

  if (action === "cancel") {
    // Cancel all pending posts (or specific ids)
    const where = ids
      ? { id: { in: ids }, post: { userId }, status: "PENDING" as const }
      : { post: { userId }, status: "PENDING" as const };

    const result = await prisma.scheduledPost.updateMany({
      where,
      data: { status: "CANCELLED" },
    });

    return NextResponse.json({
      action: "cancel",
      affected: result.count,
    });
  }

  if (action === "retry") {
    // Reset all FAILED posts back to PENDING (or specific ids)
    const where = ids
      ? { id: { in: ids }, post: { userId }, status: "FAILED" as const }
      : { post: { userId }, status: "FAILED" as const };

    const result = await prisma.scheduledPost.updateMany({
      where,
      data: { status: "PENDING", errorMessage: null },
    });

    return NextResponse.json({
      action: "retry",
      affected: result.count,
    });
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}
