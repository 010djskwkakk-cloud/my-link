"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import {
  Link2,
  Cloud,
  Loader2,
  Plus,
  Eye,
  Sliders,
  LogOut,
  User as UserIcon,
  Copy,
  Check,
  ShieldCheck,
  Smartphone,
  Share2,
  ExternalLink,
  ChevronDown,
  Edit3,
  Globe,
  Sparkles,
} from "lucide-react";

interface HeaderProps {
  viewMode: "public" | "dashboard" | "landing";
  onViewModeChange: (mode: "public" | "dashboard" | "landing") => void;
  onOpenAddModal: () => void;
  isSyncing: boolean;
  onOpenPreview?: () => void;
  onOpenShare?: () => void;
  onOpenEditProfile?: () => void;
}

export default function Header({
  viewMode,
  onViewModeChange,
  onOpenAddModal,
  isSyncing,
  onOpenPreview,
  onOpenShare,
  onOpenEditProfile,
}: HeaderProps) {
  const { user, userProfile, loading, loginWithGoogle, logout, error, clearError } = useAuth();
  const [copiedUid, setCopiedUid] = useState(false);
  const [copiedPersonalUrl, setCopiedPersonalUrl] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  // display name: 설정된 displayName 우선 적용
  const effectiveDisplayName =
    userProfile?.displayName ||
    (user?.email ? user.email.split("@")[0] : user?.displayName) ||
    "사용자";

  const effectiveUsername =
    userProfile?.username ||
    (user?.email ? user.email.split("@")[0] : "user");

  // 개인별 페이지 URL: /[displayName] 동적 라우팅
  const personalPageUrl = `/${encodeURIComponent(effectiveDisplayName)}`;

  // 드롭다운 바깥 클릭 감지하여 닫기
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }

    if (isDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isDropdownOpen]);

  const handleLogin = async () => {
    try {
      setIsLoggingIn(true);
      await loginWithGoogle();
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleCopyPath = () => {
    if (!user) return;
    const path = `users/${user.uid}/links`;
    navigator.clipboard.writeText(path);
    setCopiedUid(true);
    setTimeout(() => setCopiedUid(false), 2000);
  };

  const handleCopyPersonalUrl = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (typeof window !== "undefined") {
      const fullUrl = `${window.location.origin}${personalPageUrl}`;
      navigator.clipboard.writeText(fullUrl);
      setCopiedPersonalUrl(true);
      setTimeout(() => setCopiedPersonalUrl(false), 2000);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-slate-900/90 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand & Firestore Path */}
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 cursor-pointer" onClick={() => onViewModeChange("landing")}>
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Link2 className="w-4 h-4 text-white stroke-[2.5]" />
            </div>
            <span className="font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-white to-purple-300 text-lg sm:text-xl tracking-tight">
              MyLink
            </span>
          </div>

          <span className="hidden md:inline text-slate-700">|</span>

          {/* Firestore Path Indicator Badge */}
          {user ? (
            <div
              onClick={handleCopyPath}
              title="클릭하여 Firestore 컬렉션 경로 복사"
              className="group cursor-pointer hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-950/60 hover:bg-indigo-900/70 border border-indigo-700/50 hover:border-indigo-500 transition text-xs font-mono text-indigo-300 shadow-sm"
            >
              {isSyncing ? (
                <Loader2 className="w-3.5 h-3.5 text-amber-400 animate-spin" />
              ) : (
                <Cloud className="w-3.5 h-3.5 text-indigo-400 group-hover:scale-110 transition" />
              )}
              <span className="font-semibold text-slate-400">경로:</span>
              <span className="text-indigo-200">
                users/<span className="text-emerald-400 font-bold">{user.uid.slice(0, 8)}...</span>/links
              </span>
              {copiedUid ? (
                <Check className="w-3 h-3 text-emerald-400" />
              ) : (
                <Copy className="w-3 h-3 text-slate-400 opacity-60 group-hover:opacity-100" />
              )}
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800/60 border border-slate-700/60 text-xs font-mono text-slate-400">
              <Cloud className="w-3.5 h-3.5 text-slate-500" />
              <span>로그인 시 개인 Firestore 경로 활성화</span>
            </div>
          )}
        </div>

        {/* Action Controls & Auth Section */}
        <div className="flex items-center gap-2 sm:gap-3">
          {user ? (
            <>
              {/* Add Link Button */}
              <button
                onClick={onOpenAddModal}
                className="px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-indigo-600/30 transition hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 stroke-[3]" />
                <span className="hidden sm:inline">+ 링크 추가</span>
                <span className="sm:hidden">추가</span>
              </button>

              {/* View Mode Toggle */}
              <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
                <button
                  onClick={() => onViewModeChange("landing")}
                  title="서비스 소개 랜딩 페이지 둘러보기"
                  className={`px-2 sm:px-2.5 py-1 rounded-lg flex items-center gap-1.5 font-medium transition text-xs ${
                    viewMode === "landing"
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden md:inline">소개</span>
                </button>

                <button
                  onClick={() => onViewModeChange("public")}
                  className={`px-2.5 sm:px-3 py-1 rounded-lg flex items-center gap-1.5 font-medium transition text-xs ${
                    viewMode === "public"
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">공개 프로필</span>
                  <span className="md:hidden">프로필</span>
                </button>

                <button
                  onClick={() => onViewModeChange("dashboard")}
                  className={`px-2.5 sm:px-3 py-1 rounded-lg flex items-center gap-1.5 font-medium transition text-xs ${
                    viewMode === "dashboard"
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">대시보드</span>
                  <span className="md:hidden">편집</span>
                </button>
              </div>

              {/* 헤더 바로가기: 내 개인 페이지 이동 버튼 */}
              <Link
                href={personalPageUrl}
                title={`내 개인 링크 페이지로 이동 (/${effectiveDisplayName})`}
                className="px-2.5 py-1.5 rounded-xl bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-700/60 hover:border-indigo-400 text-indigo-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition shadow-sm"
              >
                <Globe className="w-3.5 h-3.5 text-indigo-400" />
                <span className="hidden sm:inline">내 페이지</span>
                <ExternalLink className="w-3 h-3 opacity-70" />
              </Link>

              {/* Preview & Share Quick Buttons */}
              {onOpenPreview && (
                <button
                  onClick={onOpenPreview}
                  title="모바일 기기 미리보기"
                  className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/80 text-xs font-semibold flex items-center gap-1.5 transition hidden sm:flex cursor-pointer"
                >
                  <Smartphone className="w-3.5 h-3.5 text-indigo-400" />
                  <span className="hidden lg:inline">미리보기</span>
                </button>
              )}

              {onOpenShare && (
                <button
                  onClick={onOpenShare}
                  title="프로필 공유하기"
                  className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/80 text-xs font-semibold flex items-center gap-1.5 transition hidden sm:flex cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5 text-indigo-400" />
                  <span className="hidden lg:inline">공유</span>
                </button>
              )}

              {/* User Profile Dropdown Container */}
              <div className="relative pl-1 border-l border-slate-800" ref={dropdownRef}>
                {/* Profile Trigger Button */}
                <button
                  onClick={() => setIsDropdownOpen((prev) => !prev)}
                  title="프로필 메뉴 열기"
                  className={`flex items-center gap-2 bg-slate-800/80 hover:bg-slate-800 border px-2 sm:px-2.5 py-1 rounded-xl transition cursor-pointer ${
                    isDropdownOpen ? "border-indigo-500 bg-slate-800" : "border-slate-700/70 hover:border-indigo-500/60"
                  }`}
                >
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={effectiveDisplayName}
                      className="w-6 h-6 rounded-full object-cover ring-2 ring-indigo-500/50"
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold text-white">
                      {effectiveDisplayName ? effectiveDisplayName.slice(0, 1).toUpperCase() : <UserIcon className="w-3.5 h-3.5" />}
                    </div>
                  )}
                  <div className="hidden xl:flex flex-col text-left">
                    <span className="text-xs font-semibold text-slate-200 truncate max-w-[100px]">
                      {effectiveDisplayName}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono truncate max-w-[100px]">
                      @{effectiveUsername}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                      isDropdownOpen ? "rotate-180 text-indigo-400" : ""
                    }`}
                  />
                </button>

                {/* Profile Dropdown Menu */}
                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl p-2 z-50 text-xs animate-in fade-in slide-in-from-top-2 duration-150">
                    {/* User Info Header */}
                    <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800/70 mb-2">
                      <div className="flex items-center gap-2.5">
                        {user.photoURL ? (
                          <img
                            src={user.photoURL}
                            alt={effectiveDisplayName}
                            className="w-9 h-9 rounded-xl object-cover ring-2 ring-indigo-500/50"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-sm font-bold text-white">
                            {effectiveDisplayName ? effectiveDisplayName.slice(0, 1).toUpperCase() : <UserIcon className="w-4 h-4" />}
                          </div>
                        )}
                        <div className="flex flex-col min-w-0 flex-1">
                          <span className="font-bold text-white text-xs truncate">
                            {effectiveDisplayName}
                          </span>
                          <span className="text-[11px] text-indigo-300 font-mono truncate">
                            @{effectiveUsername}
                          </span>
                          <span className="text-[10px] text-slate-500 truncate">
                            {user.email || ""}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Section: 개인별 페이지 이동 (요구사항) */}
                    <div className="space-y-1 mb-2">
                      <Link
                        href={personalPageUrl}
                        onClick={() => setIsDropdownOpen(false)}
                        className="w-full flex items-center justify-between p-2 rounded-xl bg-indigo-600/15 hover:bg-indigo-600/25 border border-indigo-500/30 text-indigo-200 hover:text-white transition group"
                      >
                        <div className="flex items-center gap-2">
                          <Globe className="w-4 h-4 text-indigo-400 group-hover:scale-110 transition" />
                          <div className="flex flex-col text-left">
                            <span className="font-semibold text-xs">내 개인 페이지 이동</span>
                            <span className="text-[10px] text-indigo-300/80 font-mono">
                              /{effectiveDisplayName}
                            </span>
                          </div>
                        </div>
                        <ExternalLink className="w-3.5 h-3.5 text-indigo-400 opacity-80" />
                      </Link>

                      <button
                        onClick={handleCopyPersonalUrl}
                        className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-slate-800 text-slate-300 hover:text-white transition"
                      >
                        <div className="flex items-center gap-2">
                          {copiedPersonalUrl ? (
                            <Check className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Copy className="w-4 h-4 text-slate-400" />
                          )}
                          <span className="text-xs">
                            {copiedPersonalUrl ? "링크 주소 복사됨!" : "개인 페이지 주소 복사"}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-500">
                          /{effectiveDisplayName}
                        </span>
                      </button>
                    </div>

                    {/* Divider */}
                    <div className="h-px bg-slate-800 my-1" />

                    {/* Profile Settings */}
                    {onOpenEditProfile && (
                      <button
                        onClick={() => {
                          setIsDropdownOpen(false);
                          onOpenEditProfile();
                        }}
                        className="w-full flex items-center gap-2 p-2 rounded-xl hover:bg-slate-800 text-slate-300 hover:text-white transition text-left cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4 text-slate-400" />
                        <span>프로필 정보 수정</span>
                      </button>
                    )}

                    {/* Divider */}
                    <div className="h-px bg-slate-800 my-1" />

                    {/* Logout */}
                    <button
                      onClick={() => {
                        setIsDropdownOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-2 p-2 rounded-xl hover:bg-rose-950/70 text-slate-400 hover:text-rose-300 transition text-left cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>로그아웃</span>
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            /* Google Social Login Button */
            <button
              onClick={handleLogin}
              disabled={loading || isLoggingIn}
              className="relative inline-flex items-center gap-2.5 px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-semibold text-xs sm:text-sm shadow-md shadow-white/10 hover:shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 cursor-pointer"
            >
              {isLoggingIn ? (
                <Loader2 className="w-4 h-4 animate-spin text-slate-700" />
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
              )}
              <span>Google 계정으로 로그인</span>
            </button>
          )}
        </div>
      </div>

      {/* Error Alert Banner if any */}
      {error && (
        <div className="bg-rose-950/90 border-t border-rose-800 text-rose-200 text-xs py-1.5 px-4 flex items-center justify-between">
          <span>{error}</span>
          <button onClick={clearError} className="text-rose-400 hover:text-white font-bold ml-2 cursor-pointer">
            닫기
          </button>
        </div>
      )}
    </header>
  );
}
