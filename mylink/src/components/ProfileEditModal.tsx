"use client";

import React, { useState, useEffect } from "react";
import { UserProfile } from "@/types/mylink";
import {
  checkDisplayNameDuplicate,
  checkUsernameDuplicate,
  saveUserProfileToFirebase,
} from "@/lib/userProfile";
import { useAuth } from "@/context/AuthContext";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  X,
  User,
  Check,
  AlertCircle,
  Loader2,
  Sparkles,
  Link as LinkIcon,
  Image as ImageIcon,
  ShieldCheck,
  HelpCircle,
} from "lucide-react";

interface ProfileEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  onSaveSuccess: (updatedProfile: UserProfile) => void;
}

export default function ProfileEditModal({
  isOpen,
  onClose,
  profile,
  onSaveSuccess,
}: ProfileEditModalProps) {
  const { user, updateUserProfileState } = useAuth();
  const currentUserId = user?.uid || profile.id;

  // Form State
  const [displayName, setDisplayName] = useState(profile.name || "");
  const [username, setUsername] = useState(profile.username || "");
  const [bio, setBio] = useState(profile.bio || "");
  const [profileImageUrl, setProfileImageUrl] = useState(profile.profileImageUrl || "");
  const [category, setCategory] = useState(profile.category || "");
  const [isVerified, setIsVerified] = useState(profile.isVerified || false);

  // Validation & Duplicate Check Status
  const [isCheckingDisplayName, setIsCheckingDisplayName] = useState(false);
  const [displayNameStatus, setDisplayNameStatus] = useState<{
    checked: boolean;
    available: boolean;
    message: string;
  }>({
    checked: true,
    available: true,
    message: "현재 사용 중인 이름입니다.",
  });

  const [isCheckingUsername, setIsCheckingUsername] = useState(false);
  const [usernameStatus, setUsernameStatus] = useState<{
    checked: boolean;
    available: boolean;
    message: string;
  }>({
    checked: true,
    available: true,
    message: "현재 사용 중인 핸들입니다.",
  });

  const [isSaving, setIsSaving] = useState(false);
  const [generalError, setGeneralError] = useState<string | null>(null);

  // 변경된 사항이 있는지 실시간 계산
  const trimmedDisplayName = displayName.trim();
  const trimmedUsername = username.trim().toLowerCase();
  const trimmedBio = bio.trim();
  const trimmedProfileImageUrl = profileImageUrl.trim();
  const trimmedCategory = category.trim();

  const isChanged =
    trimmedDisplayName !== (profile.name || "").trim() ||
    trimmedUsername !== (profile.username || "").trim().toLowerCase() ||
    trimmedBio !== (profile.bio || "").trim() ||
    trimmedProfileImageUrl !== (profile.profileImageUrl || "").trim() ||
    trimmedCategory !== (profile.category || "").trim() ||
    isVerified !== (profile.isVerified || false);

  // 모달 열릴 때 기존 프로필 정보로 폼 초기화
  useEffect(() => {
    if (isOpen) {
      setDisplayName(profile.name || "");
      setUsername(profile.username || "");
      setBio(profile.bio || "");
      setProfileImageUrl(profile.profileImageUrl || "");
      setCategory(profile.category || "");
      setIsVerified(profile.isVerified || false);
      setDisplayNameStatus({
        checked: true,
        available: true,
        message: "현재 사용 중인 이름입니다.",
      });
      setUsernameStatus({
        checked: true,
        available: true,
        message: "현재 사용 중인 핸들입니다.",
      });
      setGeneralError(null);
    }
  }, [isOpen, profile]);

  if (!isOpen) return null;

  // 1. Display Name 변경 시 중복 확인 상태 리셋
  const handleDisplayNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVal = e.target.value;
    setDisplayName(newVal);
    if (newVal.trim() === profile.name) {
      setDisplayNameStatus({
        checked: true,
        available: true,
        message: "기존에 사용 중인 이름입니다.",
      });
    } else {
      setDisplayNameStatus({
        checked: false,
        available: false,
        message: "변경 후 중복 확인이 필요합니다.",
      });
    }
  };

  // 2. Display Name 중복 확인 버튼 클릭
  const handleCheckDisplayName = async () => {
    if (!displayName.trim()) {
      setDisplayNameStatus({
        checked: true,
        available: false,
        message: "표시 이름을 입력해 주세요.",
      });
      return;
    }

    try {
      setIsCheckingDisplayName(true);
      const res = await checkDisplayNameDuplicate(displayName.trim(), currentUserId);
      setDisplayNameStatus({
        checked: true,
        available: res.available,
        message: res.message,
      });
    } catch {
      setDisplayNameStatus({
        checked: true,
        available: false,
        message: "중복 확인 중 오류가 발생했습니다.",
      });
    } finally {
      setIsCheckingDisplayName(false);
    }
  };

  // 3. Username 변경 시 중복 확인 상태 리셋
  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value.toLowerCase().replace(/\s+/g, "_");
    setUsername(rawVal);
    if (rawVal.trim() === profile.username) {
      setUsernameStatus({
        checked: true,
        available: true,
        message: "기존에 사용 중인 핸들입니다.",
      });
    } else {
      setUsernameStatus({
        checked: false,
        available: false,
        message: "변경 후 중복 확인이 필요합니다.",
      });
    }
  };

  // 4. Username 중복 확인 버튼 클릭
  const handleCheckUsername = async () => {
    if (!username.trim()) {
      setUsernameStatus({
        checked: true,
        available: false,
        message: "고유 핸들을 입력해 주세요.",
      });
      return;
    }

    try {
      setIsCheckingUsername(true);
      const res = await checkUsernameDuplicate(username.trim(), currentUserId);
      setUsernameStatus({
        checked: true,
        available: res.available,
        message: res.message,
      });
    } catch {
      setUsernameStatus({
        checked: true,
        available: false,
        message: "중복 확인 중 오류가 발생했습니다.",
      });
    } finally {
      setIsCheckingUsername(false);
    }
  };

  // 5. 프로필 저장
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError(null);

    // 변경된 사항이 전혀 없는 경우 업데이트를 진행하지 않고 종료
    if (!isChanged) {
      onClose();
      return;
    }

    const trimmedDisplayName = displayName.trim();
    const trimmedUsername = username.trim().toLowerCase();

    if (!trimmedDisplayName) {
      setGeneralError("표시 이름(Display Name)을 입력해 주세요.");
      return;
    }

    if (!trimmedUsername) {
      setGeneralError("고유 핸들(@username)을 입력해 주세요.");
      return;
    }

    // 이름이 변경되었는데 중복 확인을 통과하지 않은 경우 자동 검증
    if (trimmedDisplayName !== profile.name && (!displayNameStatus.checked || !displayNameStatus.available)) {
      setIsCheckingDisplayName(true);
      const nameCheck = await checkDisplayNameDuplicate(trimmedDisplayName, currentUserId);
      setIsCheckingDisplayName(false);
      setDisplayNameStatus({
        checked: true,
        available: nameCheck.available,
        message: nameCheck.message,
      });
      if (!nameCheck.available) {
        setGeneralError("표시 이름(Display Name) 중복 확인을 통과해야 합니다.");
        return;
      }
    }

    // 핸들이 변경되었는데 중복 확인을 통과하지 않은 경우 자동 검증
    if (trimmedUsername !== profile.username && (!usernameStatus.checked || !usernameStatus.available)) {
      setIsCheckingUsername(true);
      const usernameCheck = await checkUsernameDuplicate(trimmedUsername, currentUserId);
      setIsCheckingUsername(false);
      setUsernameStatus({
        checked: true,
        available: usernameCheck.available,
        message: usernameCheck.message,
      });
      if (!usernameCheck.available) {
        setGeneralError("고유 핸들(@username) 중복 확인을 통과해야 합니다.");
        return;
      }
    }

    try {
      setIsSaving(true);
      const updatedProfile: UserProfile = {
        ...profile,
        name: trimmedDisplayName,
        username: trimmedUsername,
        bio: bio.trim(),
        profileImageUrl: profileImageUrl.trim(),
        category: category.trim(),
        isVerified,
        updatedAt: new Date().toISOString(),
      };

      // 1. Firestore users/{uid} 문서에 영구 저장
      if (user?.uid) {
        await saveUserProfileToFirebase(user.uid, updatedProfile);
      }

      // 2. AuthContext에 반영
      updateUserProfileState({
        displayName: trimmedDisplayName,
        username: trimmedUsername,
        photoURL: profileImageUrl.trim(),
        bio: bio.trim(),
        category: category.trim(),
      });

      // 3. 콜백 호출
      onSaveSuccess(updatedProfile);
      onClose();
    } catch (err: any) {
      console.error("프로필 저장 실패:", err);
      setGeneralError(err.message || "프로필 저장 중 문제가 발생했습니다.");
    } finally {
      setIsSaving(false);
    }
  };

  // 빠른 기본 아바타 선택
  const handleSelectSampleAvatar = (url: string) => {
    setProfileImageUrl(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
              <User className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">프로필 정보 수정</h3>
              <p className="text-[11px] text-slate-400">Display Name 및 프로필 상세 정보를 수정합니다.</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSave} className="overflow-y-auto p-5 space-y-5 text-xs text-slate-200">
          {generalError && (
            <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-800 text-rose-200 flex items-center gap-2 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{generalError}</span>
            </div>
          )}

          {/* 1. Display Name (표시 이름) + 중복 확인 버튼 */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="font-bold text-slate-300 flex items-center gap-1.5">
                <span>표시 이름 (Display Name)</span>
                <span className="text-rose-400">*</span>
              </label>
              <span className="text-[10px] text-slate-400">화면에 노출되는 닉네임 (중복 확인 지원)</span>
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <Input
                  type="text"
                  value={displayName}
                  onChange={handleDisplayNameChange}
                  placeholder="예: 알렉스, 홍길동, MyStudio"
                  maxLength={20}
                  className={`h-10 text-xs bg-slate-950 border-slate-700 pr-8 ${
                    displayNameStatus.checked
                      ? displayNameStatus.available
                        ? "border-emerald-500 focus:border-emerald-500"
                        : "border-rose-500 focus:border-rose-500"
                      : "border-slate-700"
                  }`}
                />
                {displayNameStatus.checked && (
                  <div className="absolute right-2.5 top-1/2 -translate-y-1/2">
                    {displayNameStatus.available ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-rose-400" />
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleCheckDisplayName}
                disabled={isCheckingDisplayName || !displayName.trim()}
                className="px-3.5 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-600 text-white font-bold text-xs transition flex items-center gap-1.5 shrink-0 shadow shadow-indigo-600/30 cursor-pointer disabled:cursor-not-allowed"
              >
                {isCheckingDisplayName ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>확인 중...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                    <span>중복 확인</span>
                  </>
                )}
              </button>
            </div>

            {/* Display Name Status Message */}
            <div className="flex items-center gap-1 pt-0.5 text-[11px]">
              {displayNameStatus.checked ? (
                <span
                  className={
                    displayNameStatus.available
                      ? "text-emerald-400 font-medium flex items-center gap-1"
                      : "text-rose-400 font-medium flex items-center gap-1"
                  }
                >
                  {displayNameStatus.available ? "✓" : "✕"} {displayNameStatus.message}
                </span>
              ) : (
                <span className="text-amber-400 font-medium flex items-center gap-1">
                  ⚠ {displayNameStatus.message}
                </span>
              )}
            </div>
          </div>

          {/* 2. Username (고유 핸들 / URL) + 중복 확인 버튼 */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="font-bold text-slate-300 flex items-center gap-1.5">
                <span>고유 핸들 (@username)</span>
                <span className="text-rose-400">*</span>
              </label>
              <span className="text-[10px] text-slate-400">공개 프로필 링크 URL로 사용</span>
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-bold">@</div>
                <Input
                  type="text"
                  value={username}
                  onChange={handleUsernameChange}
                  placeholder="username"
                  maxLength={30}
                  className={`h-10 text-xs bg-slate-950 border-slate-700 pl-7 pr-8 font-mono ${
                    usernameStatus.checked
                      ? usernameStatus.available
                        ? "border-emerald-500 focus:border-emerald-500"
                        : "border-rose-500 focus:border-rose-500"
                      : "border-slate-700"
                  }`}
                />
                {usernameStatus.checked && (
                  <div className="absolute right-2.5 top-1/2 -translate-y-1/2">
                    {usernameStatus.available ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-rose-400" />
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleCheckUsername}
                disabled={isCheckingUsername || !username.trim()}
                className="px-3.5 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:bg-slate-800/50 disabled:text-slate-600 text-slate-200 hover:text-white font-bold text-xs transition flex items-center gap-1.5 shrink-0 border border-slate-700 cursor-pointer disabled:cursor-not-allowed"
              >
                {isCheckingUsername ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>확인 중...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                    <span>중복 확인</span>
                  </>
                )}
              </button>
            </div>

            {/* Username Status Message */}
            <div className="flex items-center gap-1 pt-0.5 text-[11px]">
              {usernameStatus.checked ? (
                <span
                  className={
                    usernameStatus.available
                      ? "text-emerald-400 font-medium flex items-center gap-1"
                      : "text-rose-400 font-medium flex items-center gap-1"
                  }
                >
                  {usernameStatus.available ? "✓" : "✕"} {usernameStatus.message}
                </span>
              ) : (
                <span className="text-amber-400 font-medium flex items-center gap-1">
                  ⚠ {usernameStatus.message}
                </span>
              )}
            </div>
            <p className="text-[10px] text-slate-500 font-mono">
              예상 접속 주소: {typeof window !== "undefined" ? window.location.origin : ""}/{username || "username"}
            </p>
          </div>

          {/* 3. 한 줄 소개 (Bio) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="font-bold text-slate-300">한 줄 소개 (Bio)</label>
              <span className="text-[10px] text-slate-500">{bio.length}/100자</span>
            </div>
            <Textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="자신이나 브랜드를 한눈에 소개하는 문구를 입력하세요."
              maxLength={100}
              className="text-xs bg-slate-950 border-slate-700 resize-none"
            />
          </div>

          {/* 4. 프로필 이미지 URL & 빠른 샘플 아바타 */}
          <div className="space-y-2">
            <label className="font-bold text-slate-300 flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5 text-indigo-400" />
              <span>프로필 이미지</span>
            </label>

            <div className="flex items-center gap-3">
              <div className="relative shrink-0">
                {profileImageUrl ? (
                  <img
                    src={profileImageUrl}
                    alt="Preview"
                    className="w-14 h-14 rounded-2xl object-cover ring-2 ring-indigo-500/50 shadow-md"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = "none";
                    }}
                  />
                ) : (
                  <div className="w-14 h-14 rounded-2xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-white font-bold text-lg">
                    {displayName ? displayName.slice(0, 1).toUpperCase() : "U"}
                  </div>
                )}
              </div>

              <div className="flex-1 space-y-1.5">
                <Input
                  type="text"
                  value={profileImageUrl}
                  onChange={(e) => setProfileImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/... 또는 이미지 URL"
                  className="h-9 text-xs bg-slate-950 border-slate-700 font-mono"
                />
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] text-slate-500">빠른 아바타:</span>
                  {[
                    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=faces",
                    "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop&crop=faces",
                    "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&h=150&fit=crop&crop=faces",
                    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=faces",
                  ].map((url, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => handleSelectSampleAvatar(url)}
                      className="w-5 h-5 rounded-full overflow-hidden border border-slate-600 hover:border-indigo-400 transition"
                      title={`샘플 아바타 ${i + 1}`}
                    >
                      <img src={url} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 5. 카테고리 & 공식 인증 뱃지 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div className="space-y-1.5">
              <label className="font-bold text-slate-300">카테고리</label>
              <Input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="예: Creator, Developer, Brand"
                className="h-9 text-xs bg-slate-950 border-slate-700"
              />
            </div>

            <div className="space-y-1.5 flex flex-col justify-end">
              <label
                htmlFor="modalVerifiedCheck"
                className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition cursor-pointer"
              >
                <input
                  type="checkbox"
                  id="modalVerifiedCheck"
                  checked={isVerified}
                  onChange={(e) => setIsVerified(e.target.checked)}
                  className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 accent-indigo-600"
                />
                <span className="flex items-center gap-1 font-semibold text-xs text-slate-200">
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                  <span>공식 인증 뱃지 표시</span>
                </span>
              </label>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2.5">
            <div className="text-[11px] text-slate-500">
              {!isChanged ? (
                <span className="text-slate-500 flex items-center gap-1">
                  ℹ️ 변경된 사항이 없습니다.
                </span>
              ) : (
                <span className="text-indigo-400 font-medium flex items-center gap-1">
                  ✨ 수정 사항이 있습니다. 저장해 주세요.
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                disabled={isSaving}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition cursor-pointer"
              >
                취소
              </button>
              <button
                type="submit"
                disabled={isSaving || !isChanged}
                className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition ${
                  !isChanged
                    ? "bg-slate-800 text-slate-500 border border-slate-700/50 cursor-not-allowed opacity-60"
                    : "bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-lg shadow-indigo-600/30 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                }`}
                title={!isChanged ? "변경된 내용이 없습니다." : "프로필 저장하기"}
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>저장 및 동기화 중...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                    <span>{isChanged ? "프로필 저장하기" : "변경사항 없음"}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
