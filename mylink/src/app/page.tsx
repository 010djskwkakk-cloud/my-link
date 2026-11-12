"use client";

import React, { useState, useEffect } from "react";
import { UserProfile, LinkBlock } from "@/types/mylink";
import { getStoredState, recordPageView, saveStoredProfile } from "@/lib/storage";
import {
  addLinkToFirebase,
  getLinksFromFirebase,
  subscribeToLinksFromFirebase,
  sortByCreatedAtDesc,
} from "@/lib/firebaseLinks";
import { getUserProfileFromFirebase, saveUserProfileToFirebase } from "@/lib/userProfile";
import { useAuth } from "@/context/AuthContext";
import Header from "@/components/Header";
import UserInfoBanner from "@/components/UserInfoBanner";
import PublicProfileView from "@/components/PublicProfileView";
import AdminDashboard from "@/components/AdminDashboard";
import AddLinkModal from "@/components/AddLinkModal";
import PreviewModal from "@/components/PreviewModal";
import ShareModal from "@/components/ShareModal";
import ProfileEditModal from "@/components/ProfileEditModal";
import LandingPage from "@/components/LandingPage";
import { Loader2, AlertCircle, Check } from "lucide-react";

export default function Home() {
  const { user, userProfile, loading: authLoading, updateUserProfileState } = useAuth();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [viewMode, setViewMode] = useState<"public" | "dashboard" | "landing">("dashboard");
  const [isLoaded, setIsLoaded] = useState(false);
  const [isGlobalAddModalOpen, setIsGlobalAddModalOpen] = useState(false);
  const [isProfileEditModalOpen, setIsProfileEditModalOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [showSamplePreview, setShowSamplePreview] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [profileToast, setProfileToast] = useState<{
    message: string;
    type: "info" | "success" | "error";
  } | null>(null);

  // 1. 초기 로컬 스토리지 로드
  useEffect(() => {
    const state = getStoredState();
    recordPageView();
    setProfile(state.profile);
    setIsLoaded(true);
  }, []);

  // 2. 구글 로그인 사용자 정보 기반 Firestore 프로필 및 링크 실시간 연동
  useEffect(() => {
    if (!user) {
      return;
    }

    const currentUserId = user.uid;
    setIsSyncing(true);

    // Firestore users/{uid} 에서 사용자 프로필(display name 등) 불러오기
    getUserProfileFromFirebase(currentUserId).then((remoteProfile) => {
      setProfile((prev) => {
        const base = prev || getStoredState().profile;
        const displayNameFromEmail = user.email ? user.email.split("@")[0] : user.displayName || "MyLink 유저";

        const updatedProfile: UserProfile = {
          ...base,
          name: remoteProfile?.name || base.name || displayNameFromEmail,
          username: remoteProfile?.username || base.username || (user.email ? user.email.split("@")[0] : "user"),
          bio: remoteProfile?.bio !== undefined ? remoteProfile.bio : base.bio,
          category: remoteProfile?.category !== undefined ? remoteProfile.category : base.category,
          profileImageUrl: remoteProfile?.profileImageUrl || user.photoURL || base.profileImageUrl,
          isVerified: remoteProfile?.isVerified !== undefined ? remoteProfile.isVerified : base.isVerified,
        };
        saveStoredProfile(updatedProfile);
        return updatedProfile;
      });
    });

    // Firestore users/{user.uid}/links 구독
    const unsubscribe = subscribeToLinksFromFirebase(
      currentUserId,
      (firebaseLinks: LinkBlock[]) => {
        setIsSyncing(true);
        setProfile((prev) => {
          const currentProfile = prev || getStoredState().profile;
          // Firestore에 데이터가 있으면 해당 데이터를 적용, 없으면 기본값 유지
          const updatedBlocks = firebaseLinks.length > 0 ? firebaseLinks : currentProfile.blocks;
          const mergedProfile = { ...currentProfile, blocks: updatedBlocks };
          saveStoredProfile(mergedProfile);
          return mergedProfile;
        });
        setTimeout(() => setIsSyncing(false), 500);
      },
      async (err) => {
        console.warn(`Firestore subscription fallback for users/${currentUserId}/links:`, err);
        try {
          const firebaseLinks = await getLinksFromFirebase(currentUserId);
          if (firebaseLinks.length > 0) {
            setProfile((prev) => {
              const currentProfile = prev || getStoredState().profile;
              const merged = { ...currentProfile, blocks: firebaseLinks };
              saveStoredProfile(merged);
              return merged;
            });
          }
        } catch (fetchErr) {
          console.error("Firestore getLinks error:", fetchErr);
        } finally {
          setIsSyncing(false);
        }
      }
    );

    // Fallback: 구독 연결이 안 될 경우 1회 수동 조회
    if (!unsubscribe) {
      getLinksFromFirebase(currentUserId)
        .then((links) => {
          if (links.length > 0) {
            setProfile((prev) => {
              const current = prev || getStoredState().profile;
              const merged = { ...current, blocks: links };
              saveStoredProfile(merged);
              return merged;
            });
          }
        })
        .finally(() => {
          setIsSyncing(false);
        });
    }

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [user]);

  // 전역 링크 추가 핸들러
  const handleAddBlockGlobal = async (newBlock: LinkBlock) => {
    if (!profile) return;
    const currentUserId = user?.uid || "anonymous";

    setIsSyncing(true);
    const now = new Date().toISOString();
    const blockWithMeta: LinkBlock = {
      ...newBlock,
      order: profile.blocks.length + 1,
      createdAt: newBlock.createdAt || now,
      updatedAt: now,
    };

    // 1. Firebase (users/{currentUserId}/links)에 저장
    try {
      await addLinkToFirebase(currentUserId, blockWithMeta);
    } catch (err) {
      console.error(`Firebase 링크 저장 실패 (경로: users/${currentUserId}/links):`, err);
    } finally {
      setTimeout(() => setIsSyncing(false), 500);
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

  // 🚀 낙관적 프로필 업데이트 핸들러 (Optimistic Update with Automatic Rollback)
  const handleOptimisticProfileUpdate = async (newProfile: UserProfile) => {
    if (!profile) return;
    const previousProfile = { ...profile };

    // 1. 낙관적 업데이트: UI 및 로컬 스토리지에 즉시 반영 (대기 시간 0ms)
    setProfile(newProfile);
    saveStoredProfile(newProfile);
    updateUserProfileState({
      displayName: newProfile.name,
      username: newProfile.username,
      photoURL: newProfile.profileImageUrl,
      bio: newProfile.bio,
      category: newProfile.category,
    });
    setProfileToast({
      message: "✨ 프로필이 즉시 반영되었습니다. (클라우드 동기화 중...)",
      type: "info",
    });

    // 2. 백그라운드 Firestore 비동기 저장
    if (user?.uid) {
      try {
        setIsSyncing(true);
        await saveUserProfileToFirebase(user.uid, newProfile);
        setTimeout(() => {
          setIsSyncing(false);
          setProfileToast({
            message: "🔥 프로필이 Firebase 클라우드에 안전하게 동기화되었습니다!",
            type: "success",
          });
          setTimeout(() => setProfileToast(null), 3000);
        }, 300);
      } catch (err) {
        console.error("Firebase 프로필 저장 실패, 이전 상태로 롤백합니다:", err);
        // 3. 에러 발생 시 이전 상태로 롤백 (Rollback)
        setProfile(previousProfile);
        saveStoredProfile(previousProfile);
        updateUserProfileState({
          displayName: previousProfile.name,
          username: previousProfile.username,
          photoURL: previousProfile.profileImageUrl,
          bio: previousProfile.bio,
          category: previousProfile.category,
        });
        setIsSyncing(false);
        setProfileToast({
          message: "❌ 클라우드 저장 실패로 이전 프로필로 복원되었습니다.",
          type: "error",
        });
        setTimeout(() => setProfileToast(null), 4000);
      }
    } else {
      setTimeout(() => setProfileToast(null), 2500);
    }
  };

  // 인증 상태 로딩 중 화면
  if (authLoading || !isLoaded || !profile) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
          <p className="text-sm font-semibold text-slate-400">사용자 인증 및 프로필 정보를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  const totalLinksCount = profile.blocks.length;
  const activeLinksCount = profile.blocks.filter((b) => b.isEnabled).length;
  const effectiveDisplayName =
    profile.name ||
    userProfile?.displayName ||
    (user?.email ? user.email.split("@")[0] : "사용자");
  const currentUsername = profile.username || userProfile?.username || effectiveDisplayName;
  const shareUrl = typeof window !== "undefined"
    ? `${window.location.origin}/${encodeURIComponent(effectiveDisplayName)}`
    : `/${encodeURIComponent(effectiveDisplayName)}`;

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 font-sans relative text-slate-100">
      {/* 낙관적 업데이트 피드백 토스트 알림 */}
      {profileToast && (
        <div
          className={`fixed top-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full text-xs font-bold shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-top-3 duration-200 border ${
            profileToast.type === "error"
              ? "bg-rose-950/95 border-rose-800 text-rose-200"
              : profileToast.type === "info"
              ? "bg-indigo-950/95 border-indigo-700 text-indigo-200"
              : "bg-emerald-950/95 border-emerald-700 text-emerald-200"
          }`}
        >
          {profileToast.type === "info" ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
          ) : profileToast.type === "error" ? (
            <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
          ) : (
            <Check className="w-3.5 h-3.5 stroke-[3] text-emerald-400" />
          )}
          <span>{profileToast.message}</span>
        </div>
      )}

      {/* 1. 상단 공통 헤더 (구글 소셜 로그인 / 로그아웃 / Firestore 경로 / 미리보기 & 공유) */}
      <Header
        viewMode={viewMode}
        onViewModeChange={(mode) => {
          setViewMode(mode);
          setShowSamplePreview(false);
        }}
        onOpenAddModal={() => setIsGlobalAddModalOpen(true)}
        isSyncing={isSyncing}
        onOpenPreview={() => setIsPreviewModalOpen(true)}
        onOpenShare={() => setIsShareModalOpen(true)}
        onOpenEditProfile={() => setIsProfileEditModalOpen(true)}
      />

      {/* 2. 로그인 여부에 따른 화면 분기 */}
      {!user ? (
        showSamplePreview ? (
          <div className="flex-1 flex flex-col">
            <div className="bg-indigo-950/70 border-b border-indigo-800/60 px-4 py-2.5 text-xs text-indigo-200 flex items-center justify-between">
              <span>현재 샘플 프로필 미리보기 화면을 둘러보고 있습니다. 로그인하면 실제 Firestore에 저장됩니다.</span>
              <button
                onClick={() => setShowSamplePreview(false)}
                className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition cursor-pointer"
              >
                랜딩 페이지로 돌아가기
              </button>
            </div>
            <PublicProfileView profile={profile} />
          </div>
        ) : (
          /* 비로그인 시 개선된 인터랙티브 랜딩 페이지 */
          <LandingPage
            onPreviewSample={() => setShowSamplePreview(true)}
            isLoggedIn={false}
          />
        )
      ) : (
        /* 로그인 완료된 사용자 화면 */
        <div className="flex-1 flex flex-col">
          {viewMode === "landing" ? (
            /* 로그인 상태에서도 둘러볼 수 있는 서비스 소개 랜딩 페이지 */
            <LandingPage
              onPreviewSample={() => setViewMode("public")}
              onGoToDashboard={() => setViewMode("dashboard")}
              isLoggedIn={true}
            />
          ) : (
            <>
              {/* 계정 요약 정보 배너 (Firestore 경로, 프로필, 링크 통계, 모바일 미리보기 & 공유) */}
              <UserInfoBanner
                profile={profile}
                totalLinksCount={totalLinksCount}
                activeLinksCount={activeLinksCount}
                isSyncing={isSyncing}
                onOpenPreview={() => setIsPreviewModalOpen(true)}
                onOpenShare={() => setIsShareModalOpen(true)}
                onOpenEditProfile={() => setIsProfileEditModalOpen(true)}
              />

              {/* 메인 뷰: 공개 프로필 vs 대시보드 편집기 */}
              <div className="flex-1">
                {viewMode === "public" ? (
                  <PublicProfileView profile={profile} />
                ) : (
                  <AdminDashboard
                    initialProfile={profile}
                    onProfileChange={handleOptimisticProfileUpdate}
                    onSwitchToPublicView={() => setViewMode("public")}
                    onOpenPreview={() => setIsPreviewModalOpen(true)}
                    onOpenShare={() => setIsShareModalOpen(true)}
                    onOpenEditProfile={() => setIsProfileEditModalOpen(true)}
                  />
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* Profile Edit Dialog Modal (낙관적 업데이트 적용) */}
      {user && (
        <ProfileEditModal
          isOpen={isProfileEditModalOpen}
          onClose={() => setIsProfileEditModalOpen(false)}
          profile={profile}
          onSaveSuccess={handleOptimisticProfileUpdate}
        />
      )}

      {/* Global Add Link Dialog Modal */}
      {user && (
        <AddLinkModal
          isOpen={isGlobalAddModalOpen}
          onClose={() => setIsGlobalAddModalOpen(false)}
          onAdd={handleAddBlockGlobal}
          initialType="LINK"
        />
      )}

      {/* Real-time Smartphone Preview Modal */}
      {user && (
        <PreviewModal
          isOpen={isPreviewModalOpen}
          onClose={() => setIsPreviewModalOpen(false)}
          profile={profile}
          onOpenShareModal={() => {
            setIsPreviewModalOpen(false);
            setIsShareModalOpen(true);
          }}
        />
      )}

      {/* Profile Share Modal (URL Copy, Web Share, QR Code) */}
      {user && (
        <ShareModal
          isOpen={isShareModalOpen}
          onClose={() => setIsShareModalOpen(false)}
          url={shareUrl}
          username={currentUsername}
          displayName={effectiveDisplayName}
        />
      )}
    </div>
  );
}
