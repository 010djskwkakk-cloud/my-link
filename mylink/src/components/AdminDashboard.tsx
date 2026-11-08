"use client";

import React, { useState } from "react";
import { UserProfile, LinkBlock, SocialLink, BlockType, SocialPlatform, ThemeConfig } from "@/types/mylink";
import { PRESET_THEMES } from "@/lib/themes";
import PublicProfileView from "./PublicProfileView";
import AddLinkModal from "./AddLinkModal";
import DeleteConfirmModal from "./DeleteConfirmModal";
import LinkBlockCard from "./LinkBlockCard";
import { saveStoredProfile, exportStateToJson, importStateFromJson, resetToDefaultData, getStoredState } from "@/lib/storage";
import { addLinkToFirebase, updateLinkInFirebase, deleteLinkFromFirebase, getLinksFromFirebase, sortByCreatedAtDesc } from "@/lib/firebaseLinks";
import { checkDisplayNameDuplicate, saveUserProfileToFirebase } from "@/lib/userProfile";
import { useAuth } from "@/context/AuthContext";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

import {
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  Eye,
  EyeOff,
  Sparkles,
  BarChart3,
  Paintbrush,
  Link2,
  FileText,
  Video,
  Minus,
  Download,
  Upload,
  RotateCcw,
  RotateCw,
  Check,
  Globe,
  Smartphone,
  Share2,
  Cloud,
  Loader2,
  Edit3,
} from "lucide-react";

interface AdminDashboardProps {
  initialProfile: UserProfile;
  onProfileChange: (newProfile: UserProfile) => void;
  onSwitchToPublicView: () => void;
  onOpenPreview?: () => void;
  onOpenShare?: () => void;
  onOpenEditProfile?: () => void;
}

export default function AdminDashboard({
  initialProfile,
  onProfileChange,
  onSwitchToPublicView,
  onOpenPreview,
  onOpenShare,
  onOpenEditProfile,
}: AdminDashboardProps) {
  const { user } = useAuth();
  const currentUserId = user?.uid || "anonymous";
  const firestorePath = `users/${currentUserId}/links`;

  const [profile, setProfile] = useState<UserProfile>(initialProfile);
  const [activeTab, setActiveTab] = useState<"blocks" | "theme" | "analytics" | "backup">("blocks");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addModalInitialType, setAddModalInitialType] = useState<BlockType>("LINK");
  const [quickTitle, setQuickTitle] = useState("");
  const [quickUrl, setQuickUrl] = useState("");
  const [isQuickAdding, setIsQuickAdding] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [updatingBlockId, setUpdatingBlockId] = useState<string | null>(null);
  const [deleteTargetBlock, setDeleteTargetBlock] = useState<LinkBlock | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // 상위 컴포넌트(Firestore 실시간 변경 등)의 initialProfile 업데이트 반영
  React.useEffect(() => {
    setProfile(initialProfile);
  }, [initialProfile]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const updateProfileState = (updated: UserProfile) => {
    // 변경된 사항이 없으면 업데이트를 진행하지 않음
    if (
      profile.name === updated.name &&
      profile.username === updated.username &&
      profile.bio === updated.bio &&
      profile.profileImageUrl === updated.profileImageUrl &&
      profile.category === updated.category &&
      profile.isVerified === updated.isVerified &&
      profile.theme === updated.theme &&
      profile.socialLinks === updated.socialLinks &&
      profile.blocks === updated.blocks
    ) {
      return;
    }

    setProfile(updated);
    saveStoredProfile(updated);
    if (user?.uid) {
      saveUserProfileToFirebase(user.uid, updated).catch((err) => {
        console.warn("프로필 Firestore 동기화:", err);
      });
    }
    onProfileChange(updated);
  };

  // --- Block CRUD Operations ---
  const handleOpenAddModal = (type: BlockType = "LINK") => {
    setAddModalInitialType(type);
    setIsAddModalOpen(true);
  };

  const handleQuickAddLink = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmedTitle = quickTitle.trim();
    let trimmedUrl = quickUrl.trim();

    if (!trimmedTitle) {
      showToast("링크 제목을 입력해 주세요.");
      return;
    }
    if (!trimmedUrl) {
      showToast("이동할 URL 주소를 입력해 주세요.");
      return;
    }

    if (!/^https?:\/\//i.test(trimmedUrl)) {
      trimmedUrl = `https://${trimmedUrl}`;
    }

    const now = new Date().toISOString();
    const newBlock: LinkBlock = {
      id: `blk_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      type: "LINK",
      title: trimmedTitle,
      subtitle: null,
      url: trimmedUrl,
      thumbnailUrl: null,
      embedUrl: null,
      order: profile.blocks.length + 1,
      isEnabled: true,
      clickCount: 0,
      createdAt: now,
      updatedAt: now,
    };

    try {
      setIsQuickAdding(true);
      await handleAddBlockFromModal(newBlock);
      setQuickTitle("");
      setQuickUrl("");
    } finally {
      setIsQuickAdding(false);
    }
  };

  const handleAddBlockFromModal = async (newBlock: LinkBlock) => {
    setIsSyncing(true);
    const now = new Date().toISOString();
    const blockWithOrder: LinkBlock = {
      ...newBlock,
      order: profile.blocks.length + 1,
      createdAt: newBlock.createdAt || now,
      updatedAt: now,
    };

    // 1. Firebase Firestore (users/{currentUserId}/links)에 저장
    try {
      await addLinkToFirebase(currentUserId, blockWithOrder);
      showToast(`🔥 Firebase에 '${newBlock.title || "새 블록"}'이(가) 저장되었습니다!`);
    } catch (error) {
      console.error("Firebase 저장 오류:", error);
      showToast(`Firebase 저장 실패: 로컬에만 반영되었습니다.`);
    } finally {
      setTimeout(() => setIsSyncing(false), 500);
    }

    // 2. UI 및 로컬 상태 업데이트 (createdAt 최신순 정렬 반영)
    const updatedBlocks = sortByCreatedAtDesc([
      blockWithOrder,
      ...profile.blocks.filter((b) => b.id !== blockWithOrder.id),
    ]);
    updateProfileState({ ...profile, blocks: updatedBlocks });
  };

  const refreshLinksFromFirebase = async () => {
    setIsSyncing(true);
    try {
      const freshLinks = await getLinksFromFirebase(currentUserId);
      updateProfileState({ ...profile, blocks: freshLinks });
      showToast("🔥 Firebase로부터 최신 링크 목록을 갱신했습니다.");
    } catch (error) {
      console.error("Firebase 갱신 실패:", error);
      showToast("Firebase 목록 갱신에 실패했습니다.");
    } finally {
      setTimeout(() => setIsSyncing(false), 500);
    }
  };

  const handleUpdateBlock = async (id: string, fields: Partial<LinkBlock>) => {
    setUpdatingBlockId(id);
    setIsSyncing(true);
    try {
      // 1. Firebase 업데이트 (users/{currentUserId}/links)
      await updateLinkInFirebase(currentUserId, id, fields);
      
      // 2. 갱신형 처리: Firebase에서 최신 목록 다시 불러와서 갱신
      const freshLinks = await getLinksFromFirebase(currentUserId);
      if (freshLinks && freshLinks.length > 0) {
        updateProfileState({ ...profile, blocks: freshLinks });
      } else {
        const updatedBlocks = profile.blocks.map((b) => (b.id === id ? { ...b, ...fields } : b));
        updateProfileState({ ...profile, blocks: updatedBlocks });
      }
      showToast("🔥 Firebase에 수정 내용이 저장 및 갱신되었습니다!");
    } catch (error) {
      console.error("Firebase 업데이트 오류:", error);
      showToast("Firebase 수정 실패: 로컬에만 반영되었습니다.");
      const updatedBlocks = profile.blocks.map((b) => (b.id === id ? { ...b, ...fields } : b));
      updateProfileState({ ...profile, blocks: updatedBlocks });
    } finally {
      setUpdatingBlockId(null);
      setTimeout(() => setIsSyncing(false), 500);
    }
  };

  const handleOpenDeleteModal = (block: LinkBlock) => {
    setDeleteTargetBlock(block);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetBlock) return;
    const blockId = deleteTargetBlock.id;
    const blockTitle = deleteTargetBlock.title || "링크";

    setUpdatingBlockId(blockId);
    setIsSyncing(true);
    try {
      // 1. Firebase 삭제 (users/{currentUserId}/links)
      await deleteLinkFromFirebase(currentUserId, blockId);

      // 2. 갱신형 처리: Firebase에서 최신 목록 다시 불러와서 갱신
      const freshLinks = await getLinksFromFirebase(currentUserId);
      updateProfileState({ ...profile, blocks: freshLinks });
      showToast(`🗑️ '${blockTitle}' 삭제 및 Firebase 갱신 완료!`);
    } catch (error) {
      console.error("Firebase 삭제 오류:", error);
      showToast("Firebase 삭제 실패: 로컬에만 반영되었습니다.");
      const updatedBlocks = profile.blocks.filter((b) => b.id !== blockId);
      updateProfileState({ ...profile, blocks: updatedBlocks });
    } finally {
      setUpdatingBlockId(null);
      setTimeout(() => setIsSyncing(false), 500);
    }
  };

  const handleMoveBlock = (index: number, direction: "up" | "down") => {
    const newBlocks = [...profile.blocks];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newBlocks.length) return;

    const temp = newBlocks[index];
    newBlocks[index] = newBlocks[targetIndex];
    newBlocks[targetIndex] = temp;

    const reordered = newBlocks.map((b, i) => ({ ...b, order: i + 1 }));
    updateProfileState({ ...profile, blocks: reordered });
  };

  // --- Social Links Operations ---
  const handleAddSocial = (platform: SocialPlatform) => {
    const exists = profile.socialLinks.some((s) => s.platform === platform);
    if (exists) {
      showToast(`${platform} 이미 등록되어 있습니다.`);
      return;
    }
    const newSoc: SocialLink = {
      id: `soc_${Date.now()}`,
      platform,
      url: platform === "email" ? "mailto:your@email.com" : `https://${platform}.com/username`,
      order: profile.socialLinks.length + 1,
      isEnabled: true,
    };
    updateProfileState({ ...profile, socialLinks: [...profile.socialLinks, newSoc] });
  };

  const handleUpdateSocial = (id: string, fields: Partial<SocialLink>) => {
    const updated = profile.socialLinks.map((s) => (s.id === id ? { ...s, ...fields } : s));
    updateProfileState({ ...profile, socialLinks: updated });
  };

  const handleDeleteSocial = (id: string) => {
    const updated = profile.socialLinks.filter((s) => s.id !== id);
    updateProfileState({ ...profile, socialLinks: updated });
  };

  // --- Theme Selection ---
  const handleSelectPresetTheme = (presetId: string) => {
    const found = PRESET_THEMES.find((t) => t.id === presetId);
    if (found) {
      updateProfileState({ ...profile, theme: found.config });
      showToast(`'${found.name}' 테마가 적용되었습니다.`);
    }
  };

  const handleUpdateTheme = (fields: Partial<ThemeConfig>) => {
    updateProfileState({
      ...profile,
      theme: { ...profile.theme, ...fields },
    });
  };

  // --- Backup & Restore ---
  const handleExport = () => {
    exportStateToJson();
    showToast("백업 JSON 파일이 다운로드되었습니다.");
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const importedState = importStateFromJson(content);
      if (importedState) {
        setProfile(importedState.profile);
        onProfileChange(importedState.profile);
        showToast("데이터 복원이 완료되었습니다!");
      } else {
        alert("올바르지 않은 JSON 데이터 파일입니다.");
      }
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    if (confirm("정말로 모든 설정을 초기 데모 상태로 초기화하시겠습니까?")) {
      const defaultState = resetToDefaultData();
      setProfile(defaultState.profile);
      onProfileChange(defaultState.profile);
      showToast("기본 상태로 초기화되었습니다.");
    }
  };

  // Analytics Metrics
  const analyticsData = getStoredState().analytics;
  const totalViews = analyticsData.filter((a) => a.type === "page_view").length + 120;
  const totalClicks = profile.blocks.reduce((sum, b) => sum + (b.clickCount || 0), 0);
  const ctr = totalViews > 0 ? ((totalClicks / totalViews) * 100).toFixed(1) : "0.0";

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Toast popup */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bg-indigo-600 text-white font-semibold text-xs px-4 py-2 rounded-full shadow-2xl animate-in fade-in flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Navbar */}
      <header className="bg-slate-900 border-b border-slate-800 px-4 sm:px-6 py-3 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center font-black text-white text-lg shadow-lg">
            M
          </div>
          <div>
            <h1 className="font-bold text-sm sm:text-base leading-tight">MyLink 대시보드</h1>
            <p className="text-[11px] text-slate-400">@{profile.username} 관리기</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleOpenAddModal("LINK")}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs transition shadow-lg shadow-indigo-600/30 hover:scale-105"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>+ 신규 링크 추가 (다이얼로그)</span>
          </button>
          <button
            onClick={onSwitchToPublicView}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition border border-slate-700"
          >
            <Eye className="w-4 h-4" />
            <span className="hidden sm:inline">공개 프로필 보기</span>
          </button>
        </div>
      </header>

      {/* Main Container - Split View */}
      <div className="flex-1 max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 p-4 sm:p-6">
        {/* Left Control Panel (7 Cols) */}
        <div className="lg:col-span-7 flex flex-col space-y-6">
          {/* Navigation Tabs */}
          <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs sm:text-sm font-medium">
            <button
              onClick={() => setActiveTab("blocks")}
              className={`flex-1 py-2.5 px-3 rounded-lg flex items-center justify-center gap-2 transition ${
                activeTab === "blocks" ? "bg-indigo-600 text-white font-bold shadow" : "text-slate-400 hover:text-white"
              }`}
            >
              <Link2 className="w-4 h-4" />
              <span>프로필 & 링크</span>
            </button>
            <button
              onClick={() => setActiveTab("theme")}
              className={`flex-1 py-2.5 px-3 rounded-lg flex items-center justify-center gap-2 transition ${
                activeTab === "theme" ? "bg-indigo-600 text-white font-bold shadow" : "text-slate-400 hover:text-white"
              }`}
            >
              <Paintbrush className="w-4 h-4" />
              <span>테마 커스텀</span>
            </button>
            <button
              onClick={() => setActiveTab("analytics")}
              className={`flex-1 py-2.5 px-3 rounded-lg flex items-center justify-center gap-2 transition ${
                activeTab === "analytics" ? "bg-indigo-600 text-white font-bold shadow" : "text-slate-400 hover:text-white"
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>통계</span>
            </button>
            <button
              onClick={() => setActiveTab("backup")}
              className={`flex-1 py-2.5 px-3 rounded-lg flex items-center justify-center gap-2 transition ${
                activeTab === "backup" ? "bg-indigo-600 text-white font-bold shadow" : "text-slate-400 hover:text-white"
              }`}
            >
              <Download className="w-4 h-4" />
              <span>백업/설정</span>
            </button>
          </div>

          {/* TAB 1: BLOCKS & PROFILE EDITOR */}
          {activeTab === "blocks" && (
            <div className="space-y-6">
              {/* Prominent Add Link Box at Top of Editor */}
              <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-purple-950 border-2 border-indigo-500/50 p-4 sm:p-5 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
                <div className="flex items-center gap-3 text-center sm:text-left">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-600/30 border border-indigo-500/50 flex items-center justify-center shrink-0">
                    <Sparkles className="w-6 h-6 text-indigo-400" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-extrabold text-base text-white">신규 링크 추가 (다이얼로그)</h3>
                      <span className="text-[10px] bg-indigo-600/40 text-indigo-300 border border-indigo-500/40 px-2 py-0.5 rounded-full font-mono flex items-center gap-1">
                        <Cloud className="w-3 h-3 text-indigo-400" /> Firebase: {firestorePath}
                      </span>
                      {isSyncing ? (
                        <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded-full font-mono flex items-center gap-1 animate-pulse">
                          <Loader2 className="w-3 h-3 animate-spin text-amber-400" /> 동기화 중...
                        </span>
                      ) : (
                        <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded-full font-mono flex items-center gap-1">
                          <Check className="w-3 h-3 text-emerald-400" /> 실시간 최신순 연동
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-300 mt-0.5">추가된 링크는 Firebase({firestorePath})에 실시간으로 저장됩니다.</p>
                  </div>
                </div>
                <button
                  onClick={() => handleOpenAddModal("LINK")}
                  className="w-full sm:w-auto py-3 px-5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-extrabold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 transition shadow-lg shadow-indigo-600/40 hover:scale-105 shrink-0"
                >
                  <Plus className="w-4.5 h-4.5 stroke-[3]" /> + 신규 링크 추가하기
                </button>
              </div>
              {/* Profile Info Form Card */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-indigo-400" /> 기본 프로필 정보
                    </CardTitle>
                    {onOpenEditProfile && (
                      <button
                        onClick={onOpenEditProfile}
                        className="py-1 px-2.5 rounded-lg bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 hover:text-white border border-indigo-500/40 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                        title="모달 팝업으로 상세 프로필 및 중복 확인 수정"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>프로필 수정 (모달 & 중복 확인)</span>
                      </button>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-xs font-semibold text-slate-400">
                          이름 / Display Name
                        </label>
                        {onOpenEditProfile && (
                          <button
                            type="button"
                            onClick={onOpenEditProfile}
                            className="text-[10px] text-indigo-400 hover:text-indigo-300 font-semibold underline underline-offset-2"
                          >
                            중복 확인하기
                          </button>
                        )}
                      </div>
                      <Input
                        type="text"
                        value={profile.name}
                        onChange={(e) => updateProfileState({ ...profile, name: e.target.value })}
                        placeholder="표시할 이름"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">고유 핸들 (@username)</label>
                      <Input
                        type="text"
                        value={profile.username}
                        onChange={(e) => updateProfileState({ ...profile, username: e.target.value.toLowerCase().replace(/\s+/g, "_") })}
                        placeholder="username"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">한 줄 소개 (Bio)</label>
                    <Textarea
                      rows={2}
                      value={profile.bio}
                      onChange={(e) => updateProfileState({ ...profile, bio: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">프로필 이미지 URL</label>
                      <Input
                        type="text"
                        value={profile.profileImageUrl}
                        onChange={(e) => updateProfileState({ ...profile, profileImageUrl: e.target.value })}
                        placeholder="https://..."
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">카테고리</label>
                      <Input
                        type="text"
                        value={profile.category}
                        onChange={(e) => updateProfileState({ ...profile, category: e.target.value })}
                        placeholder="Creator, Developer, etc."
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="checkbox"
                      id="verifiedCheck"
                      checked={profile.isVerified}
                      onChange={(e) => updateProfileState({ ...profile, isVerified: e.target.checked })}
                      className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 accent-indigo-600"
                    />
                    <label htmlFor="verifiedCheck" className="text-xs font-semibold text-slate-300 cursor-pointer">
                      공식 인증 뱃지 (Verified Check) 표시
                    </label>
                  </div>
                </CardContent>
              </Card>

              {/* Social Links Manager */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="w-4 h-4" /> 소셜 아이콘 바
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {(["youtube", "instagram", "github", "twitter", "email", "tiktok", "website", "discord"] as SocialPlatform[]).map(
                      (p) => (
                        <button
                          key={p}
                          onClick={() => handleAddSocial(p)}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-lg flex items-center gap-1 border border-slate-700 transition"
                        >
                          <Plus className="w-3 h-3" /> {p}
                        </button>
                      )
                    )}
                  </div>

                  <div className="space-y-2">
                    {profile.socialLinks.map((soc) => (
                      <div key={soc.id} className="flex items-center gap-2 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                        <span className="font-semibold text-xs uppercase text-indigo-400 w-20 truncate">{soc.platform}</span>
                        <Input
                          type="text"
                          value={soc.url}
                          onChange={(e) => handleUpdateSocial(soc.id, { url: e.target.value })}
                          className="flex-1 h-8 text-xs"
                        />
                        <button
                          onClick={() => handleUpdateSocial(soc.id, { isEnabled: !soc.isEnabled })}
                          className={`p-1.5 rounded ${soc.isEnabled ? "text-emerald-400 hover:bg-emerald-950" : "text-slate-500 hover:bg-slate-800"}`}
                          title={soc.isEnabled ? "활성화됨" : "비활성화됨"}
                        >
                          {soc.isEnabled ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() => handleDeleteSocial(soc.id)}
                          className="p-1.5 text-rose-400 hover:bg-rose-950 rounded transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Add Block Bar */}
              <div className="space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm text-slate-300 flex items-center gap-2">
                      <Link2 className="w-4 h-4 text-indigo-400" /> 링크 블록 목록 ({profile.blocks.length})
                    </h3>
                    <button
                      type="button"
                      onClick={refreshLinksFromFirebase}
                      disabled={isSyncing}
                      className="px-2.5 py-1 text-xs rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                      title={`Firebase(${firestorePath})에서 최신 데이터 다시 갱신`}
                    >
                      <RotateCw className={`w-3 h-3 text-indigo-400 ${isSyncing ? "animate-spin" : ""}`} />
                      <span>목록 갱신</span>
                    </button>
                  </div>
                  <button
                    onClick={() => handleOpenAddModal("LINK")}
                    className="py-2 px-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition shadow-lg shadow-indigo-600/30"
                  >
                    <Plus className="w-4 h-4 stroke-[3]" /> 신규 링크 추가 (다이얼로그)
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    onClick={() => handleOpenAddModal("LINK")}
                    className="py-2.5 px-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition shadow"
                  >
                    <Plus className="w-4 h-4" /> 웹 링크
                  </button>
                  <button
                    onClick={() => handleOpenAddModal("VIDEO_EMBED")}
                    className="py-2.5 px-3 bg-red-600 hover:bg-red-500 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition shadow"
                  >
                    <Video className="w-4 h-4" /> 유튜브 영상
                  </button>
                  <button
                    onClick={() => handleOpenAddModal("HEADER")}
                    className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition border border-slate-700"
                  >
                    <FileText className="w-4 h-4" /> 헤더 타이틀
                  </button>
                  <button
                    onClick={() => handleOpenAddModal("DIVIDER")}
                    className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition border border-slate-700"
                  >
                    <Minus className="w-4 h-4" /> 구분선
                  </button>
                </div>

                {/* 빠른 웹 링크 직접 입력 및 저장 폼 */}
                <form
                  onSubmit={handleQuickAddLink}
                  className="bg-slate-900 border-2 border-indigo-500/40 p-3.5 rounded-xl space-y-2.5 shadow-lg"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                      ⚡ 간편 웹 링크 입력 및 즉시 저장
                    </span>
                    <span className="text-[10px] text-slate-400">링크 제목과 주소를 적고 저장 버튼을 누르세요</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <div className="sm:col-span-5">
                      <Input
                        type="text"
                        placeholder="링크 제목 (예: 공식 네이버 스마트스토어)"
                        value={quickTitle}
                        onChange={(e) => setQuickTitle(e.target.value)}
                        className="h-9 text-xs bg-slate-950 border-slate-700"
                      />
                    </div>
                    <div className="sm:col-span-5">
                      <Input
                        type="text"
                        placeholder="이동할 URL (예: https://smartstore.naver.com)"
                        value={quickUrl}
                        onChange={(e) => setQuickUrl(e.target.value)}
                        className="h-9 text-xs bg-slate-950 border-slate-700"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <button
                        type="submit"
                        disabled={isQuickAdding}
                        className="w-full h-9 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition shadow shadow-indigo-600/30 cursor-pointer disabled:opacity-50"
                      >
                        {isQuickAdding ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>저장 중...</span>
                          </>
                        ) : (
                          <>
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                            <span>저장하기</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </form>
              </div>

              {/* Block List Items */}
              <div className="space-y-3">
                {profile.blocks.length === 0 ? (
                  <div className="text-center py-12 border-2 border-dashed border-slate-800 rounded-2xl p-6 bg-slate-900/30">
                    <p className="text-slate-400 text-sm font-semibold">등록된 링크 블록이 없습니다.</p>
                    <p className="text-slate-500 text-xs mt-1">상단의 '+ 신규 링크 추가' 버튼을 눌러 첫 번째 링크를 추가해 보세요.</p>
                  </div>
                ) : (
                  profile.blocks.map((block, idx) => (
                    <LinkBlockCard
                      key={block.id}
                      block={block}
                      index={idx}
                      totalBlocks={profile.blocks.length}
                      isUpdating={updatingBlockId === block.id}
                      onUpdate={handleUpdateBlock}
                      onDeleteRequest={handleOpenDeleteModal}
                      onMoveUp={() => handleMoveBlock(idx, "up")}
                      onMoveDown={() => handleMoveBlock(idx, "down")}
                      onToggleEnabled={() => handleUpdateBlock(block.id, { isEnabled: !block.isEnabled })}
                    />
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 2: THEMES & DESIGN CUSTOMIZER */}
          {activeTab === "theme" && (
            <div className="space-y-6">
              {/* Preset Theme Selection Grid */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Paintbrush className="w-4 h-4" /> 프리셋 디자인 테마 (10종)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    {PRESET_THEMES.map((themePreset) => {
                      const isSelected = profile.theme.preset === themePreset.id;
                      return (
                        <button
                          key={themePreset.id}
                          onClick={() => handleSelectPresetTheme(themePreset.id)}
                          className={`p-3 rounded-xl border text-left transition relative flex flex-col items-center gap-2 ${
                            isSelected ? "border-indigo-500 ring-2 ring-indigo-500/50 bg-slate-800" : "border-slate-800 hover:border-slate-700 bg-slate-950"
                          }`}
                        >
                          <div
                            className="w-full h-14 rounded-lg flex items-center justify-center p-1 border border-white/10"
                            style={{ background: themePreset.previewBg }}
                          >
                            <div
                              className="w-full h-6 rounded flex items-center justify-center text-[10px] font-bold"
                              style={{ background: themePreset.previewCard, color: themePreset.previewAccent }}
                            >
                              Card
                            </div>
                          </div>
                          <span className="text-[11px] font-semibold truncate w-full text-center text-slate-300">
                            {themePreset.name.split(" ")[0]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Detailed Style Customization */}
              <Card>
                <CardHeader>
                  <CardTitle>세부 스타일 커스텀</CardTitle>
                </CardHeader>
                <CardContent className="space-y-5">
                  {/* Button Style Selector */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-2">버튼 스타일</label>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      {[
                        { id: "rounded-full", label: "둥근 형태" },
                        { id: "rounded-lg", label: "약간 둥근" },
                        { id: "rounded-none", label: "직사각형" },
                        { id: "outline", label: "아웃라인" },
                        { id: "shadow", label: "레트로 섀도우" },
                      ].map((btnStyle) => (
                        <button
                          key={btnStyle.id}
                          onClick={() => handleUpdateTheme({ buttonStyle: btnStyle.id as any })}
                          className={`py-2 px-2 text-xs font-medium rounded-lg border transition ${
                            profile.theme.buttonStyle === btnStyle.id
                              ? "border-indigo-500 bg-indigo-600/20 text-indigo-300"
                              : "border-slate-800 bg-slate-950 text-slate-400 hover:text-white"
                          }`}
                        >
                          {btnStyle.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Font Selector */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-2">폰트 스타일</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[
                        { id: "sans", label: "샌세리프 (기본)" },
                        { id: "serif", label: "세리프 (명조)" },
                        { id: "mono", label: "고딕/모노스페이스" },
                        { id: "handwriting", label: "캐주얼 손글씨" },
                      ].map((f) => (
                        <button
                          key={f.id}
                          onClick={() => handleUpdateTheme({ fontFamily: f.id as any })}
                          className={`py-2 px-2 text-xs font-medium rounded-lg border transition ${
                            profile.theme.fontFamily === f.id
                              ? "border-indigo-500 bg-indigo-600/20 text-indigo-300"
                              : "border-slate-800 bg-slate-950 text-slate-400 hover:text-white"
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Colors Controls */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">배경색 (Background)</label>
                      <input
                        type="color"
                        value={profile.theme.backgroundColor || "#0f172a"}
                        onChange={(e) => handleUpdateTheme({ bgType: "solid", backgroundColor: e.target.value })}
                        className="w-full h-9 bg-slate-950 border border-slate-700 rounded-lg p-1 cursor-pointer"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">버튼/카드 배경색</label>
                      <input
                        type="color"
                        value={profile.theme.buttonColor || profile.theme.cardBackgroundColor || "#1e293b"}
                        onChange={(e) => handleUpdateTheme({ buttonColor: e.target.value, cardBackgroundColor: e.target.value })}
                        className="w-full h-9 bg-slate-950 border border-slate-700 rounded-lg p-1 cursor-pointer"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">텍스트 색상</label>
                      <input
                        type="color"
                        value={profile.theme.textColor || "#ffffff"}
                        onChange={(e) => handleUpdateTheme({ textColor: e.target.value, buttonTextColor: e.target.value })}
                        className="w-full h-9 bg-slate-950 border border-slate-700 rounded-lg p-1 cursor-pointer"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* TAB 3: ANALYTICS */}
          {activeTab === "analytics" && (
            <div className="space-y-6">
              {/* Summary Metrics Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Card className="text-center">
                  <CardHeader className="p-4 pb-1">
                    <span className="text-xs font-semibold text-slate-400 uppercase">총 방문자 수</span>
                  </CardHeader>
                  <CardContent className="p-4 pt-0">
                    <div className="text-3xl font-black text-white">{totalViews.toLocaleString()}</div>
                  </CardContent>
                </Card>

                <Card className="text-center">
                  <CardHeader className="p-4 pb-1">
                    <span className="text-xs font-semibold text-slate-400 uppercase">총 링크 클릭 수</span>
                  </CardHeader>
                  <CardContent className="p-4 pt-0">
                    <div className="text-3xl font-black text-indigo-400">{totalClicks.toLocaleString()}</div>
                  </CardContent>
                </Card>

                <Card className="text-center">
                  <CardHeader className="p-4 pb-1">
                    <span className="text-xs font-semibold text-slate-400 uppercase">평균 클릭률 (CTR)</span>
                  </CardHeader>
                  <CardContent className="p-4 pt-0">
                    <div className="text-3xl font-black text-emerald-400">{ctr}%</div>
                  </CardContent>
                </Card>
              </div>

              {/* Popular Links Table */}
              <Card>
                <CardHeader>
                  <CardTitle>인기 링크 클릭 순위</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {profile.blocks
                    .filter((b) => b.type === "LINK" || b.type === "VIDEO_EMBED")
                    .sort((a, b) => (b.clickCount || 0) - (a.clickCount || 0))
                    .slice(0, 5)
                    .map((block, i) => {
                      const share = totalClicks > 0 ? (((block.clickCount || 0) / totalClicks) * 100).toFixed(1) : 0;
                      return (
                        <div key={block.id} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-slate-300 truncate max-w-[280px]">
                              {i + 1}. {block.title}
                            </span>
                            <span className="font-mono text-indigo-400 font-semibold">
                              {block.clickCount || 0}회 ({share}%)
                            </span>
                          </div>
                          <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                            <div
                              className="bg-indigo-500 h-full rounded-full transition-all duration-500"
                              style={{ width: `${Math.min(100, Number(share))}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                </CardContent>
              </Card>
            </div>
          )}

          {/* TAB 4: BACKUP & SETTINGS */}
          {activeTab === "backup" && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>데이터 백업 및 복원</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-xs text-slate-400 leading-relaxed">
                    마이링크는 백엔드 서버 없이 웹 브라우저의 <strong className="text-slate-200">LocalStorage</strong>에 안전하게 저장됩니다.
                    다른 기기나 브라우저로 백업하고 싶다면 JSON 파일로 내보내세요.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <button
                      onClick={handleExport}
                      className="py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-2 transition shadow"
                    >
                      <Download className="w-4 h-4" /> JSON 데이터 내보내기
                    </button>

                    <label className="py-3 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-xl flex items-center justify-center gap-2 transition border border-slate-700 cursor-pointer">
                      <Upload className="w-4 h-4 text-indigo-400" /> JSON 파일 불러오기
                      <input type="file" accept=".json" onChange={handleImportFile} className="hidden" />
                    </label>
                  </div>

                  <div className="pt-4 border-t border-slate-800">
                    <button
                      onClick={handleReset}
                      className="py-2.5 px-4 bg-rose-950/60 hover:bg-rose-900 border border-rose-800 text-rose-300 font-semibold text-xs rounded-xl flex items-center gap-2 transition"
                    >
                      <RotateCcw className="w-4 h-4" /> 기본 데모 상태로 초기화
                    </button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {/* Right Live Preview Panel (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div className="sticky top-20 w-full flex flex-col items-center">
            <div className="w-full max-w-[340px] flex items-center justify-between text-xs font-semibold text-slate-400 mb-3 px-1">
              <div className="flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-indigo-400" />
                <span>실시간 모바일 렌더링 프리뷰</span>
              </div>
              {onOpenShare && (
                <button
                  onClick={onOpenShare}
                  className="flex items-center gap-1 text-[11px] text-indigo-300 hover:text-white bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-800 px-2.5 py-1 rounded-lg transition shadow-sm cursor-pointer"
                >
                  <Share2 className="w-3 h-3 text-indigo-400" />
                  <span>프로필 공유</span>
                </button>
              )}
            </div>

            {/* Smartphone Chassis Frame */}
            <div className="w-full max-w-[340px] h-[660px] bg-slate-950 border-[10px] border-slate-900 rounded-[44px] shadow-2xl overflow-hidden relative flex flex-col ring-1 ring-slate-800">
              {/* Camera Notch */}
              <div className="w-32 h-5 bg-slate-900 rounded-b-xl absolute top-0 left-1/2 -translate-x-1/2 z-30 flex items-center justify-center">
                <div className="w-3 h-3 rounded-full bg-slate-950" />
              </div>

              {/* Scrollable Mobile Screen Content */}
              <div className="w-full h-full overflow-y-auto pt-6">
                <PublicProfileView profile={profile} isEmbed={true} onProfileUpdate={() => setProfile({ ...profile })} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add Link Block Dialog Modal */}
      <AddLinkModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddBlockFromModal}
        initialType={addModalInitialType}
      />

      {/* Delete Confirmation Dialog Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        linkTitle={deleteTargetBlock?.title || "선택한 링크"}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setDeleteTargetBlock(null);
        }}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
