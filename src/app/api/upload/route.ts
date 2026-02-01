import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";
import { uploadLimiter } from "@/lib/rate-limit";
import {
  MAX_FILE_SIZE,
  ALLOWED_EXTENSIONS,
  ALLOWED_VIDEO_EXTENSIONS,
  ALLOWED_IMAGE_EXTENSIONS,
  ALLOWED_MIMES,
} from "@/lib/file-validation";

const UPLOAD_DIR = path.join(process.cwd(), "uploads");

export async function POST(req: NextRequest) {
  // Rate limiting (use IP or fallback)
  const identifier = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "anonymous";
  const rateLimitResult = uploadLimiter.check(identifier);

  if (!rateLimitResult.allowed) {
    return NextResponse.json(
      { error: "Too many uploads. Please wait before trying again." },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimitResult.retryAfter) },
      }
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const caption = (formData.get("caption") as string) || "";
    const platforms = (formData.get("platforms") as string) || "";

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // === File Validation ===

    // Size check
    if (file.size > MAX_FILE_SIZE) {
      const sizeMB = Math.round(file.size / 1024 / 1024);
      return NextResponse.json(
        { error: `File too large (${sizeMB}MB). Maximum allowed size is 500MB.` },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        { error: "File is empty." },
        { status: 400 }
      );
    }

    // Extension check
    const ext = path.extname(file.name).toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      return NextResponse.json(
        {
          error: `Unsupported file format "${ext}". Allowed: ${ALLOWED_EXTENSIONS.join(", ")}`,
        },
        { status: 400 }
      );
    }

    // MIME type check
    if (file.type && !ALLOWED_MIMES.includes(file.type)) {
      return NextResponse.json(
        {
          error: `Unsupported file type "${file.type}". Allowed video: mp4, mov, webm, avi. Allowed image: jpg, png, webp.`,
        },
        { status: 400 }
      );
    }

    // Ensure upload dir exists
    await mkdir(UPLOAD_DIR, { recursive: true });

    // Save file
    const timestamp = Date.now();
    const filename = `${timestamp}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
    const filePath = path.join(UPLOAD_DIR, filename);

    const bytes = await file.arrayBuffer();
    await writeFile(filePath, Buffer.from(bytes));

    // Determine content type
    const isVideo =
      file.type.startsWith("video/") ||
      ALLOWED_VIDEO_EXTENSIONS.includes(ext);
    const isImage =
      file.type.startsWith("image/") ||
      ALLOWED_IMAGE_EXTENSIONS.includes(ext);
    const contentType = isVideo ? "VIDEO" : isImage ? "IMAGE" : "TEXT";

    // Create post record
    const user = await prisma.user.findFirst();
    if (!user) {
      return NextResponse.json(
        { error: "No user found. Please log in first." },
        { status: 401 }
      );
    }

    const post = await prisma.post.create({
      data: {
        userId: user.id,
        title: caption.slice(0, 100) || file.name,
        contentType: contentType as "VIDEO" | "IMAGE" | "TEXT",
        originalUrl: filePath,
        originalText: caption,
        status: "DRAFT",
      },
    });

    return NextResponse.json({
      id: post.id,
      filename,
      filePath,
      contentType,
      caption,
      platforms: platforms.split(",").filter(Boolean),
      message: "Upload successful. Ready to schedule or publish.",
    });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed" },
      { status: 500 }
    );
  }
}
