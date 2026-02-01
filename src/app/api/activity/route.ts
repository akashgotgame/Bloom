import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

async function getUserId() {
  const { getServerSession } = await import("next-auth");
  const { authOptions } = await import("@/lib/auth");
  const session = await getServerSession(authOptions);
  if (session?.user?.id) return session.user.id;
  const user = await prisma.user.findFirst();
  return user?.id || null;
}

// GET /api/activity - Full activity log of all publish events
export async function GET() {
  const userId = await getUserId();
  if (!userId) return NextResponse.json([]);

  const events = await prisma.scheduledPost.findMany({
    where: { post: { userId } },
    include: {
      post: {
        select: {
          id: true,
          title: true,
          contentType: true,
        },
      },
      platform: {
        select: {
          platformType: true,
          displayName: true,
        },
      },
    },
    orderBy: { updatedAt: "desc" },
    take: 50,
  });

  return NextResponse.json(
    events.map((e) => ({
      id: e.id,
      postId: e.post.id,
      postTitle: e.post.title,
      contentType: e.post.contentType,
      platform: e.platform.platformType,
      platformName: e.platform.displayName,
      status: e.status,
      scheduledFor: e.scheduledFor,
      postedAt: e.postedAt,
      errorMessage: e.errorMessage,
      externalPostId: e.externalPostId,
      caption: e.caption,
      createdAt: e.createdAt,
      updatedAt: e.updatedAt,
    }))
  );
}
