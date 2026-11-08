"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { UserProfile } from "@/types/mylink";
import {
  User as UserIcon,
  Cloud,
  Check,
  Copy,
  Database,
  ShieldCheck,
  Link2,
  Share2,
  Smartphone,
  ExternalLink,
  MousePointerClick,
  Sparkles,
  Edit3,
} from "lucide-react";

interface UserInfoBannerProps {
  profile: UserProfile;
  totalLinksCount: number;
  activeLinksCount: number;
  isSyncing: boolean;
  onOpenPreview: () => void;
  onOpenShare: () => void;
  onOpenEditProfile?: () => void;
}

export default function UserInfoBanner({
  profile,
  totalLinksCount,
  activeLinksCount,
  isSyncing,
  onOpenPreview,
  onOpenShare,
  onOpenEditProfile,
}: UserInfoBannerProps) {
  const { user, userProfile } = useAuth();
  const [copiedPath, setCopiedPath] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  if (!user) return null;

  // Display Name: 사용자가 설정한 프로필 이름 > Firestore 저장 displayName > 이메일 앞부분 순으로 우선 적용
  const effectiveDisplayName =
    profile.name ||
    userProfile?.displayName ||
    (user.email ? user.email.split("@")[0] : user.displayName) ||
    "Google 사용자";

  const currentUsername = profile.username || userProfile?.username || (user.email ? user.email.split("@")[0] : "user");

  const firestorePath = `users/${user.uid}/links`;

  const publicUrl = typeof window !== "undefined"
    ? `${window.location.origin}/${encodeURIComponent(effectiveDisplayName)}`
    : `/${encodeURIComponent(effectiveDisplayName)}`;

  // 총 클릭 수 합산
  const totalClicks = profile.blocks.reduce((acc, curr) => acc + (curr.clickCount || 0), 0);

  const handleCopyPath = () => {
    navigator.clipboard.writeText(firestorePath);
    setCopiedPath(true);
    setTimeout(() => setCopiedPath(false), 2000);
  };

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(publicUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 pt-4 pb-2">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/30 to-slate-900 border border-indigo-900/40 p-4 sm:p-5 shadow-xl">
        {/* Top Glow decoration */}
        <div className="absolute top-0 right-1/4 w-72 h-14 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* User Account Overview */}
          <div className="flex items-center gap-3.5">
            <div className="relative shrink-0">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={effectiveDisplayName}
                  className="w-13 h-13 rounded-2xl object-cover ring-2 ring-indigo-500 shadow-md"
                />
              ) : (
                <div className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white text-lg font-bold shadow-md">
                  {effectiveDisplayName ? effectiveDisplayName.slice(0, 1).toUpperCase() : <UserIcon className="w-6 h-6" />}
                </div>
              )}
              <div
                className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-slate-900 flex items-center justify-center"
                title="Google 계정 공식 인증됨"
              >
                <Check className="w-2.5 h-2.5 text-white stroke-[3]" />
              </div>
            </div>

            <div className="flex flex-col">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  {effectiveDisplayName}
                </h2>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-800/60">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" /> Google 연동됨
                </span>
                <span className="text-[11px] font-mono text-indigo-300 bg-indigo-950/80 border border-indigo-800/60 px-2 py-0.5 rounded-full">
                  @{currentUsername}
                </span>
                {onOpenEditProfile && (
                  <button
                    onClick={onOpenEditProfile}
                    className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 border border-indigo-500/40 hover:text-white transition cursor-pointer"
                    title="프로필 및 Display Name 수정"
                  >
                    <Edit3 className="w-3 h-3 text-indigo-400" /> 프로필 수정
                  </button>
                )}
              </div>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                {user.email || "이메일 없음"}
              </p>
            </div>
          </div>

          {/* Account Summary Stats & Firestore Path */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Firestore Path Badge */}
            <div
              onClick={handleCopyPath}
              className="group cursor-pointer flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-950/80 hover:bg-slate-950 border border-indigo-800/50 hover:border-indigo-500 transition shadow-inner"
              title="클릭하여 Firestore 경로 복사"
            >
              <div className="w-6 h-6 rounded-lg bg-indigo-950 flex items-center justify-center text-indigo-400">
                <Database className="w-3.5 h-3.5" />
              </div>
              <div className="flex flex-col text-left">
                <span className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider">
                  Firestore 개인화 경로
                </span>
                <span className="text-xs font-mono font-bold text-indigo-200">
                  users/<span className="text-emerald-400">{user.uid.slice(0, 8)}...</span>/links
                </span>
              </div>
              <div className="pl-1">
                {copiedPath ? (
                  <span className="text-[10px] font-bold text-emerald-400 px-1.5 py-0.5 bg-emerald-950 rounded">
                    복사됨!
                  </span>
                ) : (
                  <Copy className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-300 transition" />
                )}
              </div>
            </div>

            {/* Account Summary Stats */}
            <div className="flex items-center gap-2 bg-slate-950/70 border border-slate-800 px-3 py-2 rounded-xl">
              <div className="flex flex-col items-center px-1.5">
                <span className="text-[9px] text-slate-400 font-medium">총 링크</span>
                <span className="text-xs font-bold text-white">{totalLinksCount}개</span>
              </div>
              <div className="w-px h-5 bg-slate-800" />
              <div className="flex flex-col items-center px-1.5">
                <span className="text-[9px] text-slate-400 font-medium">활성 링크</span>
                <span className="text-xs font-bold text-emerald-400">{activeLinksCount}개</span>
              </div>
              <div className="w-px h-5 bg-slate-800" />
              <div className="flex flex-col items-center px-1.5">
                <span className="text-[9px] text-slate-400 font-medium">총 클릭</span>
                <span className="text-xs font-bold text-indigo-300 flex items-center gap-0.5">
                  <MousePointerClick className="w-3 h-3 text-indigo-400" /> {totalClicks}
                </span>
              </div>
            </div>

            {/* Action Buttons: 내 페이지 방문, Edit Profile, Preview & Share */}
            <div className="flex items-center gap-2">
              {/* Personal Page Link Button */}
              <Link
                href={`/${encodeURIComponent(effectiveDisplayName)}`}
                className="px-3 py-2 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 hover:border-indigo-400 text-indigo-200 hover:text-white font-semibold text-xs flex items-center gap-1.5 transition shadow-sm hover:scale-[1.02] active:scale-[0.98]"
                title={`개인별 링크 페이지 (/${effectiveDisplayName}) 방문`}
              >
                <ExternalLink className="w-3.5 h-3.5 text-indigo-400" />
                <span>내 페이지</span>
              </Link>

              {/* Edit Profile Button */}
              {onOpenEditProfile && (
                <button
                  onClick={onOpenEditProfile}
                  className="px-3 py-2 rounded-xl bg-indigo-950/70 hover:bg-indigo-900 border border-indigo-700/60 hover:border-indigo-500 text-indigo-200 hover:text-white font-semibold text-xs flex items-center gap-1.5 transition shadow-sm hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                  title="Display Name 및 프로필 상세 정보 수정"
                >
                  <Edit3 className="w-3.5 h-3.5 text-indigo-400" />
                  <span>프로필 수정</span>
                </button>
              )}

              {/* Preview Button */}
              <button
                onClick={onOpenPreview}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 font-semibold text-xs flex items-center gap-1.5 transition shadow-sm hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                title="모바일 기기 화면으로 실시간 미리보기"
              >
                <Smartphone className="w-3.5 h-3.5 text-indigo-400" />
                <span>미리보기</span>
              </button>

              {/* Share Button */}
              <button
                onClick={onOpenShare}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs flex items-center gap-1.5 transition shadow-md shadow-indigo-600/30 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                title="프로필 URL 복사, QR 코드 및 SNS 공유"
              >
                <Share2 className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>공유하기</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
