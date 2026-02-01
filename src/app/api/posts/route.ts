import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ContentType } from "@prisma/client";

async function getUserId() {
  const session = await getServerSession(authOptions);
  if (session?.user?.id) return session.user.id;
  const user = await prisma.user.findFirst();
  return user?.id;
}

// GET /api/posts - List user's posts
export async function GET() {
  const userId = await getUserId();
  if (!userId) return NextResponse.json([]);

  const posts = await prisma.post.findMany({
    where: { userId },
    include: {
      scheduledPosts: {
        include: {
          platform: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(posts);
}

// POST /api/posts - Create new post
export async function POST(request: NextRequest) {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { title, contentType, originalUrl, originalText } = body;

  if (!contentType || !Object.values(ContentType).includes(contentType)) {
    return NextResponse.json({ error: "Invalid content type" }, { status: 400 });
  }

  const post = await prisma.post.create({
    data: {
      userId,
      title,
      contentType,
      originalUrl,
      originalText,
      status: "DRAFT",
    },
  });

  return NextResponse.json(post, { status: 201 });
}
