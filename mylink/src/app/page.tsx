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
import UnauthenticatedNotice from "@/components/UnauthenticatedNotice";
import PublicProfileView from "@/components/PublicProfileView";
import AdminDashboard from "@/components/AdminDashboard";
import AddLinkModal from "@/components/AddLinkModal";
import PreviewModal from "@/components/PreviewModal";
import ShareModal from "@/components/ShareModal";
import ProfileEditModal from "@/components/ProfileEditModal";
import { Loader2 } from "lucide-react";

export default function Home() {
  const { user, userProfile, loading: authLoading, updateUserProfileState } = useAuth();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [viewMode, setViewMode] = useState<"public" | "dashboard">("dashboard");
  const [isLoaded, setIsLoaded] = useState(false);
  const [isGlobalAddModalOpen, setIsGlobalAddModalOpen] = useState(false);
  const [isProfileEditModalOpen, setIsProfileEditModalOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [showSamplePreview, setShowSamplePreview] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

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
    ? `${window.location.origin}/${currentUsername}`
    : `/${currentUsername}`;

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 font-sans relative text-slate-100">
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
                className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition"
              >
                안내 화면으로 돌아가기
              </button>
            </div>
            <PublicProfileView profile={profile} />
          </div>
        ) : (
          /* 비로그인 시 친절한 안내 및 구글 로그인 유도 화면 */
          <UnauthenticatedNotice onPreviewSample={() => setShowSamplePreview(true)} />
        )
      ) : (
        /* 로그인 완료된 사용자 화면 */
        <div className="flex-1 flex flex-col">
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
                onProfileChange={(newProf) => {
                  setProfile(newProf);
                  saveStoredProfile(newProf);
                  if (user?.uid) {
                    saveUserProfileToFirebase(user.uid, newProf);
                  }
                }}
                onSwitchToPublicView={() => setViewMode("public")}
                onOpenPreview={() => setIsPreviewModalOpen(true)}
                onOpenShare={() => setIsShareModalOpen(true)}
                onOpenEditProfile={() => setIsProfileEditModalOpen(true)}
              />
            )}
          </div>
        </div>
      )}

      {/* Profile Edit Dialog Modal */}
      {user && (
        <ProfileEditModal
          isOpen={isProfileEditModalOpen}
          onClose={() => setIsProfileEditModalOpen(false)}
          profile={profile}
          onSaveSuccess={(updatedProf) => {
            setProfile(updatedProf);
            saveStoredProfile(updatedProf);
          }}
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
