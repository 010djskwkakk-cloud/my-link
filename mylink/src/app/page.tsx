"use client";

import React, { useState, useEffect } from "react";
import { UserProfile, LinkBlock } from "@/types/mylink";
import { getStoredState, recordPageView, saveStoredProfile } from "@/lib/storage";
import PublicProfileView from "@/components/PublicProfileView";
import AdminDashboard from "@/components/AdminDashboard";
import AddLinkModal from "@/components/AddLinkModal";
import { Sliders, Eye, Link2, Plus } from "lucide-react";

export default function Home() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [viewMode, setViewMode] = useState<"public" | "dashboard">("public");
  const [isLoaded, setIsLoaded] = useState(false);
  const [isGlobalAddModalOpen, setIsGlobalAddModalOpen] = useState(false);

  useEffect(() => {
    const state = getStoredState();
    setProfile(state.profile);
    recordPageView();
    setIsLoaded(true);
  }, []);

  const handleAddBlockGlobal = (newBlock: LinkBlock) => {
    if (!profile) return;
    const updatedBlocks = [...profile.blocks, { ...newBlock, order: profile.blocks.length + 1 }];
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
    <div className="min-h-screen flex flex-col bg-slate-950 font-sans">
      {/* View Mode Top Banner Switcher */}
      <div className="bg-slate-900 border-b border-slate-800 px-3 sm:px-4 py-2 flex items-center justify-between z-40 text-xs sm:text-sm text-slate-300">
        <div className="flex items-center gap-2">
          <span className="font-black text-indigo-400 text-base tracking-tight flex items-center gap-1">
            <Link2 className="w-4 h-4 stroke-[3]" /> MyLink
          </span>
          <span className="hidden sm:inline text-slate-500">|</span>
          <span className="hidden sm:inline text-slate-400 text-xs">
            로컬 스토리지 기반 멀티링크 서비스
          </span>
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
