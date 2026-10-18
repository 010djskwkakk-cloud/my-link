"use client";

import React, { useState, useEffect } from "react";
import { LinkBlock, BlockType } from "@/types/mylink";
import { Dialog, DialogHeader, DialogTitle, DialogDescription, DialogClose, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Link2,
  Video,
  FileText,
  Minus,
  Sparkles,
  ExternalLink,
  Play,
  AlertCircle,
  Eye,
  EyeOff,
  Check,
  Loader2,
} from "lucide-react";

interface AddLinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (newBlock: LinkBlock) => Promise<void> | void;
  initialType?: BlockType;
}

interface QuickPreset {
  label: string;
  type: BlockType;
  title: string;
  subtitle: string;
  url: string;
  thumbnailUrl?: string;
}

interface FieldErrors {
  title?: string;
  subtitle?: string;
  url?: string;
  thumbnailUrl?: string;
}

const PRESETS: QuickPreset[] = [
  {
    label: "🛍️ 스마트스토어",
    type: "LINK",
    title: "🛍️ 공식 스마트스토어 구경하기",
    subtitle: "인기 신상품 & 단독 할인 혜택",
    url: "https://smartstore.naver.com",
  },
  {
    label: "📷 인스타그램",
    type: "LINK",
    title: "📷 공식 인스타그램 팔로우",
    subtitle: "일상 및 비하인드 스토리 소식",
    url: "https://instagram.com",
  },
  {
    label: "🎬 유튜브 채널",
    type: "VIDEO_EMBED",
    title: "🎬 최신 유튜브 브이로그 시청",
    subtitle: "매주 금요일 저녁 6시 신규 영상 업로드",
    url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  },
  {
    label: "📄 포트폴리오",
    type: "LINK",
    title: "📄 2026 프로필 & 포트폴리오",
    subtitle: "작품집 및 프로젝트 소개 문서",
    url: "https://example.com/portfolio",
  },
  {
    label: "💬 카카오톡 오픈채팅",
    type: "LINK",
    title: "💬 팬 소통 카카오톡 오픈채팅방",
    subtitle: "실시간 라이브 방송 소통 및 공지",
    url: "https://open.kakao.com",
  },
];

export default function AddLinkModal({ isOpen, onClose, onAdd, initialType = "LINK" }: AddLinkModalProps) {
  const [type, setType] = useState<BlockType>(initialType);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [url, setUrl] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [isEnabled, setIsEnabled] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Validation States
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (isOpen) {
      setType(initialType);
      resetForm(initialType);
    }
  }, [isOpen, initialType]);

  const resetForm = (selectedType: BlockType) => {
    setErrorMsg(null);
    setFieldErrors({});
    setTouched({});
    setIsEnabled(true);

    if (selectedType === "LINK") {
      setTitle("새로운 링크 제목");
      setSubtitle("링크에 대한 간단한 설명을 입력해 주세요.");
      setUrl("https://");
      setThumbnailUrl("");
    } else if (selectedType === "VIDEO_EMBED") {
      setTitle("🎬 추천 유튜브 영상");
      setSubtitle("프로필에서 바로 재생 가능한 영상입니다.");
      setUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
      setThumbnailUrl("");
    } else if (selectedType === "HEADER") {
      setTitle("📌 카테고리 헤더");
      setSubtitle("주요 섹션을 구분하는 텍스트 타이틀");
      setUrl("");
      setThumbnailUrl("");
    } else if (selectedType === "DIVIDER") {
      setTitle("구분선");
      setSubtitle("");
      setUrl("");
      setThumbnailUrl("");
    }
  };

  const handleSelectPreset = (preset: QuickPreset) => {
    setType(preset.type);
    setTitle(preset.title);
    setSubtitle(preset.subtitle);
    setUrl(preset.url);
    setThumbnailUrl(preset.thumbnailUrl || "");
    setErrorMsg(null);
    setFieldErrors({});
  };

  const handleTypeChange = (newType: BlockType) => {
    setType(newType);
    resetForm(newType);
  };

  // YouTube embed parser helper
  const getYouTubeEmbedUrl = (videoUrl: string) => {
    if (!videoUrl) return null;
    try {
      const parsedUrl = new URL(videoUrl);
      if (parsedUrl.hostname.includes("youtube.com") && parsedUrl.searchParams.get("v")) {
        return `https://www.youtube.com/embed/${parsedUrl.searchParams.get("v")}`;
      }
      if (parsedUrl.hostname.includes("youtu.be")) {
        return `https://www.youtube.com/embed/${parsedUrl.pathname.slice(1)}`;
      }
      if (parsedUrl.hostname.includes("youtube.com") && parsedUrl.pathname.includes("/shorts/")) {
        const parts = parsedUrl.pathname.split("/shorts/");
        return `https://www.youtube.com/embed/${parts[1]}`;
      }
    } catch {
      return null;
    }
    return null;
  };

  // Field validation rules
  const validate = (
    currentType: BlockType,
    currentTitle: string,
    currentSubtitle: string,
    currentUrl: string,
    currentThumbnailUrl: string
  ): FieldErrors => {
    const errors: FieldErrors = {};

    // 1. Title Validation
    if (currentType !== "DIVIDER") {
      const trimmedTitle = currentTitle.trim();
      if (!trimmedTitle) {
        errors.title = "제목을 입력해 주세요.";
      } else if (trimmedTitle.length < 2) {
        errors.title = "제목은 최소 2자 이상 입력해 주세요.";
      } else if (trimmedTitle.length > 50) {
        errors.title = "제목은 최대 50자까지 입력 가능합니다.";
      }
    }

    // 2. Subtitle Validation
    if (currentSubtitle.trim().length > 100) {
      errors.subtitle = "서브 텍스트는 최대 100자까지 입력 가능합니다.";
    }

    // 3. URL Validation for LINK type
    if (currentType === "LINK") {
      let testUrl = currentUrl.trim();
      if (testUrl && !/^https?:\/\//i.test(testUrl)) {
        testUrl = `https://${testUrl}`;
      }

      if (!testUrl || testUrl === "https://") {
        errors.url = "이동할 URL 주소를 입력해 주세요.";
      } else {
        try {
          const parsed = new URL(testUrl);
          if (!parsed.hostname || !parsed.hostname.includes(".")) {
            errors.url = "올바른 도메인 주소(예: https://smartstore.naver.com)를 입력해 주세요.";
          }
        } catch {
          errors.url = "올바른 URL 형식(예: https://example.com)을 입력해 주세요.";
        }
      }
    }

    // 4. URL Validation for VIDEO_EMBED type
    if (currentType === "VIDEO_EMBED") {
      let testUrl = currentUrl.trim();
      if (testUrl && !/^https?:\/\//i.test(testUrl)) {
        testUrl = `https://${testUrl}`;
      }

      if (!testUrl || testUrl === "https://") {
        errors.url = "유튜브 동영상 주소를 입력해 주세요.";
      } else {
        const embedUrl = getYouTubeEmbedUrl(testUrl);
        if (!embedUrl) {
          errors.url = "올바른 유튜브 영상 주소(예: https://www.youtube.com/watch?v=...)를 입력해 주세요.";
        }
      }
    }

    // 5. Thumbnail URL Validation
    if (currentType === "LINK" && currentThumbnailUrl.trim()) {
      const thumb = currentThumbnailUrl.trim();
      if (!/^https?:\/\//i.test(thumb) && !thumb.startsWith("data:image/")) {
        errors.thumbnailUrl = "썸네일 주소는 http:// 또는 https:// 로 시작해야 합니다.";
      }
    }

    return errors;
  };

  const handleBlur = (fieldName: string) => {
    setTouched((prev) => ({ ...prev, [fieldName]: true }));
    const errors = validate(type, title, subtitle, url, thumbnailUrl);
    setFieldErrors(errors);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const errors = validate(type, title, subtitle, url, thumbnailUrl);
    setFieldErrors(errors);
    setTouched({ title: true, subtitle: true, url: true, thumbnailUrl: true });

    if (Object.keys(errors).length > 0) {
      const firstErrKey = Object.keys(errors)[0] as keyof FieldErrors;
      setErrorMsg(errors[firstErrKey] || "입력 양식을 확인해 주세요.");
      return;
    }

    let finalUrl = url.trim();
    if ((type === "LINK" || type === "VIDEO_EMBED") && finalUrl) {
      if (!/^https?:\/\//i.test(finalUrl)) {
        finalUrl = `https://${finalUrl}`;
      }
    }

    let embedUrl: string | null = null;
    if (type === "VIDEO_EMBED") {
      embedUrl = getYouTubeEmbedUrl(finalUrl);
    }

    const newBlock: LinkBlock = {
      id: `blk_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      type,
      title: type === "DIVIDER" ? "구분선" : title.trim(),
      subtitle: subtitle.trim() || null,
      url: type === "LINK" || type === "VIDEO_EMBED" ? finalUrl : null,
      thumbnailUrl: type === "LINK" && thumbnailUrl.trim() ? thumbnailUrl.trim() : null,
      embedUrl,
      order: 0,
      isEnabled,
      clickCount: 0,
    };

    try {
      setIsSubmitting(true);
      await onAdd(newBlock);
      onClose();
    } catch (error) {
      console.error("링크 추가 실패:", error);
      setErrorMsg("Firebase 저장 중 오류가 발생했습니다. 다시 시도해 주세요.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const isUrlValid = (type === "LINK" || type === "VIDEO_EMBED") && url.trim().length > 8 && !fieldErrors.url;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !isSubmitting && onClose()}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col h-full max-h-[85vh] overflow-hidden">
        <DialogHeader className="shrink-0 bg-slate-900 border-b border-slate-800/80 px-6 py-3.5 flex items-center justify-between">
          <DialogTitle className="flex items-center gap-2 text-base font-bold text-white">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            신규 링크 블록 추가
          </DialogTitle>
          <div className="flex items-center gap-2">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-3 py-1.5 h-8 rounded-lg shadow flex items-center gap-1.5 transition"
            >
              {isSubmitting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Check className="w-3.5 h-3.5 stroke-[3]" />
              )}
              <span>저장하기</span>
            </Button>
            <DialogClose onClick={() => { if (!isSubmitting) onClose(); }} />
          </div>
        </DialogHeader>

        <DialogContent className="flex-1 min-h-0 overflow-y-auto space-y-4 p-6">
          <DialogDescription className="flex flex-col gap-1">
            <span>프로필 페이지에 노출할 블록 유형을 선택하고 세부 정보를 입력하세요.</span>
            <span className="text-[11px] text-indigo-400 font-mono bg-indigo-950/60 border border-indigo-800/60 px-2 py-0.5 rounded-md inline-block w-fit">
              🔥 Firebase 저장 경로: users/anonymous/links
            </span>
          </DialogDescription>

          {/* Block Type Selection Tabs */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-2">1. 블록 유형 선택</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => handleTypeChange("LINK")}
                className={`py-2.5 px-3 rounded-xl border font-semibold text-xs flex items-center justify-center gap-1.5 transition ${
                  type === "LINK"
                    ? "bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/30"
                    : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                <Link2 className="w-4 h-4" /> 웹 링크
              </button>

              <button
                type="button"
                onClick={() => handleTypeChange("VIDEO_EMBED")}
                className={`py-2.5 px-3 rounded-xl border font-semibold text-xs flex items-center justify-center gap-1.5 transition ${
                  type === "VIDEO_EMBED"
                    ? "bg-red-600 border-red-500 text-white shadow-lg shadow-red-600/30"
                    : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                <Video className="w-4 h-4" /> 유튜브 영상
              </button>

              <button
                type="button"
                onClick={() => handleTypeChange("HEADER")}
                className={`py-2.5 px-3 rounded-xl border font-semibold text-xs flex items-center justify-center gap-1.5 transition ${
                  type === "HEADER"
                    ? "bg-slate-700 border-slate-600 text-white shadow"
                    : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                <FileText className="w-4 h-4" /> 헤더 타이틀
              </button>

              <button
                type="button"
                onClick={() => handleTypeChange("DIVIDER")}
                className={`py-2.5 px-3 rounded-xl border font-semibold text-xs flex items-center justify-center gap-1.5 transition ${
                  type === "DIVIDER"
                    ? "bg-slate-700 border-slate-600 text-white shadow"
                    : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                <Minus className="w-4 h-4" /> 구분선
              </button>
            </div>
          </div>

          {/* Quick Presets Bar */}
          {type === "LINK" && (
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">빠른 프리셋 입력</label>
              <div className="flex flex-wrap gap-1.5">
                {PRESETS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    className="px-2.5 py-1 text-xs bg-slate-800/80 hover:bg-indigo-950 hover:text-indigo-300 border border-slate-700 rounded-lg text-slate-300 transition"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Global Error Banner */}
          {errorMsg && (
            <div className="bg-rose-950/80 border border-rose-800 text-rose-200 px-3.5 py-2.5 rounded-xl text-xs flex items-center gap-2 animate-in fade-in duration-150">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Form Fields with Validation */}
          {type !== "DIVIDER" && (
            <div className="space-y-4 pt-1">
              {/* Title Field */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-300">
                    제목 <span className="text-rose-400">*</span>
                  </label>
                  <span className={`text-[11px] font-mono ${title.length > 50 ? "text-rose-400 font-bold" : "text-slate-500"}`}>
                    {title.length} / 50자
                  </span>
                </div>
                <Input
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (touched.title) setFieldErrors(validate(type, e.target.value, subtitle, url, thumbnailUrl));
                  }}
                  onBlur={() => handleBlur("title")}
                  placeholder={
                    type === "LINK"
                      ? "예: 🛍️ 공식 스마트스토어 바로가기"
                      : type === "VIDEO_EMBED"
                      ? "예: 🎬 2026 신상 소개 브이로그"
                      : "예: 📌 주요 브랜드 링크"
                  }
                  className={fieldErrors.title && touched.title ? "border-rose-500 ring-2 ring-rose-500/30" : ""}
                />
                {fieldErrors.title && touched.title && (
                  <p className="text-[11px] text-rose-400 flex items-center gap-1 mt-1">
                    <AlertCircle className="w-3 h-3" />
                    <span>{fieldErrors.title}</span>
                  </p>
                )}
              </div>

              {/* Subtitle Field */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-300">서브 텍스트 (설명)</label>
                  <span className={`text-[11px] font-mono ${subtitle.length > 100 ? "text-rose-400 font-bold" : "text-slate-500"}`}>
                    {subtitle.length} / 100자
                  </span>
                </div>
                <Input
                  type="text"
                  value={subtitle}
                  onChange={(e) => {
                    setSubtitle(e.target.value);
                    if (touched.subtitle) setFieldErrors(validate(type, title, e.target.value, url, thumbnailUrl));
                  }}
                  onBlur={() => handleBlur("subtitle")}
                  placeholder="예: 클릭 시 최신 상품 페이지로 이동합니다."
                  className={fieldErrors.subtitle && touched.subtitle ? "border-rose-500 ring-2 ring-rose-500/30" : ""}
                />
                {fieldErrors.subtitle && touched.subtitle && (
                  <p className="text-[11px] text-rose-400 flex items-center gap-1 mt-1">
                    <AlertCircle className="w-3 h-3" />
                    <span>{fieldErrors.subtitle}</span>
                  </p>
                )}
              </div>

              {/* URL Field for LINK type */}
              {type === "LINK" && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      이동 URL 주소 <span className="text-rose-400">*</span>
                    </label>
                    <div className="flex gap-2">
                      <Input
                        type="text"
                        value={url}
                        onChange={(e) => {
                          setUrl(e.target.value);
                          if (touched.url) setFieldErrors(validate(type, title, subtitle, e.target.value, thumbnailUrl));
                        }}
                        onBlur={() => handleBlur("url")}
                        placeholder="https://smartstore.naver.com/..."
                        className={`flex-1 ${fieldErrors.url && touched.url ? "border-rose-500 ring-2 ring-rose-500/30" : ""}`}
                      />
                      <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 shrink-0 flex items-center gap-1.5 shadow"
                        title="입력 완료 후 바로 저장"
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                        <span>저장</span>
                      </Button>
                    </div>
                    {fieldErrors.url && touched.url ? (
                      <p className="text-[11px] text-rose-400 flex items-center gap-1 mt-1">
                        <AlertCircle className="w-3 h-3" />
                        <span>{fieldErrors.url}</span>
                      </p>
                    ) : (
                      isUrlValid && (
                        <p className="text-[11px] text-emerald-400 flex items-center gap-1 mt-1">
                          <Check className="w-3 h-3" />
                          <span>유효한 URL 형식입니다. 우측의 [저장] 또는 하단 [링크 저장하기]를 눌러 완료하세요.</span>
                        </p>
                      )
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">썸네일 이미지 URL (선택)</label>
                    <Input
                      type="text"
                      value={thumbnailUrl}
                      onChange={(e) => {
                        setThumbnailUrl(e.target.value);
                        if (touched.thumbnailUrl) setFieldErrors(validate(type, title, subtitle, url, e.target.value));
                      }}
                      onBlur={() => handleBlur("thumbnailUrl")}
                      placeholder="https://images.unsplash.com/..."
                      className={fieldErrors.thumbnailUrl && touched.thumbnailUrl ? "border-rose-500 ring-2 ring-rose-500/30" : ""}
                    />
                    {fieldErrors.thumbnailUrl && touched.thumbnailUrl && (
                      <p className="text-[11px] text-rose-400 flex items-center gap-1 mt-1">
                        <AlertCircle className="w-3 h-3" />
                        <span>{fieldErrors.thumbnailUrl}</span>
                      </p>
                    )}
                  </div>
                </>
              )}

              {/* URL Field for VIDEO_EMBED type */}
              {type === "VIDEO_EMBED" && (
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    유튜브 / 동영상 주소 (URL) <span className="text-rose-400">*</span>
                  </label>
                  <div className="flex gap-2">
                    <Input
                      type="text"
                      value={url}
                      onChange={(e) => {
                        setUrl(e.target.value);
                        if (touched.url) setFieldErrors(validate(type, title, subtitle, e.target.value, thumbnailUrl));
                      }}
                      onBlur={() => handleBlur("url")}
                      placeholder="https://www.youtube.com/watch?v=..."
                      className={`flex-1 ${fieldErrors.url && touched.url ? "border-rose-500 ring-2 ring-rose-500/30" : ""}`}
                    />
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="bg-red-600 hover:bg-red-500 text-white text-xs font-bold px-4 shrink-0 flex items-center gap-1.5 shadow"
                      title="입력 완료 후 바로 저장"
                    >
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                      <span>저장</span>
                    </Button>
                  </div>
                  {fieldErrors.url && touched.url ? (
                    <p className="text-[11px] text-rose-400 flex items-center gap-1 mt-1">
                      <AlertCircle className="w-3 h-3" />
                      <span>{fieldErrors.url}</span>
                    </p>
                  ) : (
                    isUrlValid ? (
                      <p className="text-[11px] text-emerald-400 flex items-center gap-1 mt-1">
                        <Check className="w-3 h-3" />
                        <span>유효한 유튜브 영상 주소입니다.</span>
                      </p>
                    ) : (
                      <p className="text-[11px] text-slate-500 mt-1">
                        유튜브 동영상 주소를 입력하면 프로필에 플레이어 형태로 바로 임베드됩니다.
                      </p>
                    )
                  )}
                </div>
              )}
            </div>
          )}

          {/* Initial Toggle */}
          <div className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800">
            <div className="flex items-center gap-2">
              {isEnabled ? <Eye className="w-4 h-4 text-emerald-400" /> : <EyeOff className="w-4 h-4 text-slate-500" />}
              <div>
                <p className="text-xs font-semibold text-slate-200">생성 즉시 노출 (활성화)</p>
                <p className="text-[11px] text-slate-400">비활성화 시 대시보드에서만 보이고 프로필에는 숨겨집니다.</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={isEnabled}
              onChange={(e) => setIsEnabled(e.target.checked)}
              className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 accent-indigo-600 cursor-pointer"
            />
          </div>

          {/* Dialog Live Card Preview */}
          <div className="pt-2">
            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
              실시간 블록 카드 미리보기
            </label>
            <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl shadow-inner">
              {type === "HEADER" && (
                <div className="text-center py-1">
                  <h4 className="font-bold text-sm text-slate-100 uppercase">{title || "헤더 타이틀"}</h4>
                  {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
                </div>
              )}

              {type === "DIVIDER" && (
                <div className="py-2 flex items-center justify-center">
                  <div className="w-full border-b border-slate-700" />
                </div>
              )}

              {type === "VIDEO_EMBED" && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 font-bold text-xs text-slate-200">
                    <Play className="w-4 h-4 text-red-500 fill-red-500 shrink-0" />
                    <span>{title || "유튜브 영상 제목"}</span>
                  </div>
                  <div className="w-full aspect-video bg-slate-900 border border-slate-800 rounded-lg flex items-center justify-center text-xs text-slate-500 font-mono">
                    [ 유튜브 플레이어 영역 ]
                  </div>
                  {subtitle && <p className="text-[11px] text-slate-400">{subtitle}</p>}
                </div>
              )}

              {type === "LINK" && (
                <div className="flex items-center justify-between gap-3 p-3 bg-slate-900 border border-slate-800 rounded-xl">
                  <div className="flex items-center gap-3 min-w-0">
                    {thumbnailUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={thumbnailUrl} alt="Preview" className="w-9 h-9 rounded-lg object-cover bg-slate-800 shrink-0" />
                    ) : (
                      <div className="w-9 h-9 rounded-lg bg-indigo-950 border border-indigo-800 flex items-center justify-center shrink-0">
                        <Link2 className="w-4 h-4 text-indigo-400" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <h4 className="font-bold text-xs text-slate-100 truncate">{title || "링크 제목"}</h4>
                      {subtitle && <p className="text-[11px] text-slate-400 truncate">{subtitle}</p>}
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-400 shrink-0" />
                </div>
              )}
            </div>
          </div>
        </DialogContent>

        <DialogFooter className="shrink-0 bg-slate-950 px-6 py-3.5 border-t border-slate-800 flex items-center justify-between gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
            className="text-xs px-4 py-2 border-slate-700 text-slate-300 hover:text-white"
          >
            취소
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="text-xs bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold px-6 py-2.5 rounded-xl shadow-lg shadow-indigo-600/30 flex items-center gap-2 justify-center cursor-pointer min-w-[150px]"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>저장 중...</span>
              </>
            ) : (
              <>
                <Check className="w-4 h-4 stroke-[3]" />
                <span>링크 저장하기</span>
              </>
            )}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
