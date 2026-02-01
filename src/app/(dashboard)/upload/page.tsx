"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";

interface QueuedFile {
  id: string;
  file: File;
  caption: string;
  hashtags: string[];
  status: "pending" | "uploading" | "publishing" | "done" | "error";
  progress: number;
  error?: string;
  result?: {
    postId?: string;
    publishResults?: { platform: string; success: boolean; url?: string; error?: string }[];
  };
}

export default function UploadPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoPreviewRef = useRef<HTMLVideoElement>(null);

  // Single file mode state (backward compat)
  const [file, setFile] = useState<File | null>(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [hashtagInput, setHashtagInput] = useState("");
  const [platforms, setPlatforms] = useState({
    YOUTUBE: true,
    INSTAGRAM: true,
    TIKTOK: true,
  });
  const [connectedPlatforms, setConnectedPlatforms] = useState<Set<string>>(new Set());
  const [uploading, setUploading] = useState(false);

  // Bulk upload state
  const [bulkFiles, setBulkFiles] = useState<QueuedFile[]>([]);
  const isBulk = bulkFiles.length > 1;

  // Caption AI
  const [generatingCaption, setGeneratingCaption] = useState(false);
  const [captionTone, setCaptionTone] = useState("casual");

  useEffect(() => {
    fetch("/api/platforms")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          const connected = new Set(
            data
              .filter((p: { isConnected: boolean }) => p.isConnected)
              .map((p: { platformType: string }) => p.platformType)
          );
          setConnectedPlatforms(connected);
          setPlatforms({
            YOUTUBE: connected.has("YOUTUBE"),
            INSTAGRAM: connected.has("INSTAGRAM"),
            TIKTOK: connected.has("TIKTOK"),
          });
        }
      })
      .catch(() => {});
  }, []);

  // Generate video preview URL when file changes
  useEffect(() => {
    if (file && file.type.startsWith("video/")) {
      const url = URL.createObjectURL(file);
      setVideoPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setVideoPreviewUrl(null);
    }
  }, [file]);

  const addHashtag = useCallback(
    (tag: string) => {
      const cleaned = tag.replace(/[^a-zA-Z0-9_]/g, "").toLowerCase();
      if (cleaned && !hashtags.includes(cleaned) && hashtags.length < 30) {
        setHashtags((prev) => [...prev, cleaned]);
      }
      setHashtagInput("");
    },
    [hashtags]
  );

  const removeHashtag = (tag: string) => {
    setHashtags((prev) => prev.filter((t) => t !== tag));
  };

  const handleFilesSelected = (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;

    if (fileArray.length === 1) {
      // Single file mode
      setFile(fileArray[0]);
      setBulkFiles([]);
    } else {
      // Bulk mode
      setFile(null);
      const queued: QueuedFile[] = fileArray.map((f) => ({
        id: Math.random().toString(36).slice(2),
        file: f,
        caption: "",
        hashtags: [],
        status: "pending" as const,
        progress: 0,
      }));
      setBulkFiles(queued);
    }
  };

  const [publishing, setPublishing] = useState(false);
  const [scheduleMode, setScheduleMode] = useState(false);
  const [scheduledFor, setScheduledFor] = useState("");
  const [result, setResult] = useState<{
    postId?: string;
    publishResults?: {
      platform: string;
      success: boolean;
      url?: string;
      error?: string;
    }[];
  } | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const selectedPlatforms = Object.entries(platforms)
    .filter(([, v]) => v)
    .map(([k]) => k);

  const platformOptions = [
    {
      key: "YOUTUBE" as const,
      name: "YouTube Shorts",
      icon: (
        <svg viewBox="0 0 24 24" className="w-4.5 h-4.5" fill="currentColor">
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      ),
    },
    {
      key: "INSTAGRAM" as const,
      name: "Instagram Reels",
      icon: (
        <svg viewBox="0 0 24 24" className="w-4.5 h-4.5" fill="currentColor">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
        </svg>
      ),
    },
    {
      key: "TIKTOK" as const,
      name: "TikTok",
      icon: (
        <svg viewBox="0 0 24 24" className="w-4.5 h-4.5" fill="currentColor">
          <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
        </svg>
      ),
    },
  ];

  // ========== Caption AI ==========
  const generateCaption = async () => {
    const titleSource = file?.name || bulkFiles[0]?.file.name || "video";
    setGeneratingCaption(true);
    try {
      const res = await fetch("/api/ai/caption", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: titleSource,
          title: caption || titleSource,
          platforms: selectedPlatforms,
          tone: captionTone,
        }),
      });
      const data = await res.json();
      if (data.caption) {
        setCaption(data.caption);
      }
      if (data.hashtags && Array.isArray(data.hashtags)) {
        setHashtags((prev) => {
          const newTags = data.hashtags.filter(
            (t: string) => !prev.includes(t.toLowerCase())
          );
          return [...prev, ...newTags.map((t: string) => t.toLowerCase())].slice(0, 30);
        });
      }
    } catch {
      // silently handle
    } finally {
      setGeneratingCaption(false);
    }
  };

  // ========== Single Upload + Publish ==========
  async function handleUploadAndPublish() {
    if (!file) return;
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("caption", caption);
      formData.append("platforms", selectedPlatforms.join(","));
      if (hashtags.length > 0) {
        formData.append("hashtags", hashtags.join(","));
      }

      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const uploadData = await uploadRes.json();

      if (!uploadRes.ok) throw new Error(uploadData.error);

      if (scheduleMode && scheduledFor) {
        setUploading(false);
        setPublishing(true);

        const platformsRes = await fetch("/api/platforms");
        const platformsList = await platformsRes.json();

        const schedulePromises = selectedPlatforms.map((platformType) => {
          const platformRecord = platformsList.find(
            (p: { platformType: string; isConnected: boolean }) =>
              p.platformType === platformType && p.isConnected
          );
          if (!platformRecord) return Promise.resolve(null);

          return fetch("/api/schedule", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              postId: uploadData.id,
              platformId: platformRecord.id,
              scheduledFor: new Date(scheduledFor).toISOString(),
              caption,
            }),
          });
        });

        await Promise.all(schedulePromises);

        setResult({
          postId: uploadData.id,
          publishResults: selectedPlatforms.map((p) => ({
            platform: p,
            success: true,
            url: undefined,
            error: undefined,
          })),
        });
      } else {
        setUploading(false);
        setPublishing(true);

        const publishRes = await fetch(`/api/posts/${uploadData.id}/publish`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ platforms: selectedPlatforms }),
        });
        const publishData = await publishRes.json();

        setResult({
          postId: uploadData.id,
          publishResults: publishData.results,
        });
      }
    } catch (err) {
      setResult({
        publishResults: [
          {
            platform: "UPLOAD",
            success: false,
            error: err instanceof Error ? err.message : "Unknown error",
          },
        ],
      });
    } finally {
      setUploading(false);
      setPublishing(false);
    }
  }

  // ========== Bulk Upload + Publish ==========
  async function handleBulkBloom() {
    for (let i = 0; i < bulkFiles.length; i++) {
      const qf = bulkFiles[i];
      setBulkFiles((prev) =>
        prev.map((f) => (f.id === qf.id ? { ...f, status: "uploading" as const, progress: 30 } : f))
      );

      try {
        const formData = new FormData();
        formData.append("file", qf.file);
        formData.append("caption", qf.caption || caption);
        formData.append("platforms", selectedPlatforms.join(","));
        if (qf.hashtags.length > 0 || hashtags.length > 0) {
          formData.append("hashtags", (qf.hashtags.length > 0 ? qf.hashtags : hashtags).join(","));
        }

        const uploadRes = await fetch("/api/upload", { method: "POST", body: formData });
        const uploadData = await uploadRes.json();

        if (!uploadRes.ok) throw new Error(uploadData.error);

        setBulkFiles((prev) =>
          prev.map((f) => (f.id === qf.id ? { ...f, status: "publishing" as const, progress: 60 } : f))
        );

        if (scheduleMode && scheduledFor) {
          const platformsRes = await fetch("/api/platforms");
          const platformsList = await platformsRes.json();
          const promises = selectedPlatforms.map((pt) => {
            const pr = platformsList.find(
              (p: { platformType: string; isConnected: boolean }) =>
                p.platformType === pt && p.isConnected
            );
            if (!pr) return Promise.resolve(null);
            return fetch("/api/schedule", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                postId: uploadData.id,
                platformId: pr.id,
                scheduledFor: new Date(scheduledFor).toISOString(),
                caption: qf.caption || caption,
              }),
            });
          });
          await Promise.all(promises);

          setBulkFiles((prev) =>
            prev.map((f) =>
              f.id === qf.id
                ? {
                    ...f,
                    status: "done" as const,
                    progress: 100,
                    result: {
                      postId: uploadData.id,
                      publishResults: selectedPlatforms.map((p) => ({
                        platform: p,
                        success: true,
                      })),
                    },
                  }
                : f
            )
          );
        } else {
          const publishRes = await fetch(`/api/posts/${uploadData.id}/publish`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ platforms: selectedPlatforms }),
          });
          const publishData = await publishRes.json();

          setBulkFiles((prev) =>
            prev.map((f) =>
              f.id === qf.id
                ? {
                    ...f,
                    status: "done" as const,
                    progress: 100,
                    result: {
                      postId: uploadData.id,
                      publishResults: publishData.results,
                    },
                  }
                : f
            )
          );
        }
      } catch (err) {
        setBulkFiles((prev) =>
          prev.map((f) =>
            f.id === qf.id
              ? {
                  ...f,
                  status: "error" as const,
                  progress: 0,
                  error: err instanceof Error ? err.message : "Upload failed",
                }
              : f
          )
        );
      }
    }
  }

  const bulkDone = isBulk && bulkFiles.every((f) => f.status === "done" || f.status === "error");
  const bulkInProgress = isBulk && bulkFiles.some((f) => f.status === "uploading" || f.status === "publishing");

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Ambient glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[10%] left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-purple-500/[0.04] blur-[100px]" />
      </div>

      {/* Navigation */}
      <nav className="glass-nav sticky top-0 z-50 border-b border-white/[0.06]">
        <div className="max-w-[680px] mx-auto px-4 sm:px-6 h-12 flex items-center gap-4">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-[13px] text-white/40 hover:text-white/70 transition-colors min-h-[44px]"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            Dashboard
          </Link>
          <div className="h-4 w-px bg-white/10" />
          <span className="text-[13px] font-medium text-white/80">Upload & Bloom</span>
        </div>
      </nav>

      <main className="relative max-w-[680px] mx-auto px-4 sm:px-6 py-10 space-y-8">
        {!result && !bulkDone ? (
          <>
            {/* Title */}
            <div className="animate-fade-in">
              <h1 className="text-[24px] sm:text-[28px] font-bold tracking-tight mb-2">
                Upload & Bloom
              </h1>
              <p className="text-[15px] text-white/40">
                Drop your content. We&apos;ll push it everywhere.
              </p>
            </div>

            {/* File Drop Zone */}
            <div
              className={`animate-fade-in stagger-1 relative rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer overflow-hidden ${
                dragActive
                  ? "border-purple-500/60 bg-purple-500/[0.06]"
                  : file || isBulk
                  ? "border-emerald-500/30 bg-emerald-500/[0.04]"
                  : "border-white/[0.08] hover:border-white/[0.15] bg-white/[0.02] hover:bg-white/[0.03]"
              }`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                handleFilesSelected(e.dataTransfer.files);
              }}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="video/*,image/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  const selected = e.target.files;
                  if (selected && selected.length > 0) handleFilesSelected(selected);
                }}
              />

              <div className="px-6 sm:px-8 py-12 sm:py-16 text-center">
                {file ? (
                  <div>
                    <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 mb-5">
                      <svg className="w-6 h-6 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                      </svg>
                    </div>
                    <p className="text-[17px] font-semibold tracking-tight text-emerald-300 mb-1">
                      {file.name}
                    </p>
                    <p className="text-[13px] text-white/30">
                      {(file.size / 1024 / 1024).toFixed(1)} MB · {file.type}
                    </p>
                    <p className="text-[12px] text-white/20 mt-3">Click to change</p>
                  </div>
                ) : isBulk ? (
                  <div>
                    <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 mb-5">
                      <span className="text-2xl">📦</span>
                    </div>
                    <p className="text-[17px] font-semibold tracking-tight text-emerald-300 mb-1">
                      {bulkFiles.length} files selected
                    </p>
                    <p className="text-[12px] text-white/20 mt-3">Click to change</p>
                  </div>
                ) : (
                  <div>
                    <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/[0.04] border border-white/[0.08] mb-5">
                      <svg className="w-6 h-6 text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                      </svg>
                    </div>
                    <p className="text-[17px] font-medium tracking-tight text-white/70 mb-1">
                      Drop your video{isBulk ? "s" : ""} here
                    </p>
                    <p className="text-[13px] text-white/25">
                      or click to browse · MP4, MOV, WebM up to 500MB · Multiple files supported
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Video Preview (single file mode) */}
            {videoPreviewUrl && !isBulk && (
              <div className="animate-fade-in rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 overflow-hidden">
                <video
                  ref={videoPreviewRef}
                  src={videoPreviewUrl}
                  className="w-full max-h-[300px] rounded-xl object-contain bg-black"
                  controls
                  muted
                  preload="metadata"
                />
                <div className="flex items-center justify-between mt-3 px-1">
                  <span className="text-[12px] text-white/25">Preview</span>
                  <span className="text-[12px] text-white/25">{file?.type || "video"}</span>
                </div>
              </div>
            )}

            {/* Bulk File List */}
            {isBulk && (
              <div className="animate-fade-in stagger-1 space-y-2">
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-[13px] font-medium text-white/50 tracking-tight">
                    Files ({bulkFiles.length})
                  </label>
                </div>
                {bulkFiles.map((qf, idx) => (
                  <div
                    key={qf.id}
                    className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-[13px] font-mono text-white/20 w-6 text-right flex-shrink-0">{idx + 1}</span>
                        <div className="min-w-0">
                          <p className="text-[14px] font-medium truncate">{qf.file.name}</p>
                          <p className="text-[12px] text-white/25">{(qf.file.size / 1024 / 1024).toFixed(1)} MB</p>
                        </div>
                      </div>
                      {qf.status !== "pending" && (
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {qf.status === "uploading" || qf.status === "publishing" ? (
                            <div className="w-4 h-4 border-2 border-purple-400/30 border-t-purple-400 rounded-full animate-spin" />
                          ) : qf.status === "done" ? (
                            <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                            </svg>
                          ) : (
                            <svg className="w-4 h-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          )}
                        </div>
                      )}
                    </div>
                    {/* Individual caption */}
                    <input
                      type="text"
                      value={qf.caption}
                      onChange={(e) => {
                        setBulkFiles((prev) =>
                          prev.map((f) =>
                            f.id === qf.id ? { ...f, caption: e.target.value } : f
                          )
                        );
                      }}
                      placeholder="Caption for this file (optional)..."
                      className="input !rounded-lg !text-[13px] !py-2"
                      disabled={qf.status !== "pending"}
                    />
                    {/* Progress bar */}
                    {qf.progress > 0 && qf.status !== "pending" && (
                      <div className="h-1 rounded-full bg-white/[0.06] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            qf.status === "error" ? "bg-red-400" : qf.status === "done" ? "bg-emerald-400" : "bg-purple-400"
                          }`}
                          style={{ width: `${qf.progress}%` }}
                        />
                      </div>
                    )}
                    {qf.error && (
                      <p className="text-[12px] text-red-400/80">{qf.error}</p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Caption */}
            <div className="animate-fade-in stagger-2">
              <div className="flex items-center justify-between mb-2.5">
                <label className="block text-[13px] font-medium text-white/50 tracking-tight">
                  {isBulk ? "Default Caption" : "Caption"}
                </label>
                {/* Caption AI Button */}
                <div className="flex items-center gap-2">
                  <select
                    value={captionTone}
                    onChange={(e) => setCaptionTone(e.target.value)}
                    className="text-[12px] text-white/40 bg-transparent border border-white/[0.06] rounded-lg px-2 py-1 outline-none min-h-[32px]"
                  >
                    <option value="casual">Casual</option>
                    <option value="professional">Professional</option>
                    <option value="funny">Funny</option>
                    <option value="motivational">Motivational</option>
                  </select>
                  <button
                    onClick={generateCaption}
                    disabled={generatingCaption}
                    className="flex items-center gap-1.5 text-[13px] font-medium text-purple-400 hover:text-purple-300 transition-colors px-3 py-1.5 rounded-lg bg-purple-500/10 border border-purple-500/20 min-h-[44px]"
                  >
                    {generatingCaption ? (
                      <div className="w-3.5 h-3.5 border-2 border-purple-400/30 border-t-purple-400 rounded-full animate-spin" />
                    ) : (
                      <span>✨</span>
                    )}
                    Generate Caption
                  </button>
                </div>
              </div>
              <textarea
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Write your caption..."
                className="input min-h-[120px] sm:min-h-[140px] resize-y !rounded-xl"
              />
              <div className="flex items-center gap-3 mt-2 flex-wrap">
                <p className="text-[12px] text-white/20">{caption.length} characters</p>
                {caption.length > 0 && (
                  <div className="flex items-center gap-2">
                    {[
                      { name: "YT", max: 5000, color: "text-red-400" },
                      { name: "IG", max: 2200, color: "text-pink-400" },
                      { name: "TT", max: 2200, color: "text-cyan-400" },
                    ].map((p) => (
                      <span
                        key={p.name}
                        className={`text-[11px] font-mono ${
                          caption.length > p.max ? "text-red-400" : "text-white/20"
                        }`}
                      >
                        {p.name}: {Math.max(0, p.max - caption.length)}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Hashtags */}
            <div className="animate-fade-in stagger-2">
              <label className="block text-[13px] font-medium text-white/50 mb-2.5 tracking-tight">
                Hashtags
              </label>
              <div className="flex flex-wrap gap-2 mb-2.5">
                {hashtags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-500/10 border border-purple-500/20 text-[13px] text-purple-300 font-medium"
                  >
                    #{tag}
                    <button
                      onClick={() => removeHashtag(tag)}
                      className="text-purple-400/50 hover:text-purple-300 transition-colors min-w-[24px] min-h-[24px] flex items-center justify-center"
                    >
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={hashtagInput}
                  onChange={(e) => setHashtagInput(e.target.value.replace(/\s/g, ""))}
                  onKeyDown={(e) => {
                    if ((e.key === "Enter" || e.key === ",") && hashtagInput.trim()) {
                      e.preventDefault();
                      addHashtag(hashtagInput);
                    }
                  }}
                  placeholder="Type and press Enter..."
                  className="input !rounded-xl flex-1 !text-[14px]"
                />
                {hashtagInput && (
                  <button
                    onClick={() => addHashtag(hashtagInput)}
                    className="btn-secondary !rounded-xl !text-[13px] !px-4 min-h-[44px]"
                  >
                    Add
                  </button>
                )}
              </div>
              <p className="text-[12px] text-white/20 mt-2">
                {hashtags.length}/30 · Press Enter or comma to add
              </p>
            </div>

            {/* Platform Selection */}
            <div className="animate-fade-in stagger-3">
              <label className="block text-[13px] font-medium text-white/50 mb-3 tracking-tight">
                Platforms
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                {platformOptions.map((p) => {
                  const isConnected = connectedPlatforms.has(p.key);
                  return (
                    <button
                      key={p.key}
                      onClick={() => {
                        if (!isConnected) return;
                        setPlatforms((prev) => ({
                          ...prev,
                          [p.key]: !prev[p.key],
                        }));
                      }}
                      className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border transition-all duration-200 min-h-[44px] ${
                        !isConnected
                          ? "border-white/[0.04] bg-white/[0.01] text-white/15 cursor-not-allowed opacity-50"
                          : platforms[p.key]
                          ? "border-purple-500/30 bg-purple-500/[0.08] text-white"
                          : "border-white/[0.06] bg-white/[0.02] text-white/30 hover:text-white/50 hover:border-white/[0.1]"
                      }`}
                      title={
                        !isConnected
                          ? `${p.name} not connected — connect it from the Dashboard`
                          : undefined
                      }
                    >
                      <span className={platforms[p.key] && isConnected ? "text-purple-400" : "text-white/20"}>
                        {p.icon}
                      </span>
                      <span className="text-[14px] font-medium tracking-tight">{p.name}</span>
                      {!isConnected && <span className="text-[10px] text-white/20 ml-1">●</span>}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Schedule Toggle */}
            <div className="animate-fade-in stagger-4">
              <div className="flex items-center justify-between min-h-[44px]">
                <label className="block text-[13px] font-medium text-white/50 tracking-tight">
                  Schedule for later
                </label>
                <button
                  onClick={() => setScheduleMode(!scheduleMode)}
                  className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${
                    scheduleMode ? "bg-purple-600" : "bg-white/10"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform duration-200 ${
                      scheduleMode ? "translate-x-5" : ""
                    }`}
                  />
                </button>
              </div>
              {scheduleMode && (
                <div className="mt-3">
                  <input
                    type="datetime-local"
                    value={scheduledFor}
                    onChange={(e) => setScheduledFor(e.target.value)}
                    className="input !rounded-xl"
                    min={new Date().toISOString().slice(0, 16)}
                  />
                  <p className="text-[12px] text-white/20 mt-2">
                    Post will be automatically published at this time.
                  </p>
                </div>
              )}
            </div>

            {/* Publish Button */}
            <div className="animate-fade-in stagger-5 pt-4">
              {isBulk ? (
                <button
                  onClick={handleBulkBloom}
                  disabled={
                    bulkFiles.length === 0 ||
                    selectedPlatforms.length === 0 ||
                    bulkInProgress ||
                    (scheduleMode && !scheduledFor)
                  }
                  className={`w-full py-4 rounded-2xl font-semibold text-[17px] tracking-tight transition-all duration-300 ${
                    bulkFiles.length === 0 ||
                    selectedPlatforms.length === 0 ||
                    bulkInProgress ||
                    (scheduleMode && !scheduledFor)
                      ? "bg-white/[0.04] text-white/20 cursor-not-allowed border border-white/[0.06]"
                      : "bg-gradient-to-r from-purple-600 to-violet-600 text-white glow hover:shadow-[0_4px_40px_rgba(168,85,247,0.4)] hover:scale-[1.01] active:scale-[0.99]"
                  }`}
                >
                  {bulkInProgress
                    ? "Blooming..."
                    : `🌸 Bloom All ${bulkFiles.length} files to ${selectedPlatforms.length} platform${selectedPlatforms.length !== 1 ? "s" : ""}`}
                </button>
              ) : (
                <button
                  onClick={handleUploadAndPublish}
                  disabled={
                    !file ||
                    selectedPlatforms.length === 0 ||
                    uploading ||
                    publishing ||
                    (scheduleMode && !scheduledFor)
                  }
                  className={`w-full py-4 rounded-2xl font-semibold text-[17px] tracking-tight transition-all duration-300 ${
                    !file ||
                    selectedPlatforms.length === 0 ||
                    uploading ||
                    publishing ||
                    (scheduleMode && !scheduledFor)
                      ? "bg-white/[0.04] text-white/20 cursor-not-allowed border border-white/[0.06]"
                      : "bg-gradient-to-r from-purple-600 to-violet-600 text-white glow hover:shadow-[0_4px_40px_rgba(168,85,247,0.4)] hover:scale-[1.01] active:scale-[0.99]"
                  }`}
                >
                  {uploading
                    ? "Uploading..."
                    : publishing
                    ? scheduleMode
                      ? "Scheduling..."
                      : "Blooming across platforms..."
                    : scheduleMode
                    ? `Schedule to ${selectedPlatforms.length} platform${selectedPlatforms.length !== 1 ? "s" : ""}`
                    : `Bloom to ${selectedPlatforms.length} platform${selectedPlatforms.length !== 1 ? "s" : ""}`}
                </button>
              )}
            </div>
          </>
        ) : (
          /* Results */
          <div className="animate-fade-in space-y-6 py-8">
            <div className="text-center mb-10">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-purple-500/10 border border-purple-500/20 mb-5">
                <span className="text-3xl">{scheduleMode ? "📅" : "🌸"}</span>
              </div>
              <h2 className="text-[24px] font-bold tracking-tight mb-2">
                {scheduleMode ? "Scheduled!" : isBulk ? "Bulk Upload Complete!" : "Results"}
              </h2>
              <p className="text-[15px] text-white/40">
                {scheduleMode
                  ? `Your post${isBulk ? "s" : ""} will bloom on ${new Date(scheduledFor).toLocaleString()}`
                  : isBulk
                  ? `${bulkFiles.filter((f) => f.status === "done").length} of ${bulkFiles.length} files published.`
                  : "Here\u0027s how your content bloomed."}
              </p>
            </div>

            {/* Single result */}
            {!isBulk && result?.publishResults && (
              <div className="space-y-3">
                {result.publishResults.map((r, i) => (
                  <div
                    key={i}
                    className={`rounded-2xl p-5 border transition-all ${
                      r.success
                        ? "border-emerald-500/20 bg-emerald-500/[0.05]"
                        : "border-red-500/20 bg-red-500/[0.05]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            r.success ? "bg-emerald-500/20" : "bg-red-500/20"
                          }`}
                        >
                          {r.success ? (
                            <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                            </svg>
                          ) : (
                            <svg className="w-4 h-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          )}
                        </div>
                        <span className="text-[15px] font-medium">{r.platform}</span>
                      </div>
                      {r.url && (
                        <a
                          href={r.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[13px] font-medium text-purple-400 hover:text-purple-300 transition-colors"
                        >
                          View →
                        </a>
                      )}
                    </div>
                    {r.error && (
                      <p className="text-[13px] text-red-400/80 mt-2 ml-11">{r.error}</p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Bulk results */}
            {isBulk && (
              <div className="space-y-2">
                {bulkFiles.map((qf, idx) => (
                  <div
                    key={qf.id}
                    className={`rounded-xl border p-4 flex items-center gap-3 ${
                      qf.status === "done"
                        ? "border-emerald-500/20 bg-emerald-500/[0.04]"
                        : qf.status === "error"
                        ? "border-red-500/20 bg-red-500/[0.04]"
                        : "border-white/[0.06] bg-white/[0.02]"
                    }`}
                  >
                    <span className="text-[13px] font-mono text-white/20 w-6 text-right flex-shrink-0">{idx + 1}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-[14px] font-medium truncate">{qf.file.name}</p>
                      {qf.error && <p className="text-[12px] text-red-400/70">{qf.error}</p>}
                    </div>
                    {qf.status === "done" ? (
                      <svg className="w-5 h-5 text-emerald-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5 text-red-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center justify-center gap-4 pt-6 flex-wrap">
              <button
                onClick={() => {
                  setFile(null);
                  setCaption("");
                  setHashtags([]);
                  setResult(null);
                  setBulkFiles([]);
                }}
                className="btn-secondary min-h-[44px]"
              >
                Upload another
              </button>
              <Link href="/dashboard" className="btn-secondary min-h-[44px]">
                Back to Dashboard
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
