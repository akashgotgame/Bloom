import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { bloomPost } from "@/lib/platforms/uploader";
import { PlatformType } from "@prisma/client";
import { publishLimiter } from "@/lib/rate-limit";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // Rate limiting
  const identifier = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "anonymous";
  const rateLimitResult = publishLimiter.check(identifier);
  if (!rateLimitResult.allowed) {
    return NextResponse.json(
      { error: "Too many publish requests. Please wait." },
      { status: 429, headers: { "Retry-After": String(rateLimitResult.retryAfter) } }
    );
  }
  
  try {
    const body = await req.json();
    const { platforms } = body as { platforms: PlatformType[] };

    // Get the post
    const post = await prisma.post.findUnique({
      where: { id },
      include: { user: true },
    });

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    if (!post.originalUrl) {
      return NextResponse.json({ error: "No file attached to post" }, { status: 400 });
    }

    // Update status to publishing
    await prisma.post.update({
      where: { id },
      data: { status: "PUBLISHING" },
    });

    // Publish to all selected platforms
    const targetPlatforms = (platforms || ["YOUTUBE", "INSTAGRAM", "TIKTOK"]) as ("YOUTUBE" | "INSTAGRAM" | "TIKTOK")[];
    const results = await bloomPost({
      userId: post.userId,
      filePath: post.originalUrl,
      caption: post.originalText || post.title || "",
      platforms: targetPlatforms,
      hashtags: [],
    });

    // Create scheduled post records for tracking
    for (const result of results) {
      const platformRecord = await prisma.platform.findFirst({
        where: {
          userId: post.userId,
          platformType: result.platform as PlatformType,
        },
      });

      if (platformRecord) {
        await prisma.scheduledPost.create({
          data: {
            postId: post.id,
            platformId: platformRecord.id,
            scheduledFor: new Date(),
            caption: post.originalText,
            status: result.success ? "POSTED" : "FAILED",
            postedAt: result.success ? new Date() : null,
            externalPostId: result.url || null,
            errorMessage: result.error || null,
          },
        });
      }
    }

    // Update post status
    const allSuccess = results.every((r) => r.success);
    const anySuccess = results.some((r) => r.success);
    await prisma.post.update({
      where: { id },
      data: {
        status: allSuccess ? "PUBLISHED" : anySuccess ? "PUBLISHED" : "FAILED",
      },
    });

    return NextResponse.json({
      postId: id,
      results,
      summary: {
        total: results.length,
        success: results.filter((r) => r.success).length,
        failed: results.filter((r) => !r.success).length,
      },
    });
  } catch (err) {
    console.error("Publish error:", err);

    await prisma.post.update({
      where: { id },
      data: { status: "FAILED" },
    });

    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Publish failed" },
      { status: 500 }
    );
  }
}
