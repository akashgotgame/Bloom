import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { bloomPost } from "@/lib/platforms/uploader";
import { PlatformType } from "@prisma/client";

/**
 * Scheduling Worker — POST /api/cron/publish
 *
 * Called periodically (every 1-5 minutes) to check for scheduled posts
 * that are due and publish them.
 *
 * Can be triggered by:
 * - External cron (curl -X POST http://localhost:3000/api/cron/publish)
 * - Vercel Cron Jobs
 * - Clawdbot cron
 *
 * Optional: pass ?secret=<CRON_SECRET> for basic auth in production.
 */
export async function POST(req: NextRequest) {
  // Optional secret check
  const secret = req.nextUrl.searchParams.get("secret");
  if (process.env.CRON_SECRET && secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Find all PENDING posts that are due (scheduledFor <= now)
    const duePosts = await prisma.scheduledPost.findMany({
      where: {
        status: "PENDING",
        scheduledFor: { lte: new Date() },
      },
      include: {
        post: true,
        platform: true,
      },
      orderBy: { scheduledFor: "asc" },
      take: 10, // Process max 10 at a time to avoid timeout
    });

    if (duePosts.length === 0) {
      return NextResponse.json({ published: 0, message: "No posts due" });
    }

    const results: {
      scheduledPostId: string;
      platform: string;
      success: boolean;
      error?: string;
      url?: string;
    }[] = [];

    for (const scheduled of duePosts) {
      // Mark as POSTING
      await prisma.scheduledPost.update({
        where: { id: scheduled.id },
        data: { status: "POSTING" },
      });

      try {
        if (!scheduled.post.originalUrl) {
          throw new Error("No file attached to post");
        }

        // Publish to the platform
        const publishResults = await bloomPost({
          userId: scheduled.post.userId,
          filePath: scheduled.post.originalUrl,
          caption: scheduled.caption || scheduled.post.originalText || "",
          platforms: [scheduled.platform.platformType as "YOUTUBE" | "INSTAGRAM" | "TIKTOK"],
          hashtags: scheduled.hashtags as string[] || [],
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
          data: {
            status: "FAILED",
            errorMessage: errorMsg,
          },
        });

        results.push({
          scheduledPostId: scheduled.id,
          platform: scheduled.platform.platformType,
          success: false,
          error: errorMsg,
        });
      }
    }

    // Update parent post status if all scheduled posts are done
    const postIds = [...new Set(duePosts.map((s) => s.postId))];
    for (const postId of postIds) {
      const allScheduled = await prisma.scheduledPost.findMany({
        where: { postId },
      });
      const allDone = allScheduled.every((s) =>
        ["POSTED", "FAILED", "CANCELLED"].includes(s.status)
      );
      if (allDone) {
        const anySuccess = allScheduled.some((s) => s.status === "POSTED");
        await prisma.post.update({
          where: { id: postId },
          data: { status: anySuccess ? "PUBLISHED" : "FAILED" },
        });
      }
    }

    return NextResponse.json({
      published: results.filter((r) => r.success).length,
      failed: results.filter((r) => !r.success).length,
      results,
    });
  } catch (err) {
    console.error("Cron publish error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Cron failed" },
      { status: 500 }
    );
  }
}

// Also support GET for simple health checks
export async function GET() {
  const pending = await prisma.scheduledPost.count({
    where: { status: "PENDING" },
  });

  const nextDue = await prisma.scheduledPost.findFirst({
    where: { status: "PENDING" },
    orderBy: { scheduledFor: "asc" },
    select: { scheduledFor: true },
  });

  return NextResponse.json({
    status: "ok",
    pending,
    nextDue: nextDue?.scheduledFor || null,
  });
}
