"use client";

import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  Link2,
  Cloud,
  Sparkles,
  ShieldCheck,
  BarChart3,
  Layers,
  ArrowRight,
  Database,
  Lock,
  Eye,
  CheckCircle2,
  Loader2,
} from "lucide-react";

interface UnauthenticatedNoticeProps {
  onPreviewSample?: () => void;
}

export default function UnauthenticatedNotice({ onPreviewSample }: UnauthenticatedNoticeProps) {
  const { loginWithGoogle, loading } = useAuth();
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleLogin = async () => {
    try {
      setIsLoggingIn(true);
      await loginWithGoogle();
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="relative overflow-hidden min-h-[calc(100vh-60px)] flex flex-col items-center justify-center px-4 py-12 sm:px-6 lg:px-8 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-slate-100 font-sans">
      {/* Background Glow effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-3xl w-full flex flex-col items-center text-center">
        {/* Status Chip */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-950/80 border border-indigo-700/60 text-indigo-300 text-xs font-semibold mb-6 shadow-sm">
          <Lock className="w-3.5 h-3.5 text-indigo-400" />
          <span>로그인 후 이용 가능한 서비스입니다</span>
        </div>

        {/* Main Title */}
        <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight mb-4">
          <span className="text-white">나만의 맞춤 링크 모음,</span>
          <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400">
            구글 로그인으로 3초 만에 시작하세요
          </span>
        </h1>

        {/* Subtitle Description */}
        <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto leading-relaxed mb-8">
          구글 계정으로 로그인하면 Firestore의 개인화 경로인{" "}
          <code className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-indigo-950/90 text-indigo-300 border border-indigo-800/80">
            users/{"{user.uid}"}/links
          </code>
          에 나만의 링크 저장소가 자동 생성됩니다. 언제 어디서나 안전하고 빠르게 관리해 보세요.
        </p>

        {/* Primary Call to Action */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full justify-center mb-12">
          <button
            onClick={handleLogin}
            disabled={loading || isLoggingIn}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-3.5 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-base shadow-xl shadow-indigo-500/10 hover:shadow-indigo-500/25 transition-all transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 cursor-pointer"
          >
            {isLoggingIn ? (
              <Loader2 className="w-5 h-5 animate-spin text-slate-800" />
            ) : (
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
            )}
            <span>Google 계정으로 계속하기</span>
            <ArrowRight className="w-4 h-4 text-slate-600" />
          </button>

          {onPreviewSample && (
            <button
              onClick={onPreviewSample}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-slate-800/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/80 font-semibold text-sm transition"
            >
              <Eye className="w-4 h-4 text-indigo-400" />
              <span>샘플 프로필 둘러보기</span>
            </button>
          )}
        </div>

        {/* Feature Cards Grid (로그인 후 사용 가능한 주요 기능 설명) */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-left">
          {/* Card 1 */}
          <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-sm hover:border-slate-700 transition">
            <div className="w-10 h-10 rounded-xl bg-indigo-950/80 border border-indigo-700/50 flex items-center justify-center text-indigo-400 mb-3">
              <Database className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-white text-base mb-1.5 flex items-center gap-1.5">
              <span>개인화된 Firestore 저장소</span>
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              사용자의 고유 식별자(UID)를 기반으로 <code className="text-indigo-300 font-mono">users/{`{uid}`}/links</code> 경로에 데이터가 실시간으로 안전하게 격리 저장됩니다.
            </p>
          </div>

          {/* Card 2 */}
          <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-sm hover:border-slate-700 transition">
            <div className="w-10 h-10 rounded-xl bg-purple-950/80 border border-purple-700/50 flex items-center justify-center text-purple-400 mb-3">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-white text-base mb-1.5 flex items-center gap-1.5">
              <span>실시간 링크 편집 & 순서 제어</span>
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              최신 생성일 기준 자동 정렬, 원클릭 다이얼로그 추가, 손쉬운 링크 활성화/비활성화 및 즉각적인 UI 반영을 지원합니다.
            </p>
          </div>

          {/* Card 3 */}
          <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-sm hover:border-slate-700 transition sm:col-span-2 lg:col-span-1">
            <div className="w-10 h-10 rounded-xl bg-pink-950/80 border border-pink-700/50 flex items-center justify-center text-pink-400 mb-3">
              <BarChart3 className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-white text-base mb-1.5 flex items-center gap-1.5">
              <span>클릭 수 분석 & 프로필 뷰</span>
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              링크별 방문자 클릭 통계를 모니터링하고 인스타그램, 유튜브, 블로그 등 소셜 바이오에 최적화된 공개 링크 페이지를 제공합니다.
            </p>
          </div>
        </div>

        {/* Security & Info Footer */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Google 공식 OAuth 2.0 보안 인증</span>
          </div>
          <span>•</span>
          <div className="flex items-center gap-1.5">
            <Cloud className="w-4 h-4 text-indigo-400" />
            <span>Firebase Cloud Firestore 실시간 연동</span>
          </div>
        </div>
      </div>
    </div>
  );
}
