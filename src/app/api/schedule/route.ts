import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { scheduleLimiter } from "@/lib/rate-limit";

async function getUserId() {
  const session = await getServerSession(authOptions);
  if (session?.user?.id) return session.user.id;
  const user = await prisma.user.findFirst();
  return user?.id || null;
}

// GET /api/schedule - Get scheduled posts queue
export async function GET() {
  const userId = await getUserId();
  if (!userId) return NextResponse.json([]);

  const scheduledPosts = await prisma.scheduledPost.findMany({
    where: {
      post: { userId },
    },
    include: {
      post: true,
      platform: true,
    },
    orderBy: { scheduledFor: "asc" },
  });

  return NextResponse.json(scheduledPosts);
}

// POST /api/schedule - Schedule post to platforms
export async function POST(request: NextRequest) {
  // Rate limiting
  const identifier = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "anonymous";
  const rateLimitResult = scheduleLimiter.check(identifier);
  if (!rateLimitResult.allowed) {
    return NextResponse.json(
      { error: "Too many schedule requests. Please wait." },
      { status: 429, headers: { "Retry-After": String(rateLimitResult.retryAfter) } }
    );
  }

  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const { postId, platformId, scheduledFor, caption, hashtags, platformSpecificData } = body;

  // Verify post belongs to user
  const post = await prisma.post.findFirst({
    where: { id: postId, userId },
  });

  if (!post) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  }

  // Verify platform belongs to user
  const platform = await prisma.platform.findFirst({
    where: { id: platformId, userId },
  });

  if (!platform) {
    return NextResponse.json({ error: "Platform not found" }, { status: 404 });
  }

  const scheduledPost = await prisma.scheduledPost.create({
    data: {
      postId,
      platformId,
      scheduledFor: new Date(scheduledFor),
      caption,
      hashtags: hashtags || [],
      platformSpecificData,
      status: "PENDING",
    },
    include: {
      post: true,
      platform: true,
    },
  });

  // Update post status to QUEUED
  await prisma.post.update({
    where: { id: postId },
    data: { status: "QUEUED" },
  });

  return NextResponse.json(scheduledPost, { status: 201 });
}
