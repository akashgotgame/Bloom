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

// PATCH /api/schedule/:id - Edit a scheduled post (caption, time, hashtags)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = await getUserId();
  const { id } = await params;

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const scheduled = await prisma.scheduledPost.findFirst({
    where: { id, post: { userId } },
  });

  if (!scheduled) {
    return NextResponse.json({ error: "Scheduled post not found" }, { status: 404 });
  }

  if (scheduled.status !== "PENDING") {
    return NextResponse.json(
      { error: "Can only edit pending scheduled posts" },
      { status: 400 }
    );
  }

  const body = await request.json();
  const { caption, scheduledFor, hashtags } = body;

  const updated = await prisma.scheduledPost.update({
    where: { id },
    data: {
      ...(caption !== undefined && { caption }),
      ...(scheduledFor !== undefined && { scheduledFor: new Date(scheduledFor) }),
      ...(hashtags !== undefined && { hashtags }),
    },
    include: {
      post: true,
      platform: true,
    },
  });

  return NextResponse.json(updated);
}

// DELETE /api/schedule/:id - Cancel a scheduled post
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = await getUserId();
  const { id } = await params;

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const scheduled = await prisma.scheduledPost.findFirst({
    where: { id, post: { userId } },
  });

  if (!scheduled) {
    return NextResponse.json({ error: "Scheduled post not found" }, { status: 404 });
  }

  if (scheduled.status === "POSTED") {
    return NextResponse.json(
      { error: "Cannot cancel an already published post" },
      { status: 400 }
    );
  }

  await prisma.scheduledPost.update({
    where: { id },
    data: { status: "CANCELLED" },
  });

  return NextResponse.json({ success: true });
}
