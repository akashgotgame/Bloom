import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function getUserId() {
  const session = await getServerSession(authOptions);
  if (session?.user?.id) return session.user.id;
  const user = await prisma.user.findFirst();
  return user?.id || null;
}

// GET /api/stats - Dashboard analytics
export async function GET() {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({
      totalPosts: 0,
      published: 0,
      scheduled: 0,
      failed: 0,
      drafts: 0,
      platformBreakdown: [],
    });
  }

  const [totalPosts, published, scheduled, failed, drafts] = await Promise.all([
    prisma.post.count({ where: { userId } }),
    prisma.post.count({ where: { userId, status: "PUBLISHED" } }),
    prisma.scheduledPost.count({
      where: { post: { userId }, status: "PENDING" },
    }),
    prisma.scheduledPost.count({
      where: { post: { userId }, status: "FAILED" },
    }),
    prisma.post.count({ where: { userId, status: "DRAFT" } }),
  ]);

  // Platform breakdown
  const platformStats = await prisma.scheduledPost.groupBy({
    by: ["status"],
    where: { post: { userId } },
    _count: { id: true },
  });

  // Per-platform publish counts
  const platformPublished = await prisma.scheduledPost.findMany({
    where: { post: { userId }, status: "POSTED" },
    include: { platform: { select: { platformType: true } } },
  });

  const platformBreakdown = platformPublished.reduce(
    (acc, sp) => {
      const type = sp.platform.platformType;
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  return NextResponse.json({
    totalPosts,
    published,
    scheduled,
    failed,
    drafts,
    platformBreakdown,
    statusBreakdown: platformStats.map((s) => ({
      status: s.status,
      count: s._count.id,
    })),
  });
}
