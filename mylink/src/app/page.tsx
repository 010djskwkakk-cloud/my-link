"use client";

import React, { useState } from "react";
import {
  Mail,
  Globe,
  BookOpen,
  Sparkles,
  Heart,
  Share2,
  Check,
  ExternalLink,
  Code2,
  Award,
  Send,
  Layers,
  Zap,
  Star,
  Terminal,
  ArrowUpRight,
  Smile,
} from "lucide-react";

const GithubIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

const LinkedinIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

export default function Home() {
  const [likes, setLikes] = useState(342);
  const [hasLiked, setHasLiked] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<"links" | "projects" | "contact">("links");
  const [themeMode, setThemeMode] = useState<"yellow" | "pink" | "cyan">("yellow");

  // Form states
  const [contactName, setContactName] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [messageSent, setMessageSent] = useState(false);

  const handleLike = () => {
    if (!hasLiked) {
      setLikes((prev) => prev + 1);
      setHasLiked(true);
    } else {
      setLikes((prev) => prev - 1);
      setHasLiked(false);
    }
  };

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactMessage.trim()) return;
    setMessageSent(true);
    setTimeout(() => {
      setMessageSent(false);
      setContactName("");
      setContactMessage("");
    }, 3000);
  };

  // Neobrutalism theme config
  const themes = {
    yellow: {
      accentBg: "bg-[#FFE600]",
      accentText: "text-black",
      cardBorder: "border-black",
      badgeBg: "bg-[#FF66C4]",
      tabActive: "bg-[#FFE600]",
      buttonBg: "bg-[#FFE600] hover:bg-[#ebd300]",
    },
    pink: {
      accentBg: "bg-[#FF66C4]",
      accentText: "text-black",
      cardBorder: "border-black",
      badgeBg: "bg-[#00F0FF]",
      tabActive: "bg-[#FF66C4]",
      buttonBg: "bg-[#FF66C4] hover:bg-[#f04eb4]",
    },
    cyan: {
      accentBg: "bg-[#00F0FF]",
      accentText: "text-black",
      cardBorder: "border-black",
      badgeBg: "bg-[#FFE600]",
      tabActive: "bg-[#00F0FF]",
      buttonBg: "bg-[#00F0FF] hover:bg-[#00d5e3]",
    },
  };

  const currentTheme = themes[themeMode];

  const links = [
    {
      title: "공식 포트폴리오 웹사이트",
      desc: "인터랙티브 웹 프로젝트 및 상세 작업물",
      icon: <Globe className="w-6 h-6 text-black" />,
      url: "#",
      tag: "MUST SEE ★",
      tagBg: "bg-[#FF66C4]",
    },
    {
      title: "GitHub 프로필",
      desc: "오픈소스 기여 및 최신 리포지토리",
      icon: <GithubIcon className="w-6 h-6 text-black" />,
      url: "https://github.com",
      tag: "@yurim-dev",
      tagBg: "bg-[#00F0FF]",
    },
    {
      title: "기술 블로그 (Velog)",
      desc: "프론트엔드 성능 최적화 & 회고 기록",
      icon: <BookOpen className="w-6 h-6 text-black" />,
      url: "https://velog.io",
      tag: "WEEKLY",
      tagBg: "bg-[#A3E635]",
    },
    {
      title: "LinkedIn 프로필",
      desc: "경력 네트워킹 및 비즈니스 연락",
      icon: <LinkedinIcon className="w-6 h-6 text-black" />,
      url: "https://linkedin.com",
      tag: "CONNECT",
      tagBg: "bg-[#FFE600]",
    },
  ];

  const projects = [
    {
      name: "MYLINK.EXE",
      desc: "Next.js 16 + Neobrutalism 스타일의 초고속 퍼스널 브랜딩 프로필",
      tech: ["Next.js 16", "Tailwind CSS", "TypeScript"],
      stars: "284",
      bg: "bg-[#FFE600]",
    },
    {
      name: "VIBE CODE ASSISTANT",
      desc: "개발자의 반복 업무를 자동화하는 AI 파이프라인 대시보드",
      tech: ["React 19", "Node.js", "OpenAI API"],
      stars: "192",
      bg: "bg-[#00F0FF]",
    },
    {
      name: "NEO UI KIT",
      desc: "강렬한 대비와 입체적인 그림자를 제공하는 리액트 컴포넌트 팩",
      tech: ["React", "CSS Modules", "Storybook"],
      stars: "450",
      bg: "bg-[#FF66C4]",
    },
  ];

  const techStack = [
    "React 19",
    "Next.js 16",
    "TypeScript",
    "Tailwind CSS",
    "AI / LLM Prompting",
    "Git & GitHub",
  ];

  return (
    <main className="min-h-screen w-full bg-[#FAF8F5] bg-[radial-gradient(#000000_1.5px,transparent_1.5px)] [background-size:24px_24px] text-black flex flex-col items-center justify-start py-8 sm:py-12 px-4 selection:bg-[#FFE600] selection:text-black">
      {/* Floating Toast Notification */}
      {copied && (
        <div className="fixed top-6 z-50 flex items-center gap-2.5 px-6 py-3 bg-[#A3E635] text-black border-4 border-black neo-shadow-lg font-black text-sm animate-bounce">
          <Check className="w-5 h-5 stroke-[3]" />
          <span>프로필 링크가 복사되었습니다! 🚀</span>
        </div>
      )}

      {/* Decorative Neobrutalist Floating Stickers */}
      <div className="hidden lg:block absolute top-12 left-12 bg-[#FF66C4] border-4 border-black neo-shadow p-3 font-black text-xs uppercase -rotate-6 z-0">
        ⚡ HIGH CONTRAST VIBE
      </div>
      <div className="hidden lg:block absolute top-24 right-16 bg-[#00F0FF] border-4 border-black neo-shadow p-3 font-black text-xs uppercase rotate-6 z-0">
        💻 FRONTEND DEVELOPER
      </div>
      <div className="hidden lg:block absolute bottom-20 left-16 bg-[#FFE600] border-4 border-black neo-shadow p-3 font-black text-xs uppercase rotate-12 z-0">
        🎨 NEOBRUTALISM UI
      </div>

      {/* Main Window Container */}
      <div className="relative w-full max-w-lg z-10 space-y-4">
        {/* Retro OS Header Bar */}
        <div className="bg-[#FFE600] border-4 border-black neo-shadow p-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-3.5 h-3.5 rounded-full bg-red-500 border-2 border-black" />
            <div className="w-3.5 h-3.5 rounded-full bg-yellow-400 border-2 border-black" />
            <div className="w-3.5 h-3.5 rounded-full bg-green-500 border-2 border-black" />
            <span className="ml-2 font-black text-xs tracking-wider uppercase flex items-center gap-1.5">
              <Terminal className="w-4 h-4 stroke-[2.5]" />
              MYLINK.EXE // PORTFOLIO
            </span>
          </div>
          <span className="bg-[#A3E635] text-black border-2 border-black font-black text-[10px] px-2 py-0.5 uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            ONLINE 🔥
          </span>
        </div>

        {/* Main Card Content */}
        <div className="bg-white border-4 border-black neo-shadow-xl p-6 sm:p-8 space-y-6">
          {/* Top Controls: Theme Switcher */}
          <div className="flex items-center justify-between border-b-4 border-black pb-4">
            <div className="flex items-center gap-1.5 bg-black text-white px-3 py-1 font-black text-xs uppercase">
              <Sparkles className="w-4 h-4 text-[#FFE600]" />
              STYLE: NEOBRUTALISM
            </div>

            {/* Theme Accent Pickers */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setThemeMode("yellow")}
                className={`w-6 h-6 rounded-none bg-[#FFE600] border-2 border-black font-black text-[10px] neo-press ${
                  themeMode === "yellow" ? "ring-2 ring-black scale-110 neo-shadow-sm" : "opacity-60"
                }`}
                title="Neon Yellow"
              >
                Y
              </button>
              <button
                onClick={() => setThemeMode("pink")}
                className={`w-6 h-6 rounded-none bg-[#FF66C4] border-2 border-black font-black text-[10px] neo-press ${
                  themeMode === "pink" ? "ring-2 ring-black scale-110 neo-shadow-sm" : "opacity-60"
                }`}
                title="Cyber Pink"
              >
                P
              </button>
              <button
                onClick={() => setThemeMode("cyan")}
                className={`w-6 h-6 rounded-none bg-[#00F0FF] border-2 border-black font-black text-[10px] neo-press ${
                  themeMode === "cyan" ? "ring-2 ring-black scale-110 neo-shadow-sm" : "opacity-60"
                }`}
                title="Electric Cyan"
              >
                C
              </button>
            </div>
          </div>

          {/* Profile Header (Avatar + Info) */}
          <div className="flex flex-col items-center text-center space-y-4">
            {/* Avatar Box with Sticker Tag */}
            <div className="relative">
              {/* Sticker Tag */}
              <div className="absolute -top-3 -right-6 bg-[#A3E635] text-black border-2 border-black font-black text-[10px] px-2 py-0.5 uppercase neo-shadow-sm rotate-6 z-20">
                AVAILABLE FOR WORK
              </div>

              {/* Main Avatar Square */}
              <div className={`w-28 h-28 ${currentTheme.accentBg} border-4 border-black neo-shadow-lg flex items-center justify-center font-black text-5xl text-black`}>
                김
              </div>
            </div>

            {/* User Name & Titles */}
            <div>
              <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight flex items-center justify-center gap-2">
                김유림
                <Smile className="w-7 h-7 stroke-[2.5] text-black fill-[#FFE600]" />
              </h1>
              <div className="mt-2 inline-block bg-[#00F0FF] text-black border-3 border-black font-extrabold px-3.5 py-1 text-xs sm:text-sm neo-shadow-sm -rotate-1 uppercase">
                Frontend & Vibe Developer 🚀
              </div>
            </div>

            {/* Bio Box */}
            <div className="w-full bg-[#FAF8F5] border-3 border-black p-4 neo-shadow-sm font-bold text-xs sm:text-sm text-black text-left leading-relaxed">
              💬 &quot;AI와 최신 웹 기술을 결합하여 직관적이고 완성도 높은 웹 인터페이스를 만듭니다. 거침없는 디자인과 빠른 실행력을 지향합니다.&quot;
            </div>

            {/* Action Buttons: Like & Share */}
            <div className="grid grid-cols-2 gap-3 w-full">
              <button
                onClick={handleLike}
                className={`flex items-center justify-center gap-2 py-3 px-4 border-3 border-black font-black text-xs sm:text-sm neo-shadow neo-press ${
                  hasLiked ? "bg-[#FF66C4] text-black" : "bg-white hover:bg-zinc-100 text-black"
                }`}
              >
                <Heart className={`w-4 h-4 stroke-[3] ${hasLiked ? "fill-black" : ""}`} />
                <span>LIKE ({likes})</span>
              </button>

              <button
                onClick={handleCopyLink}
                className="flex items-center justify-center gap-2 py-3 px-4 bg-[#00F0FF] hover:bg-[#00d5e3] border-3 border-black font-black text-xs sm:text-sm neo-shadow neo-press text-black"
              >
                <Share2 className="w-4 h-4 stroke-[3]" />
                <span>SHARE LINK</span>
              </button>
            </div>
          </div>

          {/* Stats Boxes (Neobrutalism Grid) */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="bg-[#FF66C4] border-3 border-black p-2.5 text-center neo-shadow-sm">
              <div className="text-xl font-black">24+</div>
              <div className="text-[10px] font-black uppercase tracking-wider">PROJECTS</div>
            </div>
            <div className="bg-[#FFE600] border-3 border-black p-2.5 text-center neo-shadow-sm">
              <div className="text-xl font-black">3+ YRS</div>
              <div className="text-[10px] font-black uppercase tracking-wider">EXP</div>
            </div>
            <div className="bg-[#00F0FF] border-3 border-black p-2.5 text-center neo-shadow-sm">
              <div className="text-xl font-black">100%</div>
              <div className="text-[10px] font-black uppercase tracking-wider">VIBE CODE</div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="grid grid-cols-3 gap-2 border-b-4 border-black pb-4">
            <button
              onClick={() => setActiveTab("links")}
              className={`py-2.5 border-3 border-black font-black text-xs uppercase neo-press ${
                activeTab === "links" ? `${currentTheme.tabActive} neo-shadow-sm` : "bg-white hover:bg-zinc-100"
              }`}
            >
              주요 링크
            </button>
            <button
              onClick={() => setActiveTab("projects")}
              className={`py-2.5 border-3 border-black font-black text-xs uppercase neo-press ${
                activeTab === "projects" ? `${currentTheme.tabActive} neo-shadow-sm` : "bg-white hover:bg-zinc-100"
              }`}
            >
              대표 프로젝트
            </button>
            <button
              onClick={() => setActiveTab("contact")}
              className={`py-2.5 border-3 border-black font-black text-xs uppercase neo-press ${
                activeTab === "contact" ? `${currentTheme.tabActive} neo-shadow-sm` : "bg-white hover:bg-zinc-100"
              }`}
            >
              문의하기
            </button>
          </div>

          {/* Tab 1: Links */}
          {activeTab === "links" && (
            <div className="space-y-3.5">
              {links.map((item, idx) => (
                <a
                  key={idx}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center justify-between p-4 bg-white hover:bg-[#FFE600] border-3 border-black neo-shadow hover:neo-shadow-lg transition-all neo-press"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="p-2.5 bg-[#FAF8F5] border-2 border-black neo-shadow-sm group-hover:bg-white">
                      {item.icon}
                    </div>
                    <div className="text-left">
                      <div className="flex items-center gap-2">
                        <span className="font-black text-xs sm:text-sm text-black uppercase">
                          {item.title}
                        </span>
                        {item.tag && (
                          <span className={`text-[9px] font-black px-1.5 py-0.5 border border-black ${item.tagBg} uppercase`}>
                            {item.tag}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] font-bold text-zinc-700 mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                  <ArrowUpRight className="w-5 h-5 stroke-[3] text-black group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </a>
              ))}

              {/* Tech Stack Pills */}
              <div className="pt-4 border-t-3 border-black">
                <div className="flex items-center gap-1.5 font-black text-xs uppercase mb-2.5">
                  <Code2 className="w-4 h-4 stroke-[3]" />
                  <span>TECH STACK BADGES</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {techStack.map((tech, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 bg-[#FAF8F5] border-2 border-black font-black text-[11px] uppercase neo-shadow-sm hover:bg-[#00F0FF] transition-colors"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Projects */}
          {activeTab === "projects" && (
            <div className="space-y-4">
              {projects.map((proj, idx) => (
                <div key={idx} className="border-3 border-black neo-shadow bg-white">
                  {/* Card Titlebar */}
                  <div className={`${proj.bg} border-b-3 border-black px-3.5 py-2 font-black text-xs flex justify-between items-center uppercase`}>
                    <div className="flex items-center gap-1.5">
                      <Layers className="w-4 h-4 stroke-[3]" />
                      <span>{proj.name}</span>
                    </div>
                    <div className="flex items-center gap-1 bg-black text-white px-2 py-0.5 text-[10px]">
                      <Star className="w-3 h-3 fill-yellow-400 stroke-none" />
                      <span>{proj.stars}</span>
                    </div>
                  </div>
                  {/* Card Body */}
                  <div className="p-4 space-y-3">
                    <p className="font-bold text-xs sm:text-sm text-black leading-relaxed">
                      {proj.desc}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {proj.tech.map((t, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 bg-[#FAF8F5] border border-black font-black text-[10px] uppercase"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Tab 3: Contact Form */}
          {activeTab === "contact" && (
            <div className="space-y-4">
              {messageSent ? (
                <div className="p-6 text-center bg-[#A3E635] border-3 border-black neo-shadow font-black text-black">
                  <Check className="w-10 h-10 mx-auto mb-2 stroke-[3]" />
                  <p className="text-base uppercase">MESSAGE SENT SUCCESSFULLY!</p>
                  <p className="text-xs font-bold mt-1">확인 후 24시간 이내로 연락드리겠습니다.</p>
                </div>
              ) : (
                <form onSubmit={handleSendMessage} className="space-y-3.5">
                  <div>
                    <label className="block font-black text-xs uppercase mb-1">YOUR NAME / EMAIL</label>
                    <input
                      type="text"
                      placeholder="홍길동 (your@email.com)"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border-3 border-black font-bold text-xs sm:text-sm text-black placeholder-zinc-500 focus:bg-white focus:outline-none focus:ring-0 neo-shadow-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-black text-xs uppercase mb-1">MESSAGE</label>
                    <textarea
                      rows={3}
                      placeholder="프로젝트 의뢰나 대화 나누고 싶은 이야기를 적어주세요."
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border-3 border-black font-bold text-xs sm:text-sm text-black placeholder-zinc-500 focus:bg-white focus:outline-none focus:ring-0 neo-shadow-sm resize-none"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    className={`w-full py-3.5 ${currentTheme.buttonBg} border-3 border-black font-black text-sm uppercase text-black neo-shadow neo-press flex items-center justify-center gap-2`}
                  >
                    <Send className="w-4 h-4 stroke-[3]" />
                    <span>SEND MESSAGE</span>
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Footer Banner */}
          <div className="bg-[#FF66C4] border-3 border-black p-2.5 text-center neo-shadow-sm font-black text-xs uppercase tracking-wider text-black">
            © 2026 KIM YURIM // CRAFTED WITH NEXT.JS & NEOBRUTALISM
          </div>
        </div>
      </div>
    </main>
  );
}
