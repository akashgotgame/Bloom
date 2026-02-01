"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

interface PostDetail {
  id: string;
  title: string | null;
  contentType: string;
  status: string;
  originalUrl: string | null;
  originalText: string | null;
  createdAt: string;
  updatedAt: string;
  scheduledPosts: {
    id: string;
    status: string;
    scheduledFor: string;
    caption: string | null;
    postedAt: string | null;
    externalPostId: string | null;
    errorMessage: string | null;
    platform: {
      platformType: string;
      displayName: string | null;
    };
  }[];
}

const platformMeta: Record<string, { name: string; icon: string; color: string; accentBg: string }> = {
  YOUTUBE: { name: "YouTube", icon: "▶️", color: "text-red-400", accentBg: "bg-red-500/10 border-red-500/20" },
  INSTAGRAM: { name: "Instagram", icon: "📸", color: "text-pink-400", accentBg: "bg-pink-500/10 border-pink-500/20" },
  TIKTOK: { name: "TikTok", icon: "🎵", color: "text-cyan-400", accentBg: "bg-cyan-500/10 border-cyan-500/20" },
};

const statusConfig: Record<string, { label: string; bg: string; text: string; dot: string }> = {
  POSTED: { label: "Published", bg: "bg-emerald-500/10 border-emerald-500/20", text: "text-emerald-400", dot: "bg-emerald-400" },
  PENDING: { label: "Pending", bg: "bg-amber-500/10 border-amber-500/20", text: "text-amber-400", dot: "bg-amber-400" },
  POSTING: { label: "Publishing", bg: "bg-blue-500/10 border-blue-500/20", text: "text-blue-400", dot: "bg-blue-400 animate-pulse" },
  FAILED: { label: "Failed", bg: "bg-red-500/10 border-red-500/20", text: "text-red-400", dot: "bg-red-400" },
  CANCELLED: { label: "Cancelled", bg: "bg-white/5 border-white/10", text: "text-white/40", dot: "bg-white/40" },
};

export default function PostDetail() {
  const params = useParams();
  const router = useRouter();
  const postId = params.id as string;

  const [post, setPost] = useState<PostDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [retrying, setRetrying] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [duplicating, setDuplicating] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editCaption, setEditCaption] = useState("");
  const [editTitle, setEditTitle] = useState("");

  const fetchPost = () => {
    fetch(`/api/posts/${postId}`)
      .then((res) => {
        if (!res.ok) throw new Error("Not found");
        return res.json();
      })
      .then((data) => {
        setPost(data);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchPost();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postId]);

  const handleRetry = async () => {
    setRetrying(true);
    try {
      await fetch(`/api/posts/${postId}/retry`, { method: "POST" });
      fetchPost(); // refresh
    } finally {
      setRetrying(false);
    }
  };

  const handleDuplicate = async () => {
    setDuplicating(true);
    try {
      const res = await fetch(`/api/posts/${postId}/duplicate`, { method: "POST" });
      const data = await res.json();
      if (data.id) {
        router.push(`/post/${data.id}`);
      }
    } finally {
      setDuplicating(false);
    }
  };

  const handleSaveEdit = async () => {
    try {
      await fetch(`/api/posts/${postId}/edit`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: editTitle, caption: editCaption }),
      });
      setEditing(false);
      fetchPost();
    } catch {
      // silently handle
    }
  };

  const startEditing = () => {
    if (!post) return;
    setEditTitle(post.title || "");
    setEditCaption(post.originalText || "");
    setEditing(true);
  };

  const handleDelete = async () => {
    if (!confirm("Delete this post permanently?")) return;
    setDeleting(true);
    try {
      await fetch(`/api/posts/${postId}`, { method: "DELETE" });
      router.push("/dashboard");
    } catch {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-5 h-5 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-[21px] font-semibold mb-2">Post not found</p>
          <Link href="/dashboard" className="text-purple-400 text-[15px]">Back to Dashboard →</Link>
        </div>
      </div>
    );
  }

  const hasFailed = post.scheduledPosts.some((sp) => sp.status === "FAILED");
  const postStatusStyle: Record<string, string> = {
    PUBLISHED: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
    FAILED: "bg-red-500/10 text-red-400 border border-red-500/20",
    QUEUED: "bg-blue-500/10 text-blue-400 border border-blue-500/20",
    DRAFT: "bg-white/5 text-white/40 border border-white/10",
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[10%] left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-purple-500/[0.04] blur-[100px]" />
      </div>

      <nav className="glass-nav sticky top-0 z-50 border-b border-white/[0.06]">
        <div className="max-w-[780px] mx-auto px-6 h-12 flex items-center gap-4">
          <Link href="/dashboard" className="flex items-center gap-2 text-[13px] text-white/40 hover:text-white/70 transition-colors">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            Dashboard
          </Link>
          <div className="h-4 w-px bg-white/10" />
          <span className="text-[13px] font-medium text-white/80">Post Details</span>
        </div>
      </nav>

      <main className="relative max-w-[780px] mx-auto px-6 py-10 space-y-8">
        {/* Header */}
        <div className="animate-fade-in">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-[28px] font-bold tracking-tight">
                  {post.title || "Untitled Post"}
                </h1>
                <span className={`text-[12px] font-medium px-2.5 py-1 rounded-full ${postStatusStyle[post.status] || postStatusStyle.DRAFT}`}>
                  {post.status}
                </span>
              </div>
              <div className="flex items-center gap-4 text-[13px] text-white/30">
                <span>{post.contentType}</span>
                <span>Created {new Date(post.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {post.status === "DRAFT" && !editing && (
                <button
                  onClick={startEditing}
                  className="flex items-center gap-1.5 text-[13px] font-medium text-purple-400/70 hover:text-purple-300 transition-colors px-3 py-2 rounded-xl hover:bg-purple-500/[0.06]"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                  </svg>
                  Edit
                </button>
              )}
              <button
                onClick={handleDuplicate}
                disabled={duplicating}
                className="flex items-center gap-1.5 text-[13px] font-medium text-white/40 hover:text-white/70 transition-colors px-3 py-2 rounded-xl hover:bg-white/[0.04]"
              >
                {duplicating ? (
                  <div className="w-3.5 h-3.5 border-2 border-white/20 border-t-white/60 rounded-full animate-spin" />
                ) : (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 01-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 011.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 00-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 01-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 00-3.375-3.375h-1.5a1.125 1.125 0 01-1.125-1.125v-1.5a3.375 3.375 0 00-3.375-3.375H9.75" />
                  </svg>
                )}
                Duplicate
              </button>
              {hasFailed && (
                <button
                  onClick={handleRetry}
                  disabled={retrying}
                  className="flex items-center gap-1.5 text-[13px] font-medium text-amber-400 hover:text-amber-300 transition-colors px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20"
                >
                  {retrying ? (
                    <div className="w-3.5 h-3.5 border-2 border-amber-400/30 border-t-amber-400 rounded-full animate-spin" />
                  ) : (
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182" />
                    </svg>
                  )}
                  Retry Failed
                </button>
              )}
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex items-center gap-1.5 text-[13px] font-medium text-red-400/60 hover:text-red-400 transition-colors px-3 py-2 rounded-xl"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                </svg>
                Delete
              </button>
            </div>
          </div>
        </div>

        {/* Caption (editable if draft) */}
        {editing ? (
          <div className="animate-fade-in stagger-1 rounded-2xl border border-purple-500/20 bg-purple-500/[0.04] p-6 space-y-4">
            <h2 className="text-[13px] font-semibold text-purple-400/80 uppercase tracking-[0.08em]">
              Editing Draft
            </h2>
            <div>
              <label className="block text-[12px] text-white/40 mb-1.5">Title</label>
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="input !rounded-xl !text-[15px]"
                placeholder="Post title..."
              />
            </div>
            <div>
              <label className="block text-[12px] text-white/40 mb-1.5">Caption</label>
              <textarea
                value={editCaption}
                onChange={(e) => setEditCaption(e.target.value)}
                className="input min-h-[120px] resize-y !rounded-xl !text-[15px]"
                placeholder="Write your caption..."
                onKeyDown={(e) => {
                  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                    handleSaveEdit();
                  }
                }}
              />
              <p className="text-[12px] text-white/20 mt-1.5">{editCaption.length} characters · ⌘+Enter to save</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={handleSaveEdit} className="btn-primary !text-[14px] !py-2 !px-5">
                Save Changes
              </button>
              <button onClick={() => setEditing(false)} className="btn-secondary !text-[14px] !py-2 !px-5">
                Cancel
              </button>
            </div>
          </div>
        ) : post.originalText ? (
          <div className="animate-fade-in stagger-1 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
            <h2 className="text-[13px] font-semibold text-white/40 uppercase tracking-[0.08em] mb-3">
              Caption
            </h2>
            <p className="text-[15px] text-white/70 leading-relaxed whitespace-pre-wrap">
              {post.originalText}
            </p>
          </div>
        ) : null}

        {/* Platform Status */}
        <div className="animate-fade-in stagger-2">
          <h2 className="text-[13px] font-semibold text-white/40 uppercase tracking-[0.08em] mb-4">
            Platform Status
          </h2>

          {post.scheduledPosts.length === 0 ? (
            <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] py-12 text-center">
              <p className="text-[15px] text-white/30 mb-4">Not published to any platform yet.</p>
              <Link href={`/post/${post.id}/schedule`} className="btn-primary !text-[15px] !py-2.5 !px-5 glow-sm">
                Schedule Now
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {post.scheduledPosts.map((sp) => {
                const meta = platformMeta[sp.platform.platformType] || { name: sp.platform.platformType, icon: "📱", color: "text-white/50", accentBg: "" };
                const sc = statusConfig[sp.status] || statusConfig.CANCELLED;

                return (
                  <div
                    key={sp.id}
                    className={`rounded-2xl border p-5 transition-all ${sc.bg}`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{meta.icon}</span>
                        <div>
                          <span className={`text-[15px] font-medium ${meta.color}`}>
                            {meta.name}
                          </span>
                          {sp.platform.displayName && (
                            <span className="text-[12px] text-white/25 ml-2">
                              ({sp.platform.displayName})
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                        <span className={`text-[12px] font-medium ${sc.text}`}>
                          {sc.label}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-[13px]">
                      <div>
                        <span className="text-white/25">Scheduled</span>
                        <p className="text-white/60 mt-0.5">
                          {new Date(sp.scheduledFor).toLocaleString("en-US", {
                            month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
                          })}
                        </p>
                      </div>
                      {sp.postedAt && (
                        <div>
                          <span className="text-white/25">Published</span>
                          <p className="text-white/60 mt-0.5">
                            {new Date(sp.postedAt).toLocaleString("en-US", {
                              month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
                            })}
                          </p>
                        </div>
                      )}
                    </div>

                    {sp.errorMessage && (
                      <div className="mt-3 p-3 rounded-xl bg-red-500/[0.06] border border-red-500/10">
                        <p className="text-[12px] text-red-400/80 font-mono">
                          {sp.errorMessage}
                        </p>
                      </div>
                    )}

                    {sp.externalPostId && (
                      <div className="mt-3">
                        <a
                          href={sp.externalPostId}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[13px] font-medium text-purple-400 hover:text-purple-300 transition-colors"
                        >
                          View on {meta.name} →
                        </a>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="animate-fade-in stagger-3 flex items-center gap-3 pt-4">
          {post.status === "DRAFT" && (
            <Link href={`/post/${post.id}/schedule`} className="btn-primary !text-[15px] glow-sm">
              Schedule Post
            </Link>
          )}
          <Link href="/dashboard" className="btn-secondary">
            Back to Dashboard
          </Link>
        </div>
      </main>
    </div>
  );
}
