"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  History,
  FileText,
  ChevronDown,
  Copy,
  Check,
  X,
  Plus,
  LogIn,
  Mail,
  AlertCircle,
  Trash2,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/components/theme/ThemeProvider";
import type { HistoryItem } from "@/types/api";

function MiniDataTile({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-[22px] p-4 flex flex-col gap-0.5 border bg-[#F2F2F7] dark:bg-white/5 border-black/[0.01] dark:border-white/5 transition-colors">
      <span className="text-[10px] font-black text-[#8E8E93] uppercase tracking-widest">{label}</span>
      <span className="text-[16px] font-black">{value}</span>
    </div>
  );
}

export default function DashboardPage() {
  const { user, isLoading, isAnonymous, signInWithGoogle } = useAuth();
  const { isDark } = useTheme();
  const router = useRouter();

  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [confirmRecentDeleteId, setConfirmRecentDeleteId] = useState<string | null>(null);
  const [confirmHistoryDeleteId, setConfirmHistoryDeleteId] = useState<string | null>(null);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);
  const [copiedRecentId, setCopiedRecentId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  // Redirect if somehow not authed after loading
  useEffect(() => {
    if (!isLoading && !user) router.replace("/");
  }, [user, isLoading, router]);

  useEffect(() => {
    if (!user || isAnonymous) return;
    setHistoryLoading(true);
    fetch("/api/history")
      .then((r) => r.json())
      .then((data) => setHistory(data.batches ?? []))
      .catch(() => setError("Failed to load history."))
      .finally(() => setHistoryLoading(false));
  }, [user, isAnonymous]);

  const handleDelete = async (batchId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setDeletingId(batchId);
    try {
      const res = await fetch(`/api/batches/${batchId}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setHistory((prev) => prev.map((item) => (
        item.id === batchId ? { ...item, is_deleted: true } : item
      )));
      if (expandedId === batchId) setExpandedId(null);
      if (confirmRecentDeleteId === batchId) setConfirmRecentDeleteId(null);
      if (confirmHistoryDeleteId === batchId) setConfirmHistoryDeleteId(null);
    } catch {
      setError("Failed to delete session.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleRemoveHistory = async (batchId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setDeletingId(batchId);
    try {
      const res = await fetch(`/api/batches/${batchId}?purge=true`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setHistory((prev) => prev.filter((item) => item.id !== batchId));
      if (expandedId === batchId) setExpandedId(null);
      if (confirmRemoveId === batchId) setConfirmRemoveId(null);
      if (confirmRecentDeleteId === batchId) setConfirmRecentDeleteId(null);
      if (confirmHistoryDeleteId === batchId) setConfirmHistoryDeleteId(null);
    } catch {
      setError("Failed to remove history item.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleDeleteAllHistory = async () => {
    setDeletingId("__all__");
    try {
      const res = await fetch("/api/history", { method: "DELETE" });
      if (!res.ok) throw new Error();
      setHistory([]);
      setExpandedId(null);
      setConfirmRecentDeleteId(null);
      setConfirmHistoryDeleteId(null);
      setConfirmRemoveId(null);
      setConfirmDeleteAll(false);
    } catch {
      setError("Failed to delete all history.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleCopyRecentLink = async (secureToken: string, itemId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const shareUrl = typeof window !== "undefined"
      ? `${window.location.origin}/p/${secureToken}`
      : `/p/${secureToken}`;

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedRecentId(itemId);
      setTimeout(() => setCopiedRecentId((current) => current === itemId ? null : current), 2000);
    } catch {
      setError("Failed to copy link.");
    }
  };

  const handleFiles = (files: File[]) => {    if (typeof window !== "undefined") {
      (window as Window & { __pendingFiles?: File[] }).__pendingFiles = files;
    }
    router.push("/configure");
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    if (files.length) handleFiles(files);
  };

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });

  const isExpired = (item: HistoryItem) =>
    !!item.expires_at && new Date(item.expires_at) < new Date();

  // Only non-deleted, non-expired sessions shown in Recent Sessions
  const activeSessions = history.filter((item) => !item.is_deleted && !isExpired(item));

  if (isLoading || !user) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="h-full">
      {/* Error toast */}
      {error && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[200] w-full max-w-[360px] px-4">
          <div className="p-4 rounded-2xl flex items-center gap-3 shadow-2xl border backdrop-blur-xl bg-white dark:bg-red-900/20 border-black/5 dark:border-red-500/50">
            <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
            <p className="text-[13px] font-bold flex-1">{error}</p>
            <button onClick={() => setError("")}><X className="w-4 h-4 text-black/20 dark:text-white/20" /></button>
          </div>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-8">
        {/*  Left: Upload + Recent Sessions  */}
        <div className="flex-1 space-y-8">
          {/* Upload Zone */}
          <div
            onClick={() => document.getElementById("dashFileInput")?.click()}
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            className="relative rounded-[32px] p-16 border-2 border-dashed flex flex-col justify-center items-center gap-6 transition-all active:scale-[0.98] cursor-pointer group bg-white dark:bg-[#1C1C1E] border-blue-600/20 dark:border-white/10 hover:bg-white/50 dark:hover:bg-white/[0.02]"
          >
            <div className="w-20 h-20 bg-blue-600 rounded-[24px] flex items-center justify-center text-white shadow-2xl shadow-blue-500/40 group-hover:scale-110 transition-transform">
              <Plus className="w-10 h-10" strokeWidth={3} />
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-3xl font-black tracking-tight">Upload Documents</h3>
              <p className="text-[15px] text-[#8E8E93] font-medium leading-relaxed max-w-xs">
                Drag and drop your PDF, image, or DOCX files to create a secure print link.
              </p>
            </div>
            <input
              id="dashFileInput"
              type="file"
              multiple
              accept=".pdf,.jpg,.jpeg,.png,.webp,.docx"
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.length) {
                  handleFiles(Array.from(e.target.files));
                  e.target.value = "";
                }
              }}
            />
          </div>

          {/* Recent Sessions (horizontal scroll of history cards on mobile / grid on desktop) */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 px-2">
              <History className="w-5 h-5 text-blue-600" />
              <h3 className="text-[17px] font-black tracking-tight uppercase">Recent Sessions</h3>
            </div>

            <div className="rounded-[32px] p-4 border shadow-sm transition-colors bg-white dark:bg-[#1C1C1E] border-black/[0.04] dark:border-white/5">
              {isAnonymous ? (
                <div className="py-12 text-center flex flex-col items-center gap-4">
                  <div className="w-16 h-16 rounded-full flex items-center justify-center bg-[#F2F2F7] dark:bg-white/5">
                    <History className="w-8 h-8 text-black/10 dark:text-white/20" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[15px] font-bold">No active sessions</p>
                    <p className="text-[13px] text-[#8E8E93]">Sign in to track sessions across devices.</p>
                  </div>
                </div>
              ) : historyLoading ? (
                <div className="py-12 flex justify-center">
                  <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : activeSessions.length === 0 ? (
                <div className="py-12 text-center flex flex-col items-center gap-4">
                  <div className="w-16 h-16 rounded-full flex items-center justify-center bg-[#F2F2F7] dark:bg-white/5">
                    <History className="w-8 h-8 text-black/10 dark:text-white/20" />
                  </div>
                  <p className="text-[15px] font-bold">No Active Print Sessions</p>
                  <p className="text-[13px] text-[#8E8E93] leading-relaxed max-w-[260px]">Your generated print links and document batches will appear here once you upload files.</p>
                </div>
              ) : (
                <div className="divide-y divide-black/[0.04] dark:divide-white/[0.04]">
                  {activeSessions.map((item) => (
                    <div key={item.id} className="flex items-center gap-2 px-2 py-3 rounded-2xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors group">
                      <div className="flex items-center gap-4 flex-1 min-w-0">
                        <div className="w-10 h-10 rounded-full flex items-center justify-center bg-white dark:bg-white/10 shadow-sm flex-shrink-0">
                          <FileText className="w-5 h-5 text-blue-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[15px] font-bold truncate">{item.doc_names?.[0] ?? "Batch"}</p>
                          <p className="text-[11px] font-bold uppercase tracking-tighter text-[#8E8E93]">
                            {item.is_deleted ? "DELETED" : isExpired(item) ? "EXPIRED" : "ACTIVE"}
                          </p>
                        </div>
                      </div>
                      <div className="relative flex-shrink-0 group/copy">
                        <button
                          onClick={(e) => handleCopyRecentLink(item.secure_token, item.id, e)}
                          className="w-8 h-8 rounded-full flex items-center justify-center bg-white dark:bg-white/10 border border-black/[0.04] dark:border-white/10 shadow-sm text-[#8E8E93] hover:text-black/60 dark:hover:text-white/80 hover:bg-[#F2F2F7] dark:hover:bg-white/15 transition-all"
                        >
                          {copiedRecentId === item.id ? (
                            <Check className="w-4 h-4" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                        <div className="pointer-events-none absolute right-0 bottom-full mb-2 rounded-md bg-white dark:bg-[#1C1C1E] border border-black/5 dark:border-white/10 px-2.5 py-1 text-[11px] font-bold text-[#8E8E93] shadow-lg opacity-0 translate-y-1 transition-all duration-150 whitespace-nowrap group-hover/copy:opacity-100 group-hover/copy:translate-y-0">
                          {copiedRecentId === item.id ? "Copied" : "Copy Link"}
                        </div>
                      </div>
                      {confirmRecentDeleteId === item.id ? (
                        <div className="flex items-center gap-1 flex-shrink-0">
                          <button
                            onClick={(e) => handleDelete(item.id, e)}
                            disabled={deletingId === item.id}
                            className="h-8 px-3 rounded-full text-[11px] font-bold text-red-500 hover:bg-red-500/10 transition-colors disabled:opacity-30"
                          >
                            {deletingId === item.id ? "..." : "Sure?"}
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setConfirmRecentDeleteId(null);
                            }}
                            disabled={deletingId === item.id}
                            className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-black/20 dark:text-white/30 hover:bg-black/5 dark:hover:bg-white/5 transition-all active:scale-90 disabled:opacity-30"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setConfirmRecentDeleteId(item.id);
                            setConfirmHistoryDeleteId(null);
                            setConfirmRemoveId(null);
                          }}
                          disabled={deletingId === item.id}
                          className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-red-500/40 hover:text-red-500 hover:bg-red-500/10 transition-all active:scale-90 disabled:opacity-30"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/*  Right Sidebar  */}
          <div className="lg:w-[360px] lg:sticky lg:top-20 lg:self-start flex">
          {/* History / Sign-in panel */}
          <div className="relative rounded-[40px] border flex flex-col flex-1 min-h-[560px] lg:h-[720px] backdrop-blur-xl overflow-hidden shadow-sm transition-colors bg-white/50 dark:bg-white/5 border-black/[0.03] dark:border-white/10">
            <div className="flex-1 flex flex-col h-full relative">
              <div className="px-6 pt-8 pb-4 flex items-center justify-between flex-shrink-0">
                <h3 className="text-xl font-black uppercase tracking-tight">History</h3>
                {!isAnonymous && history.length > 0 && (
                  confirmDeleteAll ? (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={handleDeleteAllHistory}
                        disabled={deletingId === "__all__"}
                        className="h-8 px-3 rounded-full text-[11px] font-bold text-red-500 hover:bg-red-500/10 transition-colors disabled:opacity-30"
                      >
                        {deletingId === "__all__" ? "..." : "Sure?"}
                      </button>
                      <button
                        onClick={() => setConfirmDeleteAll(false)}
                        disabled={deletingId === "__all__"}
                        className="w-8 h-8 rounded-full flex items-center justify-center text-black/20 dark:text-white/30 hover:bg-black/5 dark:hover:bg-white/5 transition-all active:scale-90 disabled:opacity-30"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setConfirmDeleteAll(true);
                        setConfirmRecentDeleteId(null);
                        setConfirmHistoryDeleteId(null);
                        setConfirmRemoveId(null);
                      }}
                      className="h-8 px-3 rounded-full text-[11px] font-bold text-red-500/70 hover:text-red-500 hover:bg-red-500/10 transition-colors"
                    >
                      Delete All
                    </button>
                  )
                )}
              </div>

              {!isAnonymous ? (
                /* Signed-in: history list */
                <div className="flex-1 flex flex-col px-6 pb-6 relative overflow-hidden">
                  <div className="flex-1 space-y-3 pt-2 overflow-y-auto no-scrollbar">
                    {historyLoading ? (
                      <div className="flex justify-center pt-10">
                        <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                      </div>
                    ) : history.length === 0 ? (
                      <div className="flex flex-col items-center gap-3 pt-10 text-center">
                        <History className="w-8 h-8 text-black/10 dark:text-white/20" />
                        <p className="text-[13px] text-[#8E8E93] font-medium">No jobs yet</p>
                      </div>
                    ) : (
                      history.map((item) => (
                        <div key={item.id} className="rounded-[28px] overflow-hidden bg-[#D1D1D6]/40 dark:bg-white/10">
                          <button
                            onClick={() => {
                              setExpandedId(expandedId === item.id ? null : item.id);
                              if (expandedId === item.id) {
                                setConfirmRemoveId(null);
                                setConfirmHistoryDeleteId(null);
                              }
                            }}
                            className={`w-full h-[84px] flex items-center px-5 gap-4 cursor-pointer transition-all active:scale-[0.98] group ${expandedId === item.id ? "" : "hover:bg-[#D1D1D6]/30 dark:hover:bg-white/5"}`}
                          >
                            <div className="w-12 h-12 rounded-full flex items-center justify-center shadow-sm flex-shrink-0 bg-white dark:bg-white/10">
                              <FileText className="w-6 h-6 text-blue-600" />
                            </div>
                            <div className="flex-1 min-w-0 text-left">
                              <p className="text-[16px] font-bold truncate leading-tight">{item.doc_names?.[0] ?? "Batch"}</p>
                              <p className="text-[11px] text-[#8E8E93] font-bold uppercase tracking-tighter mt-0.5">
                                {item.is_deleted ? "DELETED" : isExpired(item) ? "EXPIRED" : "ACTIVE"}
                              </p>
                            </div>
                            <ChevronDown className={`w-5 h-5 text-black/20 dark:text-white/20 transition-transform duration-300 flex-shrink-0 ${expandedId === item.id ? "rotate-180" : ""}`} />
                          </button>
                          {expandedId === item.id && (
                            <div className="px-5 pb-5 space-y-2">
                              <div className="grid grid-cols-2 gap-2">
                                <div className="col-span-2 rounded-[22px] p-4 flex flex-col gap-1 border bg-[#F2F2F7] dark:bg-white/5 border-black/[0.01] dark:border-white/5 transition-colors">
                                  <span className="text-[10px] font-black text-[#8E8E93] uppercase tracking-widest">Documents</span>
                                  <div className="flex flex-col gap-0.5">
                                    {item.doc_names?.length ? item.doc_names.map((name, i) => (
                                      <span key={i} className="text-[14px] font-bold truncate">{name}</span>
                                    )) : <span className="text-[14px] font-bold">—</span>}
                                  </div>
                                </div>
                                <MiniDataTile
                                  label="Status"
                                  value={item.is_deleted ? "Deleted" : isExpired(item) ? "Expired" : "Active"}
                                />
                                <MiniDataTile label="Created" value={formatDate(item.created_at)} />
                                <MiniDataTile label="Expires" value={item.expires_at ? formatDate(item.expires_at) : "Never"} />
                                <MiniDataTile label="Burn After Print" value={item.auto_delete_on_print ? "Yes" : "No"} />
                              </div>
                              <button
                                onClick={() => {
                                  if (item.is_deleted || isExpired(item)) {
                                    if (confirmRemoveId === item.id) {
                                      handleRemoveHistory(item.id);
                                      return;
                                    }
                                    setConfirmHistoryDeleteId(null);
                                    setConfirmRemoveId(item.id);
                                    return;
                                  }
                                  if (confirmHistoryDeleteId === item.id) {
                                    handleDelete(item.id);
                                    return;
                                  }
                                  setConfirmRemoveId(null);
                                  setConfirmRecentDeleteId(null);
                                  setConfirmHistoryDeleteId(item.id);
                                }}
                                disabled={!!deletingId}
                                className="w-full h-10 rounded-2xl font-bold text-[13px] flex items-center justify-center gap-2 text-red-500 hover:bg-red-500/10 transition-all active:scale-95 disabled:opacity-40"
                              >
                                {deletingId === item.id
                                  ? <div className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
                                  : <><Trash2 className="w-4 h-4" /> {item.is_deleted || isExpired(item)
                                      ? confirmRemoveId === item.id
                                        ? "Sure you want to delete?"
                                        : "Remove from History"
                                      : confirmHistoryDeleteId === item.id
                                        ? "Sure you want to delete?"
                                        : "Delete"}</>}
                              </button>
                              {confirmHistoryDeleteId === item.id && !item.is_deleted && !isExpired(item) && (
                                <button
                                  onClick={() => setConfirmHistoryDeleteId(null)}
                                  className="w-full h-9 rounded-2xl font-bold text-[12px] text-[#8E8E93] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                                >
                                  Cancel
                                </button>
                              )}
                              {confirmRemoveId === item.id && (item.is_deleted || isExpired(item)) && (
                                <button
                                  onClick={() => setConfirmRemoveId(null)}
                                  className="w-full h-9 rounded-2xl font-bold text-[12px] text-[#8E8E93] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                                >
                                  Cancel
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ) : (
                /* Guest: sign-in prompt */
                <div className="flex-1 flex flex-col justify-center items-center text-center space-y-6 px-8">
                  <div className="w-20 h-20 rounded-[28px] shadow-sm flex items-center justify-center bg-white dark:bg-white/10">
                    <LogIn className="w-10 h-10 text-blue-600" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-[20px] font-black leading-tight">Print History</p>
                    <p className="text-[13px] text-[#8E8E93] font-medium leading-relaxed">
                      Sign in to view your previous documents, print sessions, and activity across devices.
                    </p>
                  </div>
                  <div className="w-full space-y-3">
                    <button
                      onClick={signInWithGoogle}
                      className="w-full h-14 rounded-[16px] flex items-center justify-center gap-3 border shadow-sm transition-all active:scale-[0.98] bg-white dark:bg-white/10 border-black/[0.05] dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/15"
                    >
                      <svg className="w-5 h-5" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                      </svg>
                      <span className="text-[14px] font-bold">Sign in with Google</span>
                    </button>
                    <button
                      className="w-full h-14 rounded-[16px] flex items-center justify-center gap-3 border shadow-sm transition-all active:scale-[0.98] bg-white dark:bg-white/10 border-black/[0.05] dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/15"
                    >
                      <span className="w-5 h-5 flex items-center justify-center">
                        <Mail className="w-5 h-5 text-[#EA4335]" />
                      </span>
                      <span className="text-[14px] font-bold">Continue with Email</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
