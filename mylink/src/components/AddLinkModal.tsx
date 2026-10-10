"use client";

import React, { useState, useEffect } from "react";
import { LinkBlock, BlockType } from "@/types/mylink";
import { Dialog, DialogHeader, DialogTitle, DialogDescription, DialogClose, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
} from "lucide-react";

interface AddLinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (newBlock: LinkBlock) => void;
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
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setType(initialType);
      resetForm(initialType);
    }
  }, [isOpen, initialType]);

  const resetForm = (selectedType: BlockType) => {
    setErrorMsg(null);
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
    } catch {
      return null;
    }
    return null;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (type !== "DIVIDER" && !title.trim()) {
      setErrorMsg("제목을 입력해 주세요.");
      return;
    }

    let finalUrl = url.trim();
    if ((type === "LINK" || type === "VIDEO_EMBED") && finalUrl) {
      if (!/^https?:\/\//i.test(finalUrl)) {
        finalUrl = `https://${finalUrl}`;
      }
    }

    if (type === "LINK" && (!finalUrl || finalUrl === "https://")) {
      setErrorMsg("이동할 URL 주소를 올바르게 입력해 주세요.");
      return;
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
      order: 0, // Will be positioned at the end in AdminDashboard
      isEnabled,
      clickCount: 0,
    };

    onAdd(newBlock);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogHeader>
        <DialogTitle>
          <Sparkles className="w-5 h-5 text-indigo-400" />
          신규 링크 블록 추가
        </DialogTitle>
        <DialogClose onClick={onClose} />
      </DialogHeader>

      <form onSubmit={handleSubmit}>
        <DialogContent className="space-y-4">
          <DialogDescription>
            프로필 페이지에 노출할 블록 유형을 선택하고 세부 정보를 입력하세요. (로컬 상태 반영)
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

          {/* Error Banner */}
          {errorMsg && (
            <div className="bg-rose-950/80 border border-rose-800 text-rose-200 px-3.5 py-2 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Form Fields based on Type */}
          {type !== "DIVIDER" && (
            <div className="space-y-3.5 pt-1">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  제목 <span className="text-rose-400">*</span>
                </label>
                <Input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    type === "LINK"
                      ? "예: 🛍️ 공식 스마트스토어 바로가기"
                      : type === "VIDEO_EMBED"
                      ? "예: 🎬 2026 신상 소개 브이로그"
                      : "예: 📌 주요 브랜드 링크"
                  }
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">서브 텍스트 (설명)</label>
                <Input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="예: 클릭 시 최신 상품 페이지로 이동합니다."
                />
              </div>

              {type === "LINK" && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      이동 URL 주소 <span className="text-rose-400">*</span>
                    </label>
                    <Input
                      type="text"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      placeholder="https://smartstore.naver.com/..."
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">썸네일 이미지 URL (선택)</label>
                    <Input
                      type="text"
                      value={thumbnailUrl}
                      onChange={(e) => setThumbnailUrl(e.target.value)}
                      placeholder="https://images.unsplash.com/..."
                    />
                  </div>
                </>
              )}

              {type === "VIDEO_EMBED" && (
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    유튜브 / 동영상 주소 (URL) <span className="text-rose-400">*</span>
                  </label>
                  <Input
                    type="text"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    required
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    유튜브 동영상 주소를 입력하면 프로필에 플레이어 형태로 바로 임베드됩니다.
                  </p>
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

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose} className="text-xs">
            취소
          </Button>
          <Button type="submit" className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-md">
            + 블록 추가하기
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
