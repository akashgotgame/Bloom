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

// POST /api/posts/:id/duplicate - Clone a post as a new draft
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = await getUserId();
  const { id } = await params;

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const original = await prisma.post.findFirst({
    where: { id, userId },
  });

  if (!original) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  }

  const duplicate = await prisma.post.create({
    data: {
      userId,
      title: original.title ? `${original.title} (copy)` : "Untitled (copy)",
      contentType: original.contentType,
      originalUrl: original.originalUrl,
      originalText: original.originalText,
      status: "DRAFT",
    },
  });

  return NextResponse.json(duplicate, { status: 201 });
}
