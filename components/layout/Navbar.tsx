"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LogOut,
  LogIn,
  Moon,
  Sun,
  UserCircle2,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/components/theme/ThemeProvider";
import { useEffect, useMemo, useState } from "react";

export function Navbar() {
  const { user, isAnonymous, signInWithGoogle, signOut } = useAuth();
  const { isDark, toggle } = useTheme();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const identityData = user?.identities?.[0]?.identity_data as Record<string, unknown> | undefined;

  const metadataName = typeof user?.user_metadata?.full_name === "string"
    ? user.user_metadata.full_name
    : typeof user?.user_metadata?.name === "string"
    ? user.user_metadata.name
    : null;

  const identityName = typeof identityData?.full_name === "string"
    ? identityData.full_name
    : typeof identityData?.name === "string"
    ? identityData.name
    : null;

  const handleSignOut = async () => {
    await signOut();
    setOpen(false);
  };

  const handleSignIn = async () => {
    await signInWithGoogle();
    setOpen(false);
  };

  const displayName = metadataName
    ?? identityName
    ?? user?.email?.split("@")[0]
    ?? "Guest";

  const displayEmail = isAnonymous
    ? "Not signed in"
    : (user?.email ?? "");

  const avatarCandidates = useMemo(() => {
    const candidates = [
      user?.user_metadata?.avatar_url,
      user?.user_metadata?.picture,
      user?.user_metadata?.photo_url,
      identityData?.avatar_url,
      identityData?.picture,
      identityData?.photo_url,
    ];

    return candidates
      .filter((value): value is string => typeof value === "string" && value.trim().length > 0)
      .map((value) => value.trim())
      .filter((value, index, array) => array.indexOf(value) === index);
  }, [identityData, user?.user_metadata]);

  const [avatarIndex, setAvatarIndex] = useState(0);

  useEffect(() => {
    setAvatarIndex(0);
  }, [avatarCandidates]);

  const avatarUrl = avatarCandidates[avatarIndex] ?? null;

  const initials = (displayName || "G")
    .split(" ")
    .map((part: string) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <nav className="h-16 px-6 sticky top-0 z-[100] flex justify-between items-center print:hidden">
      <Link href="/dashboard" className="flex items-center gap-2.5">
        <img
          src="https://res.cloudinary.com/dlpskz98w/image/upload/v1773138794/newlogobg_a8hups.png"
          alt="SecurePrints"
          className="w-9 h-9 rounded-[10px] object-cover shadow-lg"
        />
        <div className="flex flex-col -space-y-1">
          <span className="text-[17px] font-bold tracking-tight">SecurePrints</span>
        </div>
      </Link>

      <div className="relative">
        <button
          onClick={() => setOpen((p) => !p)}
          className="w-10 h-10 rounded-full flex items-center justify-center overflow-hidden transition-all active:scale-90 bg-white dark:bg-white/10 shadow-sm border border-black/[0.05] dark:border-white/10"
        >
          {!isAnonymous && avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatarUrl}
              alt={displayName}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
              onError={() => setAvatarIndex((current) => current + 1)}
            />
          ) : !isAnonymous ? (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-500 to-blue-600 text-white text-[12px] font-black">
              {initials}
            </div>
          ) : (
            <UserCircle2
              className="w-6 h-6 text-black/20 dark:text-white/20"
            />
          )}
        </button>

        {open && (
          <>
            <div className="fixed inset-0 z-[110]" onClick={() => setOpen(false)} />
            <div className="absolute right-0 mt-3 w-64 rounded-3xl p-2 shadow-2xl z-[120] border transition-colors origin-top-right bg-white dark:bg-[#1C1C1E] border-black/[0.05] dark:border-white/10 animate-zoom-in-95">
              {/* User info */}
              <div className="px-4 py-3 border-b border-black/[0.05] dark:border-white/[0.05] mb-1 flex items-center gap-3">
                <div className="w-11 h-11 rounded-full overflow-hidden flex items-center justify-center flex-shrink-0 bg-[#F2F2F7] dark:bg-white/10 border border-black/[0.04] dark:border-white/10">
                  {!isAnonymous && avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={avatarUrl}
                      alt={displayName}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                      onError={() => setAvatarIndex((current) => current + 1)}
                    />
                  ) : !isAnonymous ? (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-500 to-blue-600 text-white text-[13px] font-black">
                      {initials}
                    </div>
                  ) : (
                    <UserCircle2 className="w-6 h-6 text-black/20 dark:text-white/20" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-bold truncate">{isAnonymous ? "Guest User" : displayName}</p>
                  <p className="text-[11px] text-[#8E8E93] font-medium truncate">{displayEmail}</p>
                </div>
              </div>

              <div className="space-y-0.5">
                {/* Dark mode toggle */}
                <button
                  onClick={toggle}
                  className="w-full flex items-center justify-between px-4 py-3 rounded-[18px] border transition-all bg-[#F6F6F7] dark:bg-white/[0.06] border-black/[0.04] dark:border-white/10 hover:bg-[#EFEFF1] dark:hover:bg-white/[0.1]"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center bg-white dark:bg-white/10 border border-black/[0.04] dark:border-white/10 text-[#8E8E93]">
                      {isDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                    </div>
                    <span className="text-[14px] font-bold">Dark Mode</span>
                  </div>
                  <div className={`w-11 h-6 rounded-full relative transition-colors ${isDark ? "bg-blue-600" : "bg-black/10 dark:bg-white/10"}`}>
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-all ${isDark ? "left-6" : "left-1"}`} />
                  </div>
                </button>

              

                <div className="h-px mx-4 my-1 bg-black/[0.05] dark:bg-white/[0.05]" />

                {isAnonymous ? (
                  <button
                    onClick={handleSignIn}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-[18px] border text-blue-600 transition-all bg-blue-50/80 dark:bg-blue-500/10 border-blue-100 dark:border-blue-500/20 hover:bg-blue-100/80 dark:hover:bg-blue-500/15"
                  >
                    <div className="w-9 h-9 rounded-full flex items-center justify-center bg-white/80 dark:bg-white/10 border border-blue-100 dark:border-blue-500/20">
                      <LogIn className="w-4 h-4" />
                    </div>
                    <span className="text-[14px] font-bold">Sign In</span>
                  </button>
                ) : (
                  <button
                    onClick={handleSignOut}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-[18px] border text-red-500 transition-all bg-red-50/80 dark:bg-red-500/10 border-red-100 dark:border-red-500/20 hover:bg-red-100/80 dark:hover:bg-red-500/15"
                  >
                    <div className="w-9 h-9 rounded-full flex items-center justify-center bg-white/80 dark:bg-white/10 border border-red-100 dark:border-red-500/20">
                      <LogOut className="w-4 h-4" />
                    </div>
                    <span className="text-[14px] font-bold">Sign Out</span>
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </nav>
  );
}
