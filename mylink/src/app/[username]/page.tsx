"use client";

import React, { useState, useEffect } from "react";
import { UserProfile, LinkBlock } from "@/types/mylink";
import { getStoredState, recordPageView } from "@/lib/storage";
import { getLinksFromFirebase, subscribeToLinksFromFirebase } from "@/lib/firebaseLinks";
import PublicProfileView from "@/components/PublicProfileView";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";

export default function UserProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    const state = getStoredState();
    recordPageView();
    setProfile(state.profile);

    setIsSyncing(true);
    const unsubscribe = subscribeToLinksFromFirebase(
      (firebaseLinks: LinkBlock[]) => {
        setIsSyncing(true);
        if (firebaseLinks.length > 0) {
          setProfile((prev) => ({
            ...(prev || state.profile),
            blocks: firebaseLinks,
          }));
        }
        setIsLoaded(true);
        setTimeout(() => setIsSyncing(false), 500);
      },
      async (err: unknown) => {
        console.warn("Failed to subscribe to Firebase links:", err);
        try {
          const firebaseLinks = await getLinksFromFirebase();
          if (firebaseLinks.length > 0) {
            setProfile((prev) => ({
              ...(prev || state.profile),
              blocks: firebaseLinks,
            }));
          }
        } finally {
          setIsLoaded(true);
          setIsSyncing(false);
        }
      }
    );

    if (!unsubscribe) {
      getLinksFromFirebase()
        .then((links) => {
          if (links.length > 0) {
            setProfile((prev) => ({
              ...(prev || state.profile),
              blocks: links,
            }));
          }
        })
        .finally(() => setIsLoaded(true));
    }

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  if (!isLoaded || !profile) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-semibold text-slate-400">프로필 정보를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans flex flex-col">
      <div className="bg-slate-900 border-b border-slate-800 px-4 py-2 flex items-center justify-between z-40 text-xs">
        <Link href="/" className="flex items-center gap-1 text-slate-400 hover:text-white transition">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>MyLink 홈으로 이동</span>
        </Link>
        <div className="flex items-center gap-2">
          {isSyncing && (
            <span className="flex items-center gap-1 text-amber-300 font-mono text-[11px] bg-amber-950/70 border border-amber-800/70 px-2 py-0.5 rounded animate-pulse">
              <Loader2 className="w-3 h-3 animate-spin text-amber-400" />
              <span>갱신 중...</span>
            </span>
          )}
          <span className="text-slate-500 font-mono">@{profile.username}</span>
        </div>
      </div>

      <div className="flex-1 flex justify-center">
        <PublicProfileView profile={profile} />
      </div>
    </div>
  );
}
