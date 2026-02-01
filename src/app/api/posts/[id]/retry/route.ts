import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { bloomPost } from "@/lib/platforms/uploader";

async function getUserId() {
  const { getServerSession } = await import("next-auth");
  const { authOptions } = await import("@/lib/auth");
  const session = await getServerSession(authOptions);
  if (session?.user?.id) return session.user.id;
  const user = await prisma.user.findFirst();
  return user?.id || null;
}

// POST /api/posts/:id/retry - Retry all failed scheduled posts
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = await getUserId();
  const { id } = await params;

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Verify post belongs to user
  const post = await prisma.post.findFirst({
    where: { id, userId },
  });

  if (!post) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  }

  // Find failed scheduled posts
  const failedPosts = await prisma.scheduledPost.findMany({
    where: { postId: id, status: "FAILED" },
    include: { platform: true },
  });

  if (failedPosts.length === 0) {
    return NextResponse.json({ message: "No failed posts to retry", retried: 0 });
  }

  const results: {
    scheduledPostId: string;
    platform: string;
    success: boolean;
    error?: string;
    url?: string;
  }[] = [];

  for (const scheduled of failedPosts) {
    // Reset to POSTING
    await prisma.scheduledPost.update({
      where: { id: scheduled.id },
      data: { status: "POSTING", errorMessage: null },
    });

    try {
      if (!post.originalUrl) {
        throw new Error("No file attached to post");
      }

      const publishResults = await bloomPost({
        userId: post.userId,
        filePath: post.originalUrl,
        caption: scheduled.caption || post.originalText || "",
        platforms: [scheduled.platform.platformType as "YOUTUBE" | "INSTAGRAM" | "TIKTOK"],
        hashtags: (scheduled.hashtags as string[]) || [],
      });

      const result = publishResults[0];

      if (result?.success) {
        await prisma.scheduledPost.update({
          where: { id: scheduled.id },
          data: {
            status: "POSTED",
            postedAt: new Date(),
            externalPostId: result.url || null,
          },
        });
        results.push({
          scheduledPostId: scheduled.id,
          platform: scheduled.platform.platformType,
          success: true,
          url: result.url,
        });
      } else {
        await prisma.scheduledPost.update({
          where: { id: scheduled.id },
          data: {
            status: "FAILED",
            errorMessage: result?.error || "Unknown error",
          },
        });
        results.push({
          scheduledPostId: scheduled.id,
          platform: scheduled.platform.platformType,
          success: false,
          error: result?.error,
        });
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      await prisma.scheduledPost.update({
        where: { id: scheduled.id },
        data: { status: "FAILED", errorMessage: errorMsg },
      });
      results.push({
        scheduledPostId: scheduled.id,
        platform: scheduled.platform.platformType,
        success: false,
        error: errorMsg,
      });
    }
  }

  // Update parent post status
  const allScheduled = await prisma.scheduledPost.findMany({
    where: { postId: id },
  });
  const allDone = allScheduled.every((s) =>
    ["POSTED", "FAILED", "CANCELLED"].includes(s.status)
  );
  if (allDone) {
    const anySuccess = allScheduled.some((s) => s.status === "POSTED");
    await prisma.post.update({
      where: { id },
      data: { status: anySuccess ? "PUBLISHED" : "FAILED" },
    });
  }

  return NextResponse.json({
    retried: failedPosts.length,
    succeeded: results.filter((r) => r.success).length,
    failed: results.filter((r) => !r.success).length,
    results,
  });
}
