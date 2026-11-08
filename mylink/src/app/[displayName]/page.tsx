"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { UserProfile, LinkBlock } from "@/types/mylink";
import { findUserByDisplayName } from "@/lib/userProfile";
import {
  getLinksFromFirebase,
  subscribeToLinksFromFirebase,
  sortByCreatedAtDesc,
} from "@/lib/firebaseLinks";
import { PRESET_THEMES } from "@/lib/themes";
import { recordPageView } from "@/lib/storage";
import PublicProfileView from "@/components/PublicProfileView";
import Link from "next/link";
import {
  ArrowLeft,
  Loader2,
  AlertTriangle,
  Home,
  Copy,
  Check,
  UserX,
  ExternalLink,
} from "lucide-react";

export default function UserDisplayNamePage() {
  const params = useParams();
  const rawDisplayName = params?.displayName;
  const decodedDisplayName = rawDisplayName
    ? decodeURIComponent(
        Array.isArray(rawDisplayName) ? rawDisplayName[0] : rawDisplayName
      ).trim()
    : "";

  const [isLoading, setIsLoading] = useState(true);
  const [userFound, setUserFound] = useState<boolean | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    if (!decodedDisplayName) {
      setIsLoading(false);
      setUserFound(false);
      return;
    }

    let isMounted = true;
    let unsubscribeLinks: (() => void) | null = null;

    async function fetchUserAndLinks() {
      setIsLoading(true);
      try {
        // 1. displayName으로 유저 검색 (users 컬렉션)
        const searchResult = await findUserByDisplayName(decodedDisplayName);

        if (!isMounted) return;

        if (!searchResult) {
          // 유저가 존재하지 않는 경우 -> 404 상태 처리
          setUserFound(false);
          setIsLoading(false);
          return;
        }

        const { userId, profile: userPartialProfile, rawDocData } = searchResult;
        setUserFound(true);

        // 기본 테마 폴백 설정
        const defaultTheme = PRESET_THEMES[0].config;
        const assignedTheme = rawDocData.theme || defaultTheme;

        // 방문 기록 통계
        recordPageView();

        // 2. 초기 프로필 상태 생성 (링크 로딩 전)
        const initialProfile: UserProfile = {
          id: userId,
          name: userPartialProfile.name || decodedDisplayName,
          username: userPartialProfile.username || decodedDisplayName,
          bio: userPartialProfile.bio || "",
          category: userPartialProfile.category || "",
          profileImageUrl:
            userPartialProfile.profileImageUrl ||
            rawDocData.photoURL ||
            "",
          isVerified: Boolean(userPartialProfile.isVerified),
          theme: assignedTheme,
          socialLinks: rawDocData.socialLinks || [],
          blocks: [],
          createdAt: rawDocData.createdAt || new Date().toISOString(),
          updatedAt: rawDocData.updatedAt || new Date().toISOString(),
        };

        setProfile(initialProfile);

        // 3. users/{userId}/links 경로에서 링크 목록 실시간 구독 및 조회
        setIsSyncing(true);
        unsubscribeLinks = subscribeToLinksFromFirebase(
          userId,
          (links: LinkBlock[]) => {
            if (!isMounted) return;
            const sorted = sortByCreatedAtDesc(links);
            setProfile((prev) => (prev ? { ...prev, blocks: sorted } : initialProfile));
            setIsLoading(false);
            setTimeout(() => {
              if (isMounted) setIsSyncing(false);
            }, 500);
          },
          async (err) => {
            console.warn(`Firestore links subscription fallback for users/${userId}/links:`, err);
            try {
              const directLinks = await getLinksFromFirebase(userId);
              if (isMounted) {
                setProfile((prev) =>
                  prev ? { ...prev, blocks: sortByCreatedAtDesc(directLinks) } : initialProfile
                );
              }
            } finally {
              if (isMounted) {
                setIsLoading(false);
                setIsSyncing(false);
              }
            }
          }
        );

        // 구독 리스너가 즉시 링크를 반환하지 않는 환경 대비 1회 직접 조회
        const directLinks = await getLinksFromFirebase(userId);
        if (isMounted && directLinks.length > 0) {
          setProfile((prev) =>
            prev ? { ...prev, blocks: sortByCreatedAtDesc(directLinks) } : initialProfile
          );
        }
      } catch (error) {
        console.error("Failed to load user profile or links:", error);
        if (isMounted) {
          setUserFound(false);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    fetchUserAndLinks();

    return () => {
      isMounted = false;
      if (unsubscribeLinks) {
        unsubscribeLinks();
      }
    };
  }, [decodedDisplayName]);

  const handleCopyCurrentUrl = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    }
  };

  // 1. 로딩 상태
  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center font-sans p-4">
        <div className="flex flex-col items-center gap-4 bg-slate-900/80 border border-slate-800 p-8 rounded-2xl shadow-2xl backdrop-blur-md max-w-sm w-full text-center">
          <div className="relative">
            <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="w-2.5 h-2.5 bg-indigo-500 rounded-full animate-pulse" />
            </div>
          </div>
          <div>
            <h3 className="font-bold text-slate-200 text-sm">유저 프로필 조회 중</h3>
            <p className="text-xs text-slate-400 mt-1 font-mono">
              @{decodedDisplayName || "loading..."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // 2. 유저가 없는 경우 -> 404 페이지
  if (userFound === false || !profile) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center font-sans p-4 relative overflow-hidden">
        {/* Glow decoration */}
        <div className="absolute top-1/3 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-md w-full bg-slate-900/90 border border-slate-800/80 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl text-center">
          <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-rose-500/5">
            <UserX className="w-8 h-8" />
          </div>

          <div className="inline-block px-3 py-1 rounded-full bg-rose-950/60 border border-rose-800/60 text-rose-300 text-xs font-mono font-bold mb-3">
            404 NOT FOUND
          </div>

          <h1 className="text-xl sm:text-2xl font-black text-white mb-2">
            사용자를 찾을 수 없습니다
          </h1>

          <p className="text-slate-400 text-xs sm:text-sm leading-relaxed mb-6">
            요청하신 표시 이름 <span className="font-bold text-indigo-300 font-mono">@{decodedDisplayName}</span> 유저가 존재하지 않거나, 아직 프로필이 생성되지 않았습니다.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-3 justify-center">
            <Link
              href="/"
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 transition hover:scale-[1.02] active:scale-[0.98]"
            >
              <Home className="w-4 h-4" />
              <span>MyLink 홈으로 이동</span>
            </Link>
          </div>
        </div>

        <p className="mt-8 text-[11px] text-slate-600 font-mono">
          MyLink Personal Directory &middot; 404
        </p>
      </div>
    );
  }

  // 3. 유저가 발견된 경우: 프로필 뷰 렌더링
  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans flex flex-col">
      {/* Top Floating Control Bar */}
      <div className="sticky top-0 z-50 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 py-2.5 flex items-center justify-between text-xs">
        <Link
          href="/"
          className="flex items-center gap-1.5 text-slate-300 hover:text-white transition font-medium px-2 py-1 rounded-lg hover:bg-slate-800"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>MyLink 홈</span>
        </Link>

        <div className="flex items-center gap-2">
          {isSyncing && (
            <span className="flex items-center gap-1 text-amber-300 font-mono text-[11px] bg-amber-950/70 border border-amber-800/70 px-2 py-0.5 rounded-md animate-pulse">
              <Loader2 className="w-3 h-3 animate-spin text-amber-400" />
              <span className="hidden sm:inline">실시간 동기화 중</span>
            </span>
          )}

          <div className="px-2.5 py-1 rounded-lg bg-slate-800/80 border border-slate-700/80 text-[11px] font-mono text-indigo-300">
            users/<span className="text-emerald-400 font-semibold">{profile.id.slice(0, 6)}...</span>/links
          </div>

          <button
            onClick={handleCopyCurrentUrl}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-500/40 text-indigo-200 hover:text-white transition cursor-pointer"
            title="현재 프로필 페이지 주소 복사"
          >
            {copiedUrl ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-300">복사됨!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">링크 복사</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Public Profile Content */}
      <div className="flex-1 flex justify-center">
        <PublicProfileView profile={profile} />
      </div>
    </div>
  );
}
