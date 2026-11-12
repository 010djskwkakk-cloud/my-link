"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import {
  Sparkles,
  ArrowRight,
  Play,
  Check,
  Smartphone,
  Palette,
  QrCode,
  Globe,
  ChevronDown,
  ChevronUp,
  Heart,
  Share2,
  Flame,
  Zap,
  CheckCircle2,
  HelpCircle,
  Eye,
  Sliders,
  MousePointerClick,
  Database,
  ShieldCheck,
  BarChart3,
  Layers,
  Loader2,
  User,
  Coffee,
  ShoppingBag,
  ExternalLink,
  Video,
} from "lucide-react";
import { SocialIcon } from "@/components/SocialIcons";

interface LandingPageProps {
  onPreviewSample?: () => void;
  onGoToDashboard?: () => void;
  isLoggedIn?: boolean;
}

// 🎨 인터랙티브 체험용 테마 프리셋
interface DemoTheme {
  id: string;
  name: string;
  badge: string;
  bgClass: string;
  cardBgClass: string;
  buttonClass: string;
  textColor: string;
  subtextColor: string;
  accentColor: string;
  ringClass: string;
}

const DEMO_THEMES: DemoTheme[] = [
  {
    id: "cyber-dark",
    name: "사이버 다크",
    badge: "인기 ⚡",
    bgClass: "from-slate-950 via-slate-900 to-indigo-950",
    cardBgClass: "bg-slate-900/90 border-slate-700/80 shadow-indigo-950/50",
    buttonClass: "bg-slate-800/90 hover:bg-slate-700/90 border-slate-700 text-white shadow-lg shadow-indigo-500/10",
    textColor: "text-white",
    subtextColor: "text-slate-400",
    accentColor: "from-indigo-500 to-purple-500",
    ringClass: "ring-indigo-500",
  },
  {
    id: "neon-punk",
    name: "네온 퍼플",
    badge: "화려함 🔮",
    bgClass: "from-indigo-950 via-purple-950 to-pink-950",
    cardBgClass: "bg-purple-950/70 border-pink-500/40 shadow-purple-950/60",
    buttonClass: "bg-purple-900/80 hover:bg-purple-800/90 border-pink-500/50 text-pink-100 shadow-lg shadow-pink-500/20",
    textColor: "text-white",
    subtextColor: "text-pink-300/80",
    accentColor: "from-pink-500 to-purple-500",
    ringClass: "ring-pink-500",
  },
  {
    id: "pastel-bloom",
    name: "파스텔 선셋",
    badge: "감성 🌸",
    bgClass: "from-amber-950/80 via-rose-950/90 to-purple-950",
    cardBgClass: "bg-rose-950/60 border-rose-500/30 shadow-rose-950/50",
    buttonClass: "bg-rose-900/60 hover:bg-rose-800/70 border-rose-400/40 text-rose-100 shadow-lg shadow-rose-500/15",
    textColor: "text-rose-50",
    subtextColor: "text-rose-200/80",
    accentColor: "from-amber-400 to-rose-400",
    ringClass: "ring-rose-400",
  },
  {
    id: "minimal-emerald",
    name: "에메랄드 숲",
    badge: "모던 🌿",
    bgClass: "from-slate-950 via-teal-950/80 to-emerald-950",
    cardBgClass: "bg-teal-950/60 border-emerald-500/30 shadow-teal-950/50",
    buttonClass: "bg-teal-900/60 hover:bg-teal-800/70 border-emerald-500/40 text-emerald-100 shadow-lg shadow-emerald-500/15",
    textColor: "text-emerald-50",
    subtextColor: "text-emerald-300/80",
    accentColor: "from-emerald-400 to-teal-400",
    ringClass: "ring-emerald-400",
  },
];

// 👥 크리에이터 페르소나 프리셋
interface PersonaData {
  id: string;
  name: string;
  handle: string;
  role: string;
  tag: string;
  avatar: string;
  bio: string;
  themeIndex: number;
  socials: { icon: "youtube" | "instagram" | "github" | "twitter"; url: string }[];
  links: {
    title: string;
    subtitle: string;
    icon: string;
    badge?: string;
    clicks: number;
  }[];
}

const PERSONAS: PersonaData[] = [
  {
    id: "creator",
    name: "알렉스 (Alex Tech)",
    handle: "alex_tech",
    role: "테크 유튜버 & 리뷰어",
    tag: "크리에이터 🎬",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80",
    bio: "💻 최신 테크 기기 & 데스크셋업 리뷰 | 매주 화/목 19시 유튜브 영상 업로드!",
    themeIndex: 0,
    socials: [
      { icon: "youtube", url: "#" },
      { icon: "instagram", url: "#" },
      { icon: "github", url: "#" },
      { icon: "twitter", url: "#" },
    ],
    links: [
      {
        title: "🎬 2026 M3 Max 맥북 한 달 실사용 리뷰",
        subtitle: "유튜브 영상 즉시 재생하기",
        icon: "video",
        badge: "HOT 🔥",
        clicks: 3420,
      },
      {
        title: "⚡ [단독특가] 알렉스 데스크셋업 아이템 모음",
        subtitle: "쿠폰코드 'ALEX2026' 입력 시 15% 할인",
        icon: "bag",
        badge: "할인 🏷️",
        clicks: 5820,
      },
      {
        title: "💬 테크 & 크리에이터 공식 디스코드",
        subtitle: "함께 질문하고 소통하는 2,500명 커뮤니티",
        icon: "chat",
        clicks: 1980,
      },
    ],
  },
  {
    id: "artist",
    name: "민지 (Minji Art)",
    handle: "minji_draws",
    role: "일러스트레이터 & 인스타툰",
    tag: "일러스트 & 굿즈 🎨",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=300&auto=format&fit=crop&q=80",
    bio: "🌸 포근한 일상과 동물들을 그립니다 | 텀블벅 굿즈 펀딩 오픈 완료 🐱",
    themeIndex: 2,
    socials: [
      { icon: "instagram", url: "#" },
      { icon: "twitter", url: "#" },
    ],
    links: [
      {
        title: "🧸 2026 봄맞이 고양이 스티커팩 펀딩",
        subtitle: "텀블벅 달성률 430% 돌파 감사 이벤트",
        icon: "heart",
        badge: "D-3",
        clicks: 4210,
      },
      {
        title: "🖼️ 민지의 포트폴리오 & 개인전 예약",
        subtitle: "성수동 갤러리 팝업 전시 관람 안내",
        icon: "palette",
        clicks: 2130,
      },
      {
        title: "📱 카카오톡 테마 & 배경화면 무료 다운로드",
        subtitle: "매월 1일 신규 일러스트 업데이트",
        icon: "gift",
        badge: "FREE",
        clicks: 6790,
      },
    ],
  },
  {
    id: "cafe",
    name: "카페 모먼트 (Cafe Moment)",
    handle: "cafe_moment_official",
    role: "스페셜티 카페 & 베이커리",
    tag: "F&B / 로컬 비즈니스 ☕",
    avatar: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=300&auto=format&fit=crop&q=80",
    bio: "☕ 성수동 필터커피 & 시오빵 맛집 | 월-일 11:00 ~ 21:00 (반려동물 동반 가능)",
    themeIndex: 3,
    socials: [
      { icon: "instagram", url: "#" },
      { icon: "youtube", url: "#" },
    ],
    links: [
      {
        title: "🥐 매일 아침 구워내는 소금빵 예약하기",
        subtitle: "네이버 스마트스토어 당일 픽업 예약",
        icon: "bag",
        badge: "인기 No.1",
        clicks: 8190,
      },
      {
        title: "📍 네이버 지도에서 길찾기 & 리뷰 쓰기",
        subtitle: "성수역 3번 출구 도보 5분 (주차 안내)",
        icon: "globe",
        clicks: 4320,
      },
      {
        title: "🎁 모먼트 시그니처 드립백 세트 선물하기",
        subtitle: "카카오톡 선물하기 공식 입점",
        icon: "gift",
        clicks: 2980,
      },
    ],
  },
  {
    id: "developer",
    name: "진우 (Dev Jin)",
    handle: "jinwoo_code",
    role: "풀스택 엔지니어 & 인디해커",
    tag: "개발자 & 스타트업 💻",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80",
    bio: "🚀 오픈소스와 AI 사이드 프로젝트를 만듭니다 | Product Hunt 런칭 도전기",
    themeIndex: 1,
    socials: [
      { icon: "github", url: "#" },
      { icon: "twitter", url: "#" },
    ],
    links: [
      {
        title: "⭐ 깃허브 스타 1.2k 오픈소스 라이브러리",
        subtitle: "React & Next.js 초경량 애니메이션 유틸",
        icon: "code",
        badge: "v2.0",
        clicks: 3890,
      },
      {
        title: "✍️ 기술 블로그: 1인 SaaS 개발 회고록",
        subtitle: "기획부터 결제 연동까지 3주 완성 가이드",
        icon: "globe",
        clicks: 2450,
      },
      {
        title: "☕ 커피 한 잔 후원하기 (Buy Me a Coffee)",
        subtitle: "꾸준한 오픈소스 개발에 큰 힘이 됩니다!",
        icon: "coffee",
        clicks: 1120,
      },
    ],
  },
];

export default function LandingPage({
  onPreviewSample,
  onGoToDashboard,
  isLoggedIn = false,
}: LandingPageProps) {
  const { loginWithGoogle, loading } = useAuth();
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // 1. 인터랙티브 스마트폰 시뮬레이터 상태
  const [selectedPersona, setSelectedPersona] = useState<PersonaData>(PERSONAS[0]);
  const [currentThemeIndex, setCurrentThemeIndex] = useState<number>(0);
  const [interactiveClicks, setInteractiveClicks] = useState<Record<number, number>>({
    0: PERSONAS[0].links[0].clicks,
    1: PERSONAS[0].links[1].clicks,
    2: PERSONAS[0].links[2].clicks,
  });
  const [clickToast, setClickToast] = useState<{ id: number; text: string } | null>(null);

  // 2. 인터랙티브 샌드박스 미니 빌더 상태
  const [sandboxName, setSandboxName] = useState("마이링크 스타");
  const [sandboxHandle, setSandboxHandle] = useState("my_creator");
  const [sandboxBio, setSandboxBio] = useState("🌟 내 첫 번째 멀티링크 페이지입니다!");
  const [sandboxLinkTitle, setSandboxLinkTitle] = useState("🛍️ 나의 추천 스토어 바로가기");

  // 3. FAQ 아코디언 상태
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // 로그인 핸들러
  const handleLogin = async () => {
    try {
      setIsLoggingIn(true);
      await loginWithGoogle();
    } finally {
      setIsLoggingIn(false);
    }
  };

  // 페르소나 변경 시
  const handleSelectPersona = (persona: PersonaData) => {
    setSelectedPersona(persona);
    setCurrentThemeIndex(persona.themeIndex);
    const newClicks: Record<number, number> = {};
    persona.links.forEach((l, idx) => {
      newClicks[idx] = l.clicks;
    });
    setInteractiveClicks(newClicks);
  };

  // 목업 폰 내 링크 클릭 시 반응형 재미 효과 (클릭 수 증가 & 토스트)
  const handleSimulatedLinkClick = (idx: number, title: string) => {
    setInteractiveClicks((prev) => ({
      ...prev,
      [idx]: (prev[idx] || 0) + 1,
    }));
    setClickToast({
      id: Date.now(),
      text: `🎉 "${title.slice(0, 14)}..." 클릭 수 카운트 +1 상승!`,
    });
    setTimeout(() => {
      setClickToast(null);
    }, 2400);
  };

  const activeTheme = DEMO_THEMES[currentThemeIndex];

  return (
    <div className="relative min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white overflow-hidden">
      {/* 🌌 배경 앰비언트 글로우 애니메이션 */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] pointer-events-none -z-10 overflow-hidden">
        <div className="absolute -top-32 left-1/4 w-[500px] h-[500px] bg-gradient-to-tr from-indigo-600/20 via-purple-600/20 to-pink-600/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute top-48 right-1/4 w-[420px] h-[420px] bg-gradient-to-br from-cyan-600/15 to-blue-600/15 rounded-full blur-[100px]" />
      </div>

      {/* 🚀 1. HERO SECTION */}
      <section className="relative pt-10 sm:pt-16 pb-16 sm:pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* 상단 공지 뱃지 */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-950/80 border border-indigo-700/60 shadow-lg shadow-indigo-900/30 backdrop-blur-md text-indigo-300 text-xs sm:text-sm font-medium hover:border-indigo-500 transition-all cursor-default">
            <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>차세대 클라우드 멀티링크 &middot; Firestore 실시간 연동</span>
            <span className="hidden sm:inline text-indigo-400/60">|</span>
            <span className="hidden sm:inline font-mono text-[11px] text-emerald-400 font-bold">
              users/&#123;uid&#125;/links
            </span>
          </div>
        </div>

        {/* 메인 히어로 타이틀 & 설명 */}
        <div className="text-center max-w-4xl mx-auto mb-10 sm:mb-14">
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.15] mb-5">
            <span className="text-white">나의 모든 온·오프라인 연결을</span>
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400">
              단 하나의 감각적인 링크로, MyLink
            </span>
          </h1>

          <p className="text-slate-300 text-sm sm:text-lg max-w-2xl mx-auto leading-relaxed mb-8">
            인스타그램, 유튜브, 블로그, 스마트스토어, 포트폴리오까지. <br className="hidden sm:inline" />
            구글 계정으로 <strong>단 3초 만에</strong> 시작하고, 모바일에서 실시간으로 빛나는 프로필을 완성하세요.
          </p>

          {/* CTA 버튼 그룹 */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 max-w-md mx-auto">
            {isLoggedIn ? (
              <button
                onClick={onGoToDashboard}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-sm sm:text-base shadow-xl shadow-indigo-600/30 hover:scale-[1.02] active:scale-[0.98] transition cursor-pointer"
              >
                <Sliders className="w-5 h-5" />
                <span>내 대시보드로 이동하기</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleLogin}
                disabled={loading || isLoggingIn}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-7 py-3.5 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-sm sm:text-base shadow-xl shadow-white/10 hover:shadow-indigo-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-60 cursor-pointer"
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
                <span>Google 계정으로 1초 시작</span>
                <ArrowRight className="w-4 h-4 text-slate-600" />
              </button>
            )}

            {onPreviewSample && (
              <button
                onClick={onPreviewSample}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/80 font-semibold text-sm transition hover:scale-[1.02] cursor-pointer"
              >
                <Eye className="w-4 h-4 text-indigo-400" />
                <span>샘플 프로필 둘러보기</span>
              </button>
            )}
          </div>

          {/* 소셜 증명 칩 */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs text-slate-400">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>평생 무료 기본 제공</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>3초 만에 생성 완료</span>
            </div>
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-indigo-400" />
              <span>Google OAuth 2.0 보안 인증</span>
            </div>
          </div>
        </div>

        {/* 📱 2. 인터랙티브 스마트폰 시뮬레이터 (재미있는 조작 요소) */}
        <div className="relative mt-6 sm:mt-12 bg-slate-900/60 border border-slate-800/90 rounded-3xl p-4 sm:p-8 backdrop-blur-xl shadow-2xl">
          {/* 상단 컨트롤러 바 */}
          <div className="flex flex-col lg:flex-row items-center justify-between gap-4 pb-6 border-b border-slate-800">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-400 mb-1">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span>LIVE SIMULATOR</span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-white">
                직접 눌러보고 체험하는 인터랙티브 마이링크
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                페르소나와 테마를 변경하고, 스마트폰 안의 링크를 클릭해보세요!
              </p>
            </div>

            {/* 테마 피커 칩 버튼들 */}
            <div className="flex items-center gap-2 flex-wrap justify-center">
              <span className="text-xs font-semibold text-slate-400 mr-1 flex items-center gap-1">
                <Palette className="w-3.5 h-3.5" />
                <span>테마:</span>
              </span>
              {DEMO_THEMES.map((th, idx) => (
                <button
                  key={th.id}
                  onClick={() => setCurrentThemeIndex(idx)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                    currentThemeIndex === idx
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/40 ring-2 ring-indigo-400"
                      : "bg-slate-800/90 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-700/60"
                  }`}
                >
                  <span>{th.name}</span>
                  <span className="text-[10px] opacity-80">{th.badge}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 페르소나 선택 탭 */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 my-6">
            {PERSONAS.map((p) => {
              const isSelected = selectedPersona.id === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => handleSelectPersona(p)}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? "bg-indigo-950/70 border-indigo-500 shadow-lg shadow-indigo-950/50 scale-[1.02]"
                      : "bg-slate-900/70 border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-indigo-300 px-2 py-0.5 rounded-md bg-indigo-950/90 border border-indigo-800/70">
                      {p.tag}
                    </span>
                    {isSelected && <span className="w-2 h-2 rounded-full bg-emerald-400" />}
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-white truncate">{p.name}</h4>
                    <p className="text-[11px] text-slate-400 truncate font-mono">@{p.handle}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* 중앙 시뮬레이터 레이아웃: 좌측 세부설명 / 우측 스마트폰 디바이스 */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-2">
            {/* 좌측: 실시간 페르소나 설명 & 기능 매력 포인트 */}
            <div className="lg:col-span-6 space-y-4">
              <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800">
                <div className="flex items-center gap-3 mb-3">
                  <img
                    src={selectedPersona.avatar}
                    alt={selectedPersona.name}
                    className="w-12 h-12 rounded-2xl object-cover ring-2 ring-indigo-500/50"
                  />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h4 className="text-base font-bold text-white">{selectedPersona.name}</h4>
                      <CheckCircle2 className="w-4 h-4 text-indigo-400" />
                    </div>
                    <p className="text-xs text-indigo-300 font-mono">@{selectedPersona.handle}</p>
                    <p className="text-xs text-slate-400">{selectedPersona.role}</p>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-slate-900/80 p-3 rounded-xl border border-slate-800/80">
                  {selectedPersona.bio}
                </p>
              </div>

              {/* 기능 하이라이트 미니 카드 3개 */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800/70 text-center">
                  <MousePointerClick className="w-5 h-5 text-indigo-400 mx-auto mb-1.5" />
                  <div className="text-xs font-bold text-white">클릭 트래커</div>
                  <div className="text-[11px] text-slate-400">실시간 클릭 수 집계</div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800/70 text-center">
                  <Smartphone className="w-5 h-5 text-purple-400 mx-auto mb-1.5" />
                  <div className="text-xs font-bold text-white">모바일 퍼스트</div>
                  <div className="text-[11px] text-slate-400">SNS 바이오 완벽 최적화</div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800/70 text-center">
                  <Database className="w-5 h-5 text-emerald-400 mx-auto mb-1.5" />
                  <div className="text-xs font-bold text-white">클라우드 동기화</div>
                  <div className="text-[11px] text-slate-400">Firestore 영구 보관</div>
                </div>
              </div>

              {/* 안내 문구 */}
              <div className="p-3 rounded-xl bg-indigo-950/50 border border-indigo-800/60 flex items-center gap-2 text-xs text-indigo-200">
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                <span>
                  오른쪽 스마트폰 안의 링크 버튼을 직접 클릭해보세요! 클릭 수 카운터가 즉시 상승합니다.
                </span>
              </div>
            </div>

            {/* 우측: 실제 작동하는 리얼리스틱 스마트폰 목업 */}
            <div className="lg:col-span-6 flex justify-center relative">
              {/* 클릭 피드백 토스트 알림 */}
              {clickToast && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-30 px-3.5 py-1.5 rounded-full bg-emerald-500 text-slate-950 font-bold text-xs shadow-2xl flex items-center gap-1.5 animate-bounce">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{clickToast.text}</span>
                </div>
              )}

              {/* 스마트폰 기기 외형 베젤 */}
              <div className="relative w-full max-w-[320px] sm:max-w-[340px] rounded-[42px] bg-slate-900 border-4 border-slate-700 shadow-2xl shadow-indigo-950/60 p-3 overflow-hidden transition-all duration-300">
                {/* 상단 다이나믹 아일랜드 / 노치 */}
                <div className="absolute top-4 left-1/2 -translate-x-1/2 w-28 h-4 bg-slate-950 rounded-full z-20 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-slate-800 mr-2" />
                  <div className="w-2 h-2 rounded-full bg-indigo-950 ring-1 ring-indigo-500/50" />
                </div>

                {/* 폰 스크린 내부 컨테이너 */}
                <div
                  className={`relative rounded-[32px] pt-8 pb-6 px-4 bg-gradient-to-b ${activeTheme.bgClass} min-h-[480px] flex flex-col items-center text-center transition-colors duration-500`}
                >
                  {/* 프로필 이미지 & 인증 뱃지 */}
                  <div className="relative mb-3 mt-1">
                    <img
                      src={selectedPersona.avatar}
                      alt={selectedPersona.name}
                      className={`w-18 h-18 sm:w-20 sm:h-20 rounded-full object-cover shadow-xl ring-4 ${activeTheme.ringClass} transition-all`}
                    />
                    <div className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-indigo-600 border-2 border-slate-900 flex items-center justify-center text-white">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                  </div>

                  {/* 프로필 이름 & 바이오 */}
                  <h4 className={`text-base font-bold ${activeTheme.textColor} mb-0.5`}>
                    {selectedPersona.name}
                  </h4>
                  <p className={`text-xs font-mono ${activeTheme.subtextColor} mb-2`}>
                    @{selectedPersona.handle}
                  </p>
                  <p className={`text-[11px] ${activeTheme.subtextColor} max-w-[240px] leading-tight mb-4 line-clamp-2`}>
                    {selectedPersona.bio}
                  </p>

                  {/* 소셜 아이콘 바 */}
                  <div className="flex items-center gap-2 mb-4">
                    {selectedPersona.socials.map((s, i) => (
                      <div
                        key={i}
                        className="w-7 h-7 rounded-full bg-slate-900/60 border border-white/10 flex items-center justify-center text-slate-300 hover:scale-110 transition cursor-pointer"
                      >
                        <SocialIcon platform={s.icon} className="w-3.5 h-3.5" />
                      </div>
                    ))}
                  </div>

                  {/* 시뮬레이션 인터랙티브 링크 목록 */}
                  <div className="w-full space-y-2.5">
                    {selectedPersona.links.map((link, idx) => {
                      const currentClicks = interactiveClicks[idx] || link.clicks;
                      return (
                        <button
                          key={idx}
                          onClick={() => handleSimulatedLinkClick(idx, link.title)}
                          className={`w-full p-2.5 rounded-2xl border transition-all text-left flex items-center justify-between group active:scale-95 cursor-pointer ${activeTheme.buttonClass}`}
                        >
                          <div className="flex items-center gap-2 min-w-0 flex-1">
                            <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                              {link.icon === "video" && <Play className="w-4 h-4 text-rose-400 fill-rose-400" />}
                              {link.icon === "bag" && <ShoppingBag className="w-4 h-4 text-amber-400" />}
                              {link.icon === "chat" && <Share2 className="w-4 h-4 text-indigo-400" />}
                              {link.icon === "heart" && <Heart className="w-4 h-4 text-pink-400 fill-pink-400" />}
                              {link.icon === "palette" && <Palette className="w-4 h-4 text-purple-400" />}
                              {link.icon === "gift" && <Sparkles className="w-4 h-4 text-amber-300" />}
                              {link.icon === "globe" && <Globe className="w-4 h-4 text-emerald-400" />}
                              {link.icon === "code" && <SocialIcon platform="github" className="w-4 h-4 text-sky-400" />}
                              {link.icon === "coffee" && <Coffee className="w-4 h-4 text-amber-500" />}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs font-bold truncate">{link.title}</span>
                                {link.badge && (
                                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-400/20 text-amber-300 font-bold shrink-0">
                                    {link.badge}
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] opacity-75 truncate block">
                                {link.subtitle}
                              </span>
                            </div>
                          </div>

                          {/* 실시간 클릭수 뱃지 */}
                          <div className="ml-2 text-right shrink-0">
                            <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-md bg-white/10 font-mono">
                              <MousePointerClick className="w-2.5 h-2.5 text-indigo-300" />
                              <span>{currentClicks.toLocaleString()}</span>
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* 하단 브랜드 워터마크 */}
                  <div className="mt-auto pt-4 text-[10px] font-semibold text-slate-500 flex items-center gap-1">
                    <span>Powered by</span>
                    <span className="font-black text-slate-400">MyLink</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 🛠️ 3. INTERACTIVE MINI BUILDER (3초 만에 내 링크 미리 만들어보기) */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-900">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 px-3 py-1 rounded-full mb-3">
            <Zap className="w-3.5 h-3.5" />
            <span>INSTANT PLAYGROUND</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white">
            직접 타이핑해보는 3초 미니 빌더
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-2">
            이름과 대표 링크를 입력하면 실시간으로 내 마이링크 카드가 어떻게 보일지 바로 확인할 수 있습니다.
          </p>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 sm:p-8 backdrop-blur-md max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          {/* 입력 폼 필드들 */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                프로필 이름 (Display Name)
              </label>
              <input
                type="text"
                value={sandboxName}
                onChange={(e) => setSandboxName(e.target.value)}
                placeholder="예: 김크리에이터"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs sm:text-sm focus:outline-none focus:border-indigo-500 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                고유 아이디 (@Username)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-xs font-mono">
                  @
                </span>
                <input
                  type="text"
                  value={sandboxHandle}
                  onChange={(e) => setSandboxHandle(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
                  placeholder="creator_handle"
                  className="w-full pl-7 pr-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-indigo-300 font-mono text-xs sm:text-sm focus:outline-none focus:border-indigo-500 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                한 줄 소개 (Bio)
              </label>
              <input
                type="text"
                value={sandboxBio}
                onChange={(e) => setSandboxBio(e.target.value)}
                placeholder="나를 나타내는 한 줄 소개를 적어보세요"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs sm:text-sm focus:outline-none focus:border-indigo-500 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                첫 번째 대표 링크 제목
              </label>
              <input
                type="text"
                value={sandboxLinkTitle}
                onChange={(e) => setSandboxLinkTitle(e.target.value)}
                placeholder="예: 🛍️ 공식 스토어 바로가기"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs sm:text-sm focus:outline-none focus:border-indigo-500 transition"
              />
            </div>

            <div className="pt-2">
              <button
                onClick={handleLogin}
                disabled={loading || isLoggingIn}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>이 구성 그대로 Google 로그인하고 저장하기</span>
              </button>
            </div>
          </div>

          {/* 실시간 렌더링 카드 미리보기 */}
          <div className="flex flex-col items-center">
            <span className="text-xs font-mono text-slate-400 mb-3 flex items-center gap-1">
              <Eye className="w-3.5 h-3.5 text-indigo-400" />
              <span>실시간 결과 렌더링</span>
            </span>

            <div className="w-full max-w-sm rounded-3xl bg-gradient-to-b from-slate-900 to-indigo-950/80 border border-indigo-500/30 p-6 shadow-2xl flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white text-xl font-black mb-3 shadow-lg shadow-indigo-500/30">
                {sandboxName ? sandboxName.slice(0, 1).toUpperCase() : "M"}
              </div>

              <h3 className="text-base font-bold text-white mb-0.5">
                {sandboxName || "이름을 입력해주세요"}
              </h3>
              <p className="text-xs font-mono text-indigo-300 mb-2">
                @{sandboxHandle || "username"}
              </p>
              <p className="text-xs text-slate-300 mb-5 leading-relaxed">
                {sandboxBio || "한 줄 소개가 표시됩니다."}
              </p>

              {/* 생성된 첫 번째 링크 카드 */}
              <div className="w-full p-3 rounded-xl bg-indigo-600/20 border border-indigo-500/40 text-left flex items-center justify-between mb-3 shadow-md hover:bg-indigo-600/30 transition cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                    <ExternalLink className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">
                      {sandboxLinkTitle || "대표 링크 제목"}
                    </div>
                    <div className="text-[10px] text-indigo-300/80">mylink.com/{sandboxHandle || "user"}</div>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-indigo-400" />
              </div>

              <div className="text-[10px] text-slate-500">
                실제 로그인 시 QR 코드 및 상세 통계 자동 활성화
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ⚡ 4. FEATURES GRID (핵심 기능 쇼케이스) */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-900">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-400 bg-indigo-950/60 border border-indigo-800/60 px-3 py-1 rounded-full mb-3">
            <Sliders className="w-3.5 h-3.5" />
            <span>FEATURES & ADVANTAGES</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white">
            왜 모두가 MyLink를 선택할까요?
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-2">
            단순한 링크 모음 사이트를 넘어, 크리에이터의 브랜딩과 소통을 극대화하는 모든 도구를 제공합니다.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* 기능 1 */}
          <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 hover:border-indigo-500/50 transition-all group backdrop-blur-sm">
            <div className="w-12 h-12 rounded-2xl bg-indigo-950/80 border border-indigo-700/60 flex items-center justify-center text-indigo-400 mb-4 group-hover:scale-110 transition">
              <Database className="w-6 h-6" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-white mb-2 flex items-center gap-2">
              <span>격리된 개인 Firestore 클라우드</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed mb-3">
              로그인과 동시에 Firestore의 <code className="text-indigo-300 font-mono text-xs">users/&#123;uid&#125;/links</code> 경로에 전용 데이터베이스가 자동 생성되어 데이터가 안전하게 동기화됩니다.
            </p>
            <div className="text-[11px] font-semibold text-emerald-400 flex items-center gap-1">
              <Check className="w-3.5 h-3.5" />
              <span>실시간 리액티브 리스너 지원</span>
            </div>
          </div>

          {/* 기능 2 */}
          <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 hover:border-purple-500/50 transition-all group backdrop-blur-sm">
            <div className="w-12 h-12 rounded-2xl bg-purple-950/80 border border-purple-700/60 flex items-center justify-center text-purple-400 mb-4 group-hover:scale-110 transition">
              <BarChart3 className="w-6 h-6" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-white mb-2 flex items-center gap-2">
              <span>실시간 클릭 수 & 통계 분석</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed mb-3">
              어떤 링크가 가장 팬들의 호응을 얻었는지 클릭 수와 CTR(클릭률)을 실시간으로 추적하여 비즈니스 의사결정을 돕습니다.
            </p>
            <div className="text-[11px] font-semibold text-indigo-400 flex items-center gap-1">
              <Check className="w-3.5 h-3.5" />
              <span>원클릭 정렬 및 인기 링크 순위</span>
            </div>
          </div>

          {/* 기능 3 */}
          <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 hover:border-pink-500/50 transition-all group backdrop-blur-sm">
            <div className="w-12 h-12 rounded-2xl bg-pink-950/80 border border-pink-700/60 flex items-center justify-center text-pink-400 mb-4 group-hover:scale-110 transition">
              <QrCode className="w-6 h-6" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-white mb-2 flex items-center gap-2">
              <span>오프라인용 QR 코드 즉시 생성</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed mb-3">
              명함, 전단지, 카페 카운터, 굿즈 패키지에 부착할 수 있는 고해상도 QR 코드가 프로필 URL 기반으로 즉시 생성됩니다.
            </p>
            <div className="text-[11px] font-semibold text-pink-400 flex items-center gap-1">
              <Check className="w-3.5 h-3.5" />
              <span>PNG 다운로드 & 인쇄 최적화</span>
            </div>
          </div>

          {/* 기능 4 */}
          <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 hover:border-amber-500/50 transition-all group backdrop-blur-sm">
            <div className="w-12 h-12 rounded-2xl bg-amber-950/80 border border-amber-700/60 flex items-center justify-center text-amber-400 mb-4 group-hover:scale-110 transition">
              <Video className="w-6 h-6" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-white mb-2 flex items-center gap-2">
              <span>앱 이탈 없는 비디오 임베드</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed mb-3">
              유튜브 링크를 등록하면 마이링크 페이지 안에서 사용자가 다른 앱으로 이동하지 않고 즉시 고화질 영상을 시청할 수 있습니다.
            </p>
            <div className="text-[11px] font-semibold text-amber-400 flex items-center gap-1">
              <Check className="w-3.5 h-3.5" />
              <span>시청 지속시간 증가 및 전환율 상승</span>
            </div>
          </div>

          {/* 기능 5 */}
          <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 hover:border-emerald-500/50 transition-all group backdrop-blur-sm">
            <div className="w-12 h-12 rounded-2xl bg-emerald-950/80 border border-emerald-700/60 flex items-center justify-center text-emerald-400 mb-4 group-hover:scale-110 transition">
              <Palette className="w-6 h-6" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-white mb-2 flex items-center gap-2">
              <span>감각적인 프리셋 테마 & 스타일링</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed mb-3">
              다크모드, 네온 펑크, 파스텔 톤 등 10종 이상의 프리셋 테마와 버튼 형태, 폰트 옵션을 클릭 한 번으로 자유롭게 변경합니다.
            </p>
            <div className="text-[11px] font-semibold text-emerald-400 flex items-center gap-1">
              <Check className="w-3.5 h-3.5" />
              <span>실시간 스마트폰 라이브 프리뷰</span>
            </div>
          </div>

          {/* 기능 6 */}
          <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 hover:border-sky-500/50 transition-all group backdrop-blur-sm">
            <div className="w-12 h-12 rounded-2xl bg-sky-950/80 border border-sky-700/60 flex items-center justify-center text-sky-400 mb-4 group-hover:scale-110 transition">
              <Share2 className="w-6 h-6" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-white mb-2 flex items-center gap-2">
              <span>원클릭 웹 공유 & 고유 주소</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed mb-3">
              <code className="text-indigo-300 font-mono text-xs">mylink.com/@username</code> 고유 주소로 언제 어디서나 카카오톡, 트위터, 인스타그램에 손쉽게 공유하세요.
            </p>
            <div className="text-[11px] font-semibold text-sky-400 flex items-center gap-1">
              <Check className="w-3.5 h-3.5" />
              <span>모바일 웹 셰어(Web Share API) 지원</span>
            </div>
          </div>
        </div>
      </section>

      {/* 🚀 5. HOW IT WORKS (3단계 시작 가이드) */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-900">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-400 bg-purple-950/60 border border-purple-800/60 px-3 py-1 rounded-full mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>SIMPLE STEPS</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white">
            시작하는 방법은 아주 간단합니다
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-2">
            복잡한 설정이나 가입 절차 없이 단 세 걸음이면 완성됩니다.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
          {/* Step 1 */}
          <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 relative">
            <div className="w-10 h-10 rounded-full bg-indigo-600 font-black text-white flex items-center justify-center text-sm mb-4 shadow-lg shadow-indigo-600/40">
              1
            </div>
            <h3 className="text-base font-bold text-white mb-2">Google 계정으로 1초 로그인</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              별도의 비밀번호 기억 없이 안전한 구글 OAuth 2.0으로 원클릭 로그인합니다. Firestore 개인 저장소가 즉시 개설됩니다.
            </p>
          </div>

          {/* Step 2 */}
          <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 relative">
            <div className="w-10 h-10 rounded-full bg-purple-600 font-black text-white flex items-center justify-center text-sm mb-4 shadow-lg shadow-purple-600/40">
              2
            </div>
            <h3 className="text-base font-bold text-white mb-2">링크 & 콘텐츠 자유롭게 담기</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              내 유튜브, 쇼핑몰, 소셜 채널 링크를 추가하고 드래그 앤 드롭으로 순서를 정리하세요. 10여 가지 테마로 감성을 더합니다.
            </p>
          </div>

          {/* Step 3 */}
          <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 relative">
            <div className="w-10 h-10 rounded-full bg-pink-600 font-black text-white flex items-center justify-center text-sm mb-4 shadow-lg shadow-pink-600/40">
              3
            </div>
            <h3 className="text-base font-bold text-white mb-2">SNS 바이오에 공유 & 분석 확인</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              나만의 고유 링크를 인스타그램 프로필이나 명함에 넣고, 방문자 수와 실시간 클릭 추이를 대시보드에서 확인하세요.
            </p>
          </div>
        </div>
      </section>

      {/* 💬 6. FAQ (자주 묻는 질문 아코디언) */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto border-t border-slate-900">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-400 bg-sky-950/60 border border-sky-800/60 px-3 py-1 rounded-full mb-3">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>FAQ</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white">
            자주 묻는 질문
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-2">
            MyLink 이용에 대해 궁금한 점을 빠르게 확인해보세요.
          </p>
        </div>

        <div className="space-y-3">
          {[
            {
              q: "정말 무료로 이용할 수 있나요?",
              a: "네! MyLink의 핵심 기능인 구글 로그인 기반 링크 생성, Firestore 클라우드 동기화, 실시간 클릭 수 집계, 테마 커스터마이징, QR 코드 생성 등 모든 기능을 무료로 이용하실 수 있습니다.",
            },
            {
              q: "인스타그램이나 유튜브 프로필 바이오에 넣을 수 있나요?",
              a: "물론입니다! 사용자의 고유 표시 이름에 기반한 주소(예: mylink.com/@username)를 제공하므로, 인스타그램, 틱톡, 유튜브, X, 네이버 블로그 소개란에 바로 등록하실 수 있습니다.",
            },
            {
              q: "등록한 링크와 프로필 데이터는 어디에 저장되나요?",
              a: "Google Firebase Cloud Firestore의 사용자 전용 격리 컬렉션인 users/{user.uid}/links 경로에 안전하게 암호화 보관되며, 언제 어디서든 실시간으로 동기화됩니다.",
            },
            {
              q: "스마트폰이나 태블릿에서도 잘 보이나요?",
              a: "MyLink는 모바일 퍼스트(Mobile-First) 반응형 웹으로 설계되어 320px 소형 모바일 화면부터 데스크톱 대화면까지 부드럽고 완벽하게 작동합니다.",
            },
          ].map((faq, index) => {
            const isOpen = openFaq === index;
            return (
              <div
                key={index}
                className="rounded-2xl bg-slate-900/60 border border-slate-800 overflow-hidden transition"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                  className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-white hover:text-indigo-300 transition cursor-pointer"
                >
                  <span>{faq.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-5 h-5 text-indigo-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-slate-500 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-4 sm:px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-slate-800/60 bg-slate-950/40">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 🚀 7. BOTTOM CTA BANNER */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="relative rounded-3xl bg-gradient-to-r from-indigo-900/80 via-purple-900/80 to-pink-900/80 border border-indigo-500/40 p-8 sm:p-14 text-center overflow-hidden shadow-2xl">
          <div className="absolute inset-0 bg-radial from-indigo-500/10 to-transparent pointer-events-none" />

          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight mb-4 leading-tight">
              지금 바로 당신만의 특별한 <br className="hidden sm:inline" />
              마이링크를 시작하세요
            </h2>
            <p className="text-slate-300 text-xs sm:text-base leading-relaxed mb-8">
              수천 명의 크리에이터가 선택한 차세대 멀티링크 솔루션. <br className="hidden sm:inline" />
              별도 가입 절차 없이 Google 계정 하나로 3초 만에 시작할 수 있습니다.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              {isLoggedIn ? (
                <button
                  onClick={onGoToDashboard}
                  className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-sm sm:text-base shadow-xl hover:scale-[1.02] active:scale-[0.98] transition cursor-pointer flex items-center justify-center gap-2"
                >
                  <Sliders className="w-5 h-5 text-indigo-600" />
                  <span>내 대시보드로 이동</span>
                </button>
              ) : (
                <button
                  onClick={handleLogin}
                  disabled={loading || isLoggingIn}
                  className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-sm sm:text-base shadow-xl hover:scale-[1.02] active:scale-[0.98] transition cursor-pointer flex items-center justify-center gap-2"
                >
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
                  <span>Google 계정으로 무료 시작하기</span>
                </button>
              )}

              {onPreviewSample && (
                <button
                  onClick={onPreviewSample}
                  className="w-full sm:w-auto px-6 py-4 rounded-2xl bg-slate-900/80 hover:bg-slate-900 text-slate-200 border border-slate-700/80 font-bold text-sm transition cursor-pointer"
                >
                  샘플 프로필 둘러보기
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 📜 8. FOOTER */}
      <footer className="border-t border-slate-900 py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-xs text-slate-500">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white font-black text-xs">
              M
            </div>
            <span className="font-bold text-slate-300">MyLink</span>
            <span>&middot;</span>
            <span>차세대 클라우드 멀티링크 서비스</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="font-mono text-[11px] text-slate-600">
              Firebase Cloud Firestore &middot; OAuth 2.0
            </span>
            <span>&copy; {new Date().getFullYear()} MyLink. All rights reserved.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
