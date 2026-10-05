"use client";

import React, { useState } from "react";
import { X, Download, Copy, Check, QrCode } from "lucide-react";

interface QRCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  url: string;
  username: string;
}

export default function QRCodeModal({ isOpen, onClose, url, username }: QRCodeModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(url)}&color=0f172a&bgcolor=ffffff`;

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-sm w-full shadow-2xl relative text-white">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-4">
          <QrCode className="w-6 h-6 text-indigo-400" />
          <h3 className="font-bold text-lg">프로필 QR 코드</h3>
        </div>

        <p className="text-xs text-slate-400 mb-4">
          스마트폰 카메라인식으로 바로 <span className="text-indigo-300 font-semibold">@{username}</span>의 마이링크 프로필에 접속할 수 있습니다.
        </p>

        <div className="bg-white p-4 rounded-xl flex items-center justify-center mb-5 shadow-inner">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qrImageUrl} alt="MyLink QR Code" className="w-48 h-48 object-contain" />
        </div>

        <div className="bg-slate-800/80 border border-slate-700/60 rounded-lg p-2.5 mb-4 flex items-center justify-between text-xs text-slate-300">
          <span className="truncate max-w-[200px] font-mono">{url}</span>
          <button
            onClick={handleCopyUrl}
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-700 hover:bg-slate-600 text-white transition text-[11px]"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? "복사됨" : "복사"}
          </button>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleDownloadQR}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-xl transition shadow-lg shadow-indigo-600/30"
          >
            <Download className="w-4 h-4" />
            QR 코드 다운로드
          </button>
        </div>
      </div>
    </div>
  );
}
