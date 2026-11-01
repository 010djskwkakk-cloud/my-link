"use client";

import React, { useState } from "react";
import {
  X,
  Copy,
  Check,
  Share2,
  QrCode,
  Download,
  ExternalLink,
  Globe,
  MessageCircle,
} from "lucide-react";

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  url: string;
  username: string;
  displayName: string;
}

export default function ShareModal({
  isOpen,
  onClose,
  url,
  username,
  displayName,
}: ShareModalProps) {
  const [copied, setCopied] = useState(false);
  const [showQR, setShowQR] = useState(false);

  if (!isOpen) return null;

  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(
    url
  )}&color=0f172a&bgcolor=ffffff`;

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("클립보드 복사 실패:", err);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${displayName}님의 MyLink 프로필`,
          text: `${displayName}님의 링크 모음 프로필을 확인해보세요!`,
          url: url,
        });
      } catch (err) {
        // 사용자가 공유 창을 취소한 경우 무시
      }
    } else {
      handleCopyUrl();
    }
  };

  const handleDownloadQR = async () => {
    try {
      const response = await fetch(qrImageUrl);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = `mylink_qr_${username}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      window.open(qrImageUrl, "_blank");
    }
  };

  // 소셜 공유 URL들
  const shareTwitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    `${displayName}님의 MyLink 프로필`
  )}&url=${encodeURIComponent(url)}`;
  const shareFacebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl p-5 sm:p-6 max-w-md w-full shadow-2xl relative text-white">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-950 border border-indigo-700/60 flex items-center justify-center text-indigo-400">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">프로필 공유하기</h3>
              <p className="text-xs text-slate-400">
                <span className="text-indigo-300 font-semibold">@{username}</span>님의 링크 페이지를 세상에 공유하세요.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* URL Copy Box */}
        <div className="my-5 space-y-2">
          <label className="text-xs font-semibold text-slate-300">내 공개 링크 주소</label>
          <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl p-2.5 shadow-inner">
            <Globe className="w-4 h-4 text-indigo-400 shrink-0 ml-1" />
            <input
              type="text"
              readOnly
              value={url}
              className="bg-transparent text-xs text-slate-200 font-mono w-full focus:outline-none truncate"
            />
            <button
              onClick={handleCopyUrl}
              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center gap-1.5 transition shrink-0 shadow-sm"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-300" />
                  <span className="text-emerald-200">복사됨!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>복사</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Quick Share Buttons */}
        <div className="space-y-3 mb-5">
          <label className="text-xs font-semibold text-slate-300">빠른 공유</label>
          <div className="grid grid-cols-2 gap-2">
            {typeof navigator !== "undefined" && "share" in navigator && (
              <button
                onClick={handleNativeShare}
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 transition"
              >
                <Share2 className="w-4 h-4 text-indigo-400" />
                <span>스마트폰 공유</span>
              </button>
            )}

            <button
              onClick={() => setShowQR(!showQR)}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-semibold transition ${
                showQR
                  ? "bg-indigo-600 border-indigo-500 text-white"
                  : "bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200"
              }`}
            >
              <QrCode className="w-4 h-4" />
              <span>{showQR ? "QR 숨기기" : "QR 코드 보기"}</span>
            </button>

            <a
              href={shareTwitterUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 transition"
            >
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
              <span>X (트위터)</span>
            </a>

            <a
              href={shareFacebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 transition"
            >
              <svg className="w-3.5 h-3.5 fill-current text-blue-500" viewBox="0 0 24 24">
                <path d="M9 8H6v4h3v12h5V12h3.642L18 8h-4V6.333C14 5.374 14.5 5 15.5 5H18V0h-3.808C10.592 0 9 1.583 9 4.615V8z" />
              </svg>
              <span>페이스북</span>
            </a>
          </div>
        </div>

        {/* QR Code Section (Expandable) */}
        {showQR && (
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col items-center animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-white p-3 rounded-xl shadow-lg mb-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qrImageUrl} alt="QR Code" className="w-36 h-36 object-contain" />
            </div>
            <p className="text-[11px] text-slate-400 mb-3 text-center">
              카메라로 스캔하면 즉시 프로필 페이지로 이동합니다.
            </p>
            <button
              onClick={handleDownloadQR}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-white rounded-lg transition"
            >
              <Download className="w-3.5 h-3.5 text-indigo-400" />
              <span>QR 이미지 다운로드 (.png)</span>
            </button>
          </div>
        )}

        {/* Footer info */}
        <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
          <span>인스타그램 바이오, 명함 등에 활용하세요!</span>
          <button
            onClick={() => window.open(url, "_blank")}
            className="flex items-center gap-1 text-indigo-400 hover:text-indigo-300 font-semibold"
          >
            <span>새 탭에서 열기</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
}
