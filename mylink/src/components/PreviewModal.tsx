"use client";

import React, { useState } from "react";
import { UserProfile } from "@/types/mylink";
import PublicProfileView from "./PublicProfileView";
import {
  X,
  Smartphone,
  ExternalLink,
  Share2,
  Maximize2,
  RotateCcw,
  Sparkles,
} from "lucide-react";

interface PreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  onOpenShareModal: () => void;
}

export default function PreviewModal({
  isOpen,
  onClose,
  profile,
  onOpenShareModal,
}: PreviewModalProps) {
  const [deviceScale, setDeviceScale] = useState<"normal" | "fit">("normal");

  if (!isOpen) return null;

  const publicUrl = typeof window !== "undefined"
    ? `${window.location.origin}/${profile.username || "me"}`
    : `/${profile.username || "me"}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-2 sm:p-4 animate-in fade-in duration-200">
      <div className="relative max-w-lg w-full h-[92vh] max-h-[850px] flex flex-col items-center">
        {/* Top Control Bar */}
        <div className="w-full flex items-center justify-between px-3 py-2 bg-slate-900/90 border border-slate-700/80 rounded-2xl mb-3 shadow-xl backdrop-blur-sm text-white">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-950 border border-indigo-700/60 flex items-center justify-center text-indigo-400">
              <Smartphone className="w-4 h-4" />
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-bold flex items-center gap-1.5">
                모바일 실시간 미리보기
                <span className="text-[10px] bg-emerald-950 text-emerald-300 border border-emerald-800 px-1.5 py-0.2 rounded-full font-mono">
                  LIVE
                </span>
              </span>
              <span className="text-[10px] text-slate-400 font-mono">@{profile.username}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onOpenShareModal}
              className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 transition shadow-sm"
              title="이 프로필 공유하기"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">공유</span>
            </button>

            <button
              onClick={() => window.open(publicUrl, "_blank")}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium flex items-center gap-1.5 transition"
              title="새 탭에서 열기"
            >
              <ExternalLink className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden sm:inline">새 탭</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-200 transition"
              title="닫기"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Smartphone Shell Frame */}
        <div className="relative w-full max-w-[390px] flex-1 bg-slate-900 rounded-[44px] p-3.5 shadow-2xl border-4 border-slate-700/90 flex flex-col overflow-hidden">
          {/* Phone Dynamic Island / Camera Notch */}
          <div className="absolute top-5 left-1/2 -translate-x-1/2 w-28 h-5 bg-black rounded-full z-30 flex items-center justify-end px-3">
            <div className="w-2.5 h-2.5 rounded-full bg-slate-800 border border-slate-700/80" />
          </div>

          {/* Screen Content Wrapper */}
          <div className="w-full h-full rounded-[34px] overflow-y-auto overflow-x-hidden bg-slate-950 shadow-inner relative flex flex-col no-scrollbar">
            <PublicProfileView profile={profile} />
          </div>

          {/* Phone Bottom Home Bar Indicator */}
          <div className="w-28 h-1 bg-slate-500/50 rounded-full mx-auto mt-2 shrink-0 pointer-events-none" />
        </div>
      </div>
    </div>
  );
}
