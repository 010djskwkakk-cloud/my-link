"use client";

import React, { useState, useEffect } from "react";
import { UserProfile, LinkBlock } from "@/types/mylink";
import { getStoredState, recordPageView, saveStoredProfile } from "@/lib/storage";
import { addLinkToFirebase, getLinksFromFirebase, subscribeToLinksFromFirebase, sortByCreatedAtDesc } from "@/lib/firebaseLinks";
import PublicProfileView from "@/components/PublicProfileView";
import AdminDashboard from "@/components/AdminDashboard";
import AddLinkModal from "@/components/AddLinkModal";
import { Sliders, Eye, Link2, Plus, Cloud, Loader2, Check } from "lucide-react";

export default function Home() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [viewMode, setViewMode] = useState<"public" | "dashboard">("public");
  const [isLoaded, setIsLoaded] = useState(false);
  const [isGlobalAddModalOpen, setIsGlobalAddModalOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    const state = getStoredState();
    recordPageView();
    setProfile(state.profile);

    // 1. Firestore (users/anonymous/links) 실시간 구독 (createdAt 기준 최신순 자동 정렬 및 갱신)
    setIsSyncing(true);
    const unsubscribe = subscribeToLinksFromFirebase(
      (firebaseLinks) => {
        setIsSyncing(true);
        setProfile((prev) => {
          const currentProfile = prev || state.profile;
          const updatedBlocks = firebaseLinks.length > 0 ? firebaseLinks : currentProfile.blocks;
          const mergedProfile = { ...currentProfile, blocks: updatedBlocks };
          saveStoredProfile(mergedProfile);
          return mergedProfile;
        });
        setIsLoaded(true);
        setTimeout(() => setIsSyncing(false), 600);
      },
      async (err) => {
        console.warn("Firebase links subscription fallback:", err);
        try {
          const firebaseLinks = await getLinksFromFirebase();
          if (firebaseLinks.length > 0) {
            setProfile((prev) => {
              const currentProfile = prev || state.profile;
              const merged = { ...currentProfile, blocks: firebaseLinks };
              saveStoredProfile(merged);
              return merged;
            });
          }
        } catch (fetchErr) {
          console.error("Firestore getLinks error:", fetchErr);
        } finally {
          setIsLoaded(true);
          setIsSyncing(false);
        }
      }
    );

    // 구독 함수가 반환되지 않은 경우(DB 미초기화 등) 수동 조회로 fallback
    if (!unsubscribe) {
      getLinksFromFirebase()
        .then((links) => {
          if (links.length > 0) {
            setProfile((prev) => {
              const current = prev || state.profile;
              const merged = { ...current, blocks: links };
              saveStoredProfile(merged);
              return merged;
            });
          }
        })
        .finally(() => {
          setIsLoaded(true);
          setIsSyncing(false);
        });
    }

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);

  const handleAddBlockGlobal = async (newBlock: LinkBlock) => {
    if (!profile) return;
    setIsSyncing(true);
    const now = new Date().toISOString();
    const blockWithMeta: LinkBlock = {
      ...newBlock,
      order: profile.blocks.length + 1,
      createdAt: newBlock.createdAt || now,
      updatedAt: now,
    };

    // 1. Firebase (users/anonymous/links)에 저장
    try {
      await addLinkToFirebase(blockWithMeta);
    } catch (err) {
      console.error("Firebase 링크 저장 실패:", err);
    } finally {
      setTimeout(() => setIsSyncing(false), 600);
    }

    // 2. 로컬 및 UI 상태 즉시 갱신 (최신순 정렬 반영)
    const updatedBlocks = sortByCreatedAtDesc([
      blockWithMeta,
      ...profile.blocks.filter((b) => b.id !== blockWithMeta.id),
    ]);
    const updatedProfile = { ...profile, blocks: updatedBlocks };
    setProfile(updatedProfile);
    saveStoredProfile(updatedProfile);
    setViewMode("dashboard");
  };

  if (!isLoaded || !profile) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-semibold text-slate-400">마이링크 프로필을 불러오는 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 font-sans relative">
      {/* View Mode Top Banner Switcher */}
      <div className="bg-slate-900 border-b border-slate-800 px-3 sm:px-4 py-2 flex items-center justify-between z-40 text-xs sm:text-sm text-slate-300">
        <div className="flex items-center gap-2">
          <span className="font-black text-indigo-400 text-base tracking-tight flex items-center gap-1">
            <Link2 className="w-4 h-4 stroke-[3]" /> MyLink
          </span>
          <span className="hidden sm:inline text-slate-500">|</span>
          {isSyncing ? (
            <span className="inline-flex items-center gap-1.5 text-amber-300 text-xs font-mono bg-amber-950/70 border border-amber-800/70 px-2 py-0.5 rounded-md animate-pulse">
              <Loader2 className="w-3 h-3 animate-spin text-amber-400" />
              <span>Firebase 갱신 중...</span>
            </span>
          ) : (
            <span className="hidden sm:inline-flex items-center gap-1 text-indigo-300 text-xs font-mono bg-indigo-950/70 border border-indigo-800/70 px-2 py-0.5 rounded-md">
              <Cloud className="w-3 h-3 text-indigo-400" />
              <span>Firebase: users/anonymous/links</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Prominent Add Link Dialog Button in Top Navbar */}
          <button
            onClick={() => setIsGlobalAddModalOpen(true)}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-indigo-600/30 transition hover:scale-105"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>+ 링크 추가 (다이얼로그)</span>
          </button>

          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setViewMode("public")}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 font-semibold transition text-xs ${
                viewMode === "public" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-white"
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">공개 프로필</span>
              <span className="sm:hidden">프로필</span>
            </button>

            <button
              onClick={() => setViewMode("dashboard")}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 font-semibold transition text-xs ${
                viewMode === "dashboard" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-white"
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">대시보드 편집기</span>
              <span className="sm:hidden">대시보드</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Render */}
      <div className="flex-1">
        {viewMode === "public" ? (
          <PublicProfileView profile={profile} />
        ) : (
          <AdminDashboard
            initialProfile={profile}
            onProfileChange={(newProf) => setProfile(newProf)}
            onSwitchToPublicView={() => setViewMode("public")}
          />
        )}
      </div>

      {/* Global Add Link Dialog Modal */}
      <AddLinkModal
        isOpen={isGlobalAddModalOpen}
        onClose={() => setIsGlobalAddModalOpen(false)}
        onAdd={handleAddBlockGlobal}
        initialType="LINK"
      />
    </div>
  );
}
