"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogClose,
  DialogContent,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Trash2, Loader2, Link2 } from "lucide-react";

interface DeleteConfirmModalProps {
  isOpen: boolean;
  linkTitle: string;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
}

export default function DeleteConfirmModal({
  isOpen,
  linkTitle,
  onClose,
  onConfirm,
}: DeleteConfirmModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      await onConfirm();
      onClose();
    } catch (error) {
      console.error("삭제 처리 실패:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !isDeleting && onClose()}>
      <div className="flex flex-col">
        {/* 모달 헤더 */}
        <DialogHeader className="bg-slate-900 border-b border-slate-800/80 px-6 py-4 flex items-center justify-between">
          <DialogTitle className="flex items-center gap-2.5 text-base font-bold text-rose-400">
            <div className="w-8 h-8 rounded-lg bg-rose-950/80 border border-rose-800/60 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
            </div>
            <span>정말 삭제하시겠습니까?</span>
          </DialogTitle>
          <DialogClose onClick={() => { if (!isDeleting) onClose(); }} />
        </DialogHeader>

        {/* 모달 본문 */}
        <DialogContent className="p-6 space-y-4">
          <p className="text-xs text-slate-300 leading-relaxed">
            아래 링크 항목을 삭제하시겠습니까? 이 링크는 프로필 목록과 Firebase 데이터베이스에서 즉시 제거됩니다.
          </p>

          {/* 링크 이름 표시 영역 */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 flex items-center gap-3 shadow-inner">
            <div className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0">
              <Link2 className="w-4 h-4 text-slate-400" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                삭제 대상 링크
              </span>
              <span className="text-sm font-bold text-white truncate block">
                {linkTitle || "제목 없음"}
              </span>
            </div>
          </div>

          {/* 경고 문구: 빨간색 "이 작업은 되돌릴 수 없습니다" */}
          <div className="bg-rose-950/40 border border-rose-800/60 rounded-xl p-3 flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span className="text-xs font-bold text-rose-400">
              이 작업은 되돌릴 수 없습니다
            </span>
          </div>
        </DialogContent>

        {/* 모달 푸터 버튼들: [취소] [삭제하기] */}
        <DialogFooter className="bg-slate-950 px-6 py-3.5 border-t border-slate-800 flex items-center justify-end gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isDeleting}
            className="text-xs px-4 py-2 border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800"
          >
            취소
          </Button>
          <Button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
            className="text-xs bg-rose-600 hover:bg-rose-500 text-white font-bold px-4 py-2 rounded-xl shadow-lg shadow-rose-600/30 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {isDeleting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>삭제 중...</span>
              </>
            ) : (
              <>
                <Trash2 className="w-3.5 h-3.5" />
                <span>삭제하기</span>
              </>
            )}
          </Button>
        </DialogFooter>
      </div>
    </Dialog>
  );
}
