"use client";

import React, { useState } from "react";
import { LinkBlock, BlockType } from "@/types/mylink";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";
import {
  validateLinkFields,
  getYouTubeEmbedUrl,
  normalizeUrl,
  FieldErrors,
} from "@/lib/validation";
import {
  Pencil,
  Trash2,
  ChevronUp,
  ChevronDown,
  Eye,
  EyeOff,
  ExternalLink,
  Check,
  X,
  Loader2,
  AlertCircle,
  Play,
  Link2,
  FileText,
  Minus,
  Clock,
} from "lucide-react";

interface LinkBlockCardProps {
  block: LinkBlock;
  index: number;
  totalBlocks: number;
  isUpdating: boolean;
  onUpdate: (id: string, updates: Partial<LinkBlock>) => Promise<void>;
  onDeleteRequest: (block: LinkBlock) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onToggleEnabled: () => void;
}

export default function LinkBlockCard({
  block,
  index,
  totalBlocks,
  isUpdating,
  onUpdate,
  onDeleteRequest,
  onMoveUp,
  onMoveDown,
  onToggleEnabled,
}: LinkBlockCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Edit form states
  const [editTitle, setEditTitle] = useState(block.title);
  const [editSubtitle, setEditSubtitle] = useState(block.subtitle || "");
  const [editUrl, setEditUrl] = useState(block.url || "");
  const [editThumbnailUrl, setEditThumbnailUrl] = useState(block.thumbnailUrl || "");
  const [editIsEnabled, setEditIsEnabled] = useState(block.isEnabled);

  // Validation states
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formErrorMsg, setFormErrorMsg] = useState<string | null>(null);
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  // Start inline editing
  const handleStartEdit = () => {
    setEditTitle(block.title);
    setEditSubtitle(block.subtitle || "");
    setEditUrl(block.url || "");
    setEditThumbnailUrl(block.thumbnailUrl || "");
    setEditIsEnabled(block.isEnabled);
    setFieldErrors({});
    setFormErrorMsg(null);
    setTouched({});
    setIsEditing(true);
  };

  // Cancel inline editing
  const handleCancelEdit = () => {
    setIsEditing(false);
    setFieldErrors({});
    setFormErrorMsg(null);
    setTouched({});
  };

  const handleBlur = (fieldName: string) => {
    setTouched((prev) => ({ ...prev, [fieldName]: true }));
    const errors = validateLinkFields(
      block.type,
      editTitle,
      editSubtitle,
      editUrl,
      editThumbnailUrl
    );
    setFieldErrors(errors);
  };

  // Submit inline editing
  const handleSaveEdit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setFormErrorMsg(null);

    const errors = validateLinkFields(
      block.type,
      editTitle,
      editSubtitle,
      editUrl,
      editThumbnailUrl
    );
    setFieldErrors(errors);
    setTouched({ title: true, subtitle: true, url: true, thumbnailUrl: true });

    if (Object.keys(errors).length > 0) {
      const firstKey = Object.keys(errors)[0] as keyof FieldErrors;
      setFormErrorMsg(errors[firstKey] || "입력 양식을 확인해 주세요.");
      return;
    }

    let finalUrl = editUrl.trim();
    if ((block.type === "LINK" || block.type === "VIDEO_EMBED") && finalUrl) {
      finalUrl = normalizeUrl(finalUrl);
    }

    let embedUrl: string | null = null;
    if (block.type === "VIDEO_EMBED" && finalUrl) {
      embedUrl = getYouTubeEmbedUrl(finalUrl);
    }

    const now = new Date().toISOString();
    const updates: Partial<LinkBlock> = {
      title: block.type === "DIVIDER" ? "구분선" : editTitle.trim(),
      subtitle: editSubtitle.trim() || null,
      url: block.type === "LINK" || block.type === "VIDEO_EMBED" ? finalUrl : null,
      thumbnailUrl: block.type === "LINK" && editThumbnailUrl.trim() ? editThumbnailUrl.trim() : null,
      embedUrl,
      isEnabled: editIsEnabled,
      updatedAt: now,
    };

    try {
      setIsSaving(true);
      await onUpdate(block.id, updates);
      setIsEditing(false);
    } catch (error) {
      console.error("인라인 링크 수정 실패:", error);
      setFormErrorMsg("Firebase 업데이트 중 오류가 발생했습니다.");
    } finally {
      setIsSaving(false);
    }
  };

  const isUrlValid =
    (block.type === "LINK" || block.type === "VIDEO_EMBED") &&
    editUrl.trim().length > 8 &&
    !fieldErrors.url;

  return (
    <Card
      className={`transition-all duration-200 ${
        isEditing
          ? "border-indigo-500/80 bg-slate-900/90 shadow-xl shadow-indigo-950/40 ring-1 ring-indigo-500/50"
          : block.isEnabled
          ? "border-slate-800 bg-slate-900/60 hover:border-slate-700"
          : "border-slate-800/40 bg-slate-950/60 opacity-60"
      }`}
    >
      {/* 카드 상단 헤더: 블록 종류, 제목, 항상 표시되는 [수정]/[삭제]/순서 이동 버튼 바 */}
      <CardHeader className="p-3.5 sm:p-4 pb-2.5 border-b border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <Badge
            variant="default"
            className={`uppercase text-[10px] font-bold shrink-0 ${
              block.type === "LINK"
                ? "bg-indigo-600/30 text-indigo-300 border border-indigo-500/40"
                : block.type === "VIDEO_EMBED"
                ? "bg-red-600/30 text-red-300 border border-red-500/40"
                : "bg-slate-800 text-slate-300 border border-slate-700"
            }`}
          >
            {block.type === "LINK"
              ? "웹 링크"
              : block.type === "VIDEO_EMBED"
              ? "유튜브"
              : block.type === "HEADER"
              ? "헤더"
              : "구분선"}
          </Badge>

          <span className="font-bold text-xs sm:text-sm text-slate-200 truncate">
            {block.title || "제목 없음"}
          </span>

          {(isUpdating || isSaving) && (
            <span className="inline-flex items-center gap-1 text-[10px] text-amber-400 font-mono bg-amber-950/70 border border-amber-800/70 px-1.5 py-0.5 rounded animate-pulse shrink-0">
              <Loader2 className="w-3 h-3 animate-spin text-amber-400" />
              <span>동기화 중...</span>
            </span>
          )}
        </div>

        {/* 항상 표시되는 액션 버튼 그룹 (수정, 삭제, 순서이동, 표시여부) */}
        <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto flex-wrap">
          {/* 순서 이동 버튼 */}
          <div className="flex items-center bg-slate-950/80 rounded-lg border border-slate-800 p-0.5">
            <button
              type="button"
              onClick={onMoveUp}
              disabled={index === 0 || isUpdating || isSaving || isEditing}
              className="p-1 rounded text-slate-400 hover:text-white disabled:opacity-30 transition"
              title="위로 이동"
            >
              <ChevronUp className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onMoveDown}
              disabled={index === totalBlocks - 1 || isUpdating || isSaving || isEditing}
              className="p-1 rounded text-slate-400 hover:text-white disabled:opacity-30 transition"
              title="아래로 이동"
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 노출 여부 토글 버튼 */}
          <button
            type="button"
            onClick={onToggleEnabled}
            disabled={isUpdating || isSaving || isEditing}
            className={`px-2 py-1 text-xs font-semibold rounded-lg border transition flex items-center gap-1 cursor-pointer disabled:opacity-40 ${
              block.isEnabled
                ? "bg-emerald-950/50 border-emerald-800/60 text-emerald-300 hover:bg-emerald-900/60"
                : "bg-slate-950 border-slate-800 text-slate-500 hover:bg-slate-800"
            }`}
            title={block.isEnabled ? "프로필에 노출 중 (클릭 시 숨김)" : "프로필에서 숨김 상태 (클릭 시 노출)"}
          >
            {block.isEnabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline text-[11px]">{block.isEnabled ? "노출" : "숨김"}</span>
          </button>

          {/* [수정] 버튼 - 항상 표시됨 */}
          {!isEditing ? (
            <button
              type="button"
              onClick={handleStartEdit}
              disabled={isUpdating || isSaving}
              className="px-2.5 py-1 text-xs font-bold rounded-lg bg-indigo-950/70 hover:bg-indigo-900 border border-indigo-700/60 text-indigo-200 flex items-center gap-1.5 transition shadow-sm cursor-pointer disabled:opacity-50"
              title="링크 정보 인라인 편집"
            >
              <Pencil className="w-3 h-3 text-indigo-400 stroke-[2.5]" />
              <span>수정</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleCancelEdit}
              disabled={isSaving}
              className="px-2.5 py-1 text-xs font-bold rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 flex items-center gap-1 transition cursor-pointer"
              title="편집 취소"
            >
              <X className="w-3 h-3" />
              <span>편집 닫기</span>
            </button>
          )}

          {/* [삭제] 버튼 - 항상 표시됨 */}
          <button
            type="button"
            onClick={() => onDeleteRequest(block)}
            disabled={isUpdating || isSaving}
            className="px-2.5 py-1 text-xs font-bold rounded-lg bg-rose-950/60 hover:bg-rose-900/80 border border-rose-800/60 text-rose-300 flex items-center gap-1.5 transition shadow-sm cursor-pointer disabled:opacity-50"
            title="링크 삭제 (확인 모달 열림)"
          >
            <Trash2 className="w-3 h-3 text-rose-400" />
            <span>삭제</span>
          </button>
        </div>
      </CardHeader>

      {/* 카드 내용: 뷰 모드 vs 인라인 편집 모드 */}
      {!isEditing ? (
        /* ================= 1. 평소 뷰 모드 (View Mode) ================= */
        <CardContent className="p-3.5 sm:p-4 space-y-2.5 text-xs">
          {block.type === "DIVIDER" ? (
            <div className="py-2 flex items-center justify-center">
              <div className="w-full border-b border-slate-800" />
            </div>
          ) : (
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0 flex-1">
                {/* 썸네일 또는 타입 아이콘 */}
                {block.type === "LINK" && (
                  block.thumbnailUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={block.thumbnailUrl}
                      alt={block.title}
                      className="w-10 h-10 rounded-lg object-cover bg-slate-800 border border-slate-700 shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-indigo-950/60 border border-indigo-800/50 flex items-center justify-center shrink-0">
                      <Link2 className="w-4 h-4 text-indigo-400" />
                    </div>
                  )
                )}

                {block.type === "VIDEO_EMBED" && (
                  <div className="w-10 h-10 rounded-lg bg-red-950/60 border border-red-800/50 flex items-center justify-center shrink-0">
                    <Play className="w-4 h-4 text-red-400 fill-red-400" />
                  </div>
                )}

                {block.type === "HEADER" && (
                  <div className="w-10 h-10 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4 text-slate-300" />
                  </div>
                )}

                <div className="min-w-0 flex-1 space-y-1">
                  <h4 className="font-bold text-xs sm:text-sm text-slate-100 truncate">
                    {block.title}
                  </h4>
                  {block.subtitle && (
                    <p className="text-slate-400 text-[11px] truncate">{block.subtitle}</p>
                  )}
                  {block.url && (
                    <div className="flex items-center gap-1.5 pt-0.5">
                      <a
                        href={block.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] text-indigo-400 hover:text-indigo-300 hover:underline flex items-center gap-1 truncate font-mono"
                        title={block.url}
                      >
                        <ExternalLink className="w-3 h-3 shrink-0" />
                        <span className="truncate">{block.url}</span>
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {/* 통계 / 상태 및 수정 시각 메타 */}
              <div className="flex flex-col items-end gap-1.5 shrink-0">
                <span className="inline-block text-[11px] text-slate-400 font-mono bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                  클릭 {block.clickCount || 0}회
                </span>
                {(block.updatedAt || block.createdAt) && (
                  <span
                    className="inline-flex items-center gap-1 text-[10px] text-slate-400 font-mono bg-slate-950/80 px-2 py-0.5 rounded border border-slate-800"
                    title={block.updatedAt ? `최종 수정: ${block.updatedAt}` : `생성일: ${block.createdAt}`}
                  >
                    <Clock className="w-3 h-3 text-indigo-400 shrink-0" />
                    <span>수정: {formatDateTime(block.updatedAt || block.createdAt)}</span>
                  </span>
                )}
              </div>
            </div>
          )}
        </CardContent>
      ) : (
        /* ================= 2. 인라인 편집 모드 (Inline Edit Mode) ================= */
        <CardContent className="p-3.5 sm:p-5 space-y-4">
          <form onSubmit={handleSaveEdit} noValidate className="space-y-3.5">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-2 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-indigo-400 flex items-center gap-1.5">
                  <Pencil className="w-3.5 h-3.5" />
                  인라인 링크 수정 모드
                </span>
                {(block.updatedAt || block.createdAt) && (
                  <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800">
                    <Clock className="w-2.5 h-2.5 text-indigo-400" />
                    <span>이전 수정: {formatDateTime(block.updatedAt || block.createdAt)}</span>
                  </span>
                )}
              </div>
              <span className="text-[10px] text-indigo-400/90 font-mono bg-indigo-950/60 border border-indigo-800/60 px-2 py-0.5 rounded">
                🔥 Firebase: users/anonymous/links
              </span>
            </div>

            {/* 에러 배너 */}
            {formErrorMsg && (
              <div className="bg-rose-950/80 border border-rose-800 text-rose-200 px-3 py-2 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{formErrorMsg}</span>
              </div>
            )}

            {block.type !== "DIVIDER" && (
              <div className="space-y-3 text-xs">
                {/* 1. Title Input */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-slate-300">
                      제목 <span className="text-rose-400">*</span>
                    </label>
                    <span
                      className={`text-[11px] font-mono ${
                        editTitle.length > 50 ? "text-rose-400 font-bold" : "text-slate-500"
                      }`}
                    >
                      {editTitle.length} / 50자
                    </span>
                  </div>
                  <Input
                    type="text"
                    value={editTitle}
                    onChange={(e) => {
                      setEditTitle(e.target.value);
                      if (touched.title) {
                        setFieldErrors(
                          validateLinkFields(
                            block.type,
                            e.target.value,
                            editSubtitle,
                            editUrl,
                            editThumbnailUrl
                          )
                        );
                      }
                    }}
                    onBlur={() => handleBlur("title")}
                    placeholder="링크 제목을 입력하세요"
                    className={`h-9 text-xs bg-slate-950 ${
                      fieldErrors.title && touched.title ? "border-rose-500 ring-2 ring-rose-500/30" : ""
                    }`}
                  />
                  {fieldErrors.title && touched.title && (
                    <p className="text-[11px] text-rose-400 flex items-center gap-1 mt-1">
                      <AlertCircle className="w-3 h-3" />
                      <span>{fieldErrors.title}</span>
                    </p>
                  )}
                </div>

                {/* 2. Subtitle Input */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-slate-300">서브 텍스트 (설명)</label>
                    <span
                      className={`text-[11px] font-mono ${
                        editSubtitle.length > 100 ? "text-rose-400 font-bold" : "text-slate-500"
                      }`}
                    >
                      {editSubtitle.length} / 100자
                    </span>
                  </div>
                  <Input
                    type="text"
                    value={editSubtitle}
                    onChange={(e) => {
                      setEditSubtitle(e.target.value);
                      if (touched.subtitle) {
                        setFieldErrors(
                          validateLinkFields(
                            block.type,
                            editTitle,
                            e.target.value,
                            editUrl,
                            editThumbnailUrl
                          )
                        );
                      }
                    }}
                    onBlur={() => handleBlur("subtitle")}
                    placeholder="링크에 대한 간단한 설명을 입력하세요"
                    className={`h-9 text-xs bg-slate-950 ${
                      fieldErrors.subtitle && touched.subtitle ? "border-rose-500 ring-2 ring-rose-500/30" : ""
                    }`}
                  />
                  {fieldErrors.subtitle && touched.subtitle && (
                    <p className="text-[11px] text-rose-400 flex items-center gap-1 mt-1">
                      <AlertCircle className="w-3 h-3" />
                      <span>{fieldErrors.subtitle}</span>
                    </p>
                  )}
                </div>

                {/* 3. URL & Thumbnail Input for LINK */}
                {block.type === "LINK" && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        이동 URL 주소 <span className="text-rose-400">*</span>
                      </label>
                      <Input
                        type="text"
                        value={editUrl}
                        onChange={(e) => {
                          setEditUrl(e.target.value);
                          if (touched.url) {
                            setFieldErrors(
                              validateLinkFields(
                                block.type,
                                editTitle,
                                editSubtitle,
                                e.target.value,
                                editThumbnailUrl
                              )
                            );
                          }
                        }}
                        onBlur={() => handleBlur("url")}
                        placeholder="https://..."
                        className={`h-9 text-xs bg-slate-950 ${
                          fieldErrors.url && touched.url ? "border-rose-500 ring-2 ring-rose-500/30" : ""
                        }`}
                      />
                      {fieldErrors.url && touched.url ? (
                        <p className="text-[11px] text-rose-400 flex items-center gap-1 mt-1">
                          <AlertCircle className="w-3 h-3" />
                          <span>{fieldErrors.url}</span>
                        </p>
                      ) : (
                        isUrlValid && (
                          <p className="text-[11px] text-emerald-400 flex items-center gap-1 mt-1">
                            <Check className="w-3 h-3" />
                            <span>유효한 URL 주소입니다.</span>
                          </p>
                        )
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        썸네일 이미지 URL (선택)
                      </label>
                      <Input
                        type="text"
                        value={editThumbnailUrl}
                        onChange={(e) => {
                          setEditThumbnailUrl(e.target.value);
                          if (touched.thumbnailUrl) {
                            setFieldErrors(
                              validateLinkFields(
                                block.type,
                                editTitle,
                                editSubtitle,
                                editUrl,
                                e.target.value
                              )
                            );
                          }
                        }}
                        onBlur={() => handleBlur("thumbnailUrl")}
                        placeholder="https://images.unsplash.com/..."
                        className={`h-9 text-xs bg-slate-950 ${
                          fieldErrors.thumbnailUrl && touched.thumbnailUrl
                            ? "border-rose-500 ring-2 ring-rose-500/30"
                            : ""
                        }`}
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

                {/* 4. URL Input for VIDEO_EMBED */}
                {block.type === "VIDEO_EMBED" && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      유튜브 동영상 주소 (URL) <span className="text-rose-400">*</span>
                    </label>
                    <Input
                      type="text"
                      value={editUrl}
                      onChange={(e) => {
                        setEditUrl(e.target.value);
                        if (touched.url) {
                          setFieldErrors(
                            validateLinkFields(
                              block.type,
                              editTitle,
                              editSubtitle,
                              e.target.value,
                              editThumbnailUrl
                            )
                          );
                        }
                      }}
                      onBlur={() => handleBlur("url")}
                      placeholder="https://www.youtube.com/watch?v=..."
                      className={`h-9 text-xs bg-slate-950 ${
                        fieldErrors.url && touched.url ? "border-rose-500 ring-2 ring-rose-500/30" : ""
                      }`}
                    />
                    {fieldErrors.url && touched.url ? (
                      <p className="text-[11px] text-rose-400 flex items-center gap-1 mt-1">
                        <AlertCircle className="w-3 h-3" />
                        <span>{fieldErrors.url}</span>
                      </p>
                    ) : (
                      isUrlValid && (
                        <p className="text-[11px] text-emerald-400 flex items-center gap-1 mt-1">
                          <Check className="w-3 h-3" />
                          <span>유효한 유튜브 동영상 주소입니다.</span>
                        </p>
                      )
                    )}
                  </div>
                )}

                {/* 활성화 체크박스 */}
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id={`enable-check-${block.id}`}
                    checked={editIsEnabled}
                    onChange={(e) => setEditIsEnabled(e.target.checked)}
                    className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 accent-indigo-600 cursor-pointer"
                  />
                  <label
                    htmlFor={`enable-check-${block.id}`}
                    className="text-xs font-semibold text-slate-300 cursor-pointer"
                  >
                    프로필에 링크 노출 (활성화)
                  </label>
                </div>
              </div>
            )}

            {/* 인라인 폼 하단 액션 버튼들 */}
            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-800">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancelEdit}
                disabled={isSaving}
                className="text-xs px-3.5 py-1.5 h-8 border-slate-700 text-slate-300 hover:text-white"
              >
                취소
              </Button>
              <Button
                type="submit"
                disabled={isSaving}
                className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-1.5 h-8 rounded-lg shadow-md flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>저장 중...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                    <span>저장 완료</span>
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      )}
    </Card>
  );
}
