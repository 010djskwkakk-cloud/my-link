"use client";

import React, { useState, useEffect } from "react";
import { UserProfile } from "@/types/mylink";
import { getStoredState, recordPageView } from "@/lib/storage";
import { getLinksFromFirebase } from "@/lib/firebaseLinks";
import PublicProfileView from "@/components/PublicProfileView";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function UserProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      const state = getStoredState();
      recordPageView();

      try {
        const firebaseLinks = await getLinksFromFirebase();
        if (firebaseLinks.length > 0) {
          setProfile({ ...state.profile, blocks: firebaseLinks });
        } else {
          setProfile(state.profile);
        }
      } catch (err) {
        console.warn("Failed to fetch Firebase links:", err);
        setProfile(state.profile);
      } finally {
        setIsLoaded(true);
      }
    }

    loadProfile();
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
        <span className="text-slate-500 font-mono">@{profile.username}</span>
      </div>

      <div className="flex-1 flex justify-center">
        <PublicProfileView profile={profile} />
      </div>
    </div>
  );
}
