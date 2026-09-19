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
} from "lucide-react";

const GithubIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

const LinkedinIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

export default function Home() {
  const [likes, setLikes] = useState(128);
  const [hasLiked, setHasLiked] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<"links" | "projects" | "contact">("links");
  const [activeTheme, setActiveTheme] = useState<"blue" | "purple" | "emerald">("blue");

  // Contact form state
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

  // Dynamic Theme Gradients
  const themeGradients = {
    blue: {
      bg: "from-blue-600/20 via-indigo-600/10 to-transparent",
      avatar: "from-blue-500 via-indigo-500 to-cyan-400",
      accent: "text-blue-500 dark:text-blue-400",
      badge: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
      button: "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/25",
    },
    purple: {
      bg: "from-purple-600/20 via-pink-600/10 to-transparent",
      avatar: "from-purple-500 via-pink-500 to-rose-400",
      accent: "text-purple-500 dark:text-purple-400",
      badge: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
      button: "bg-purple-600 hover:bg-purple-700 text-white shadow-purple-500/25",
    },
    emerald: {
      bg: "from-emerald-600/20 via-teal-600/10 to-transparent",
      avatar: "from-emerald-500 via-teal-500 to-cyan-400",
      accent: "text-emerald-500 dark:text-emerald-400",
      badge: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
      button: "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-500/25",
    },
  };

  const theme = themeGradients[activeTheme];

  const links = [
    {
      title: "공식 포트폴리오 웹사이트",
      desc: "프로젝트 상세 및 작업물 둘러보기",
      icon: <Globe className="w-5 h-5 text-blue-500" />,
      url: "#",
      tag: "Featured",
    },
    {
      title: "GitHub 프로필",
      desc: "소스 코드 및 개인 토이 프로젝트",
      icon: <GithubIcon className="w-5 h-5 text-zinc-100" />,
      url: "https://github.com",
      tag: "@yurim-dev",
    },
    {
      title: "개발 블로그 (Velog)",
      desc: "기술 회고 및 웹 프론트엔드 학습 기록",
      icon: <BookOpen className="w-5 h-5 text-emerald-500" />,
      url: "https://velog.io",
      tag: "Weekly Posts",
    },
    {
      title: "LinkedIn 프로필",
      desc: "경력 사항 및 커리어 네트워크",
      icon: <LinkedinIcon className="w-5 h-5 text-blue-400" />,
      url: "https://linkedin.com",
    },
  ];

  const projects = [
    {
      name: "MyLink Profile Service",
      desc: "Next.js 16과 Tailwind CSS로 구현한 초고속 링크인바이오 서비스",
      tech: ["Next.js", "React", "Tailwind CSS", "TypeScript"],
      stars: "142",
    },
    {
      name: "AI Code Assistant Hub",
      desc: "개발 생산성을 향상시키는 AI 프롬프트 파이프라인 관리 도구",
      tech: ["React", "Node.js", "OpenAI API", "Tailwind"],
      stars: "89",
    },
    {
      name: "Vibe UI Kit",
      desc: "감각적인 인터랙션과 다크모드를 지원하는 컴포넌트 라이브러리",
      tech: ["TypeScript", "Radix UI", "CSS Modules"],
      stars: "215",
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
    <main className="relative min-h-screen w-full bg-zinc-950 text-zinc-100 flex flex-col items-center justify-start py-8 px-4 sm:px-6 overflow-hidden">
      {/* Background Ambient Glowing Orbs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className={`absolute -top-40 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-gradient-to-b ${theme.bg} rounded-full blur-3xl opacity-70 transition-all duration-700`}
        />
        <div className="absolute top-1/3 -right-20 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-10 -left-20 w-80 h-80 bg-pink-500/10 rounded-full blur-3xl" />
      </div>

      {/* Floating Toast Notification */}
      {copied && (
        <div className="fixed top-6 z-50 flex items-center gap-2 px-4 py-2.5 rounded-full bg-emerald-500/90 text-white font-medium text-sm shadow-lg shadow-emerald-500/20 backdrop-blur-md transition-all animate-bounce">
          <Check className="w-4 h-4" />
          <span>프로필 링크가 복사되었습니다!</span>
        </div>
      )}

      {/* Main Container Card */}
      <div className="relative w-full max-w-md z-10">
        {/* Top Header Card */}
        <div className="relative rounded-3xl border border-zinc-800/80 bg-zinc-900/60 backdrop-blur-xl p-6 sm:p-8 shadow-2xl shadow-black/50 overflow-hidden">
          {/* Theme Selector Accent Switches */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-800/60 border border-zinc-700/50 text-xs font-medium text-zinc-300">
              <Sparkles className="w-3.5 h-3.5 text-yellow-400 animate-pulse" />
              <span>Vibe Profile</span>
            </div>

            {/* Color Accent Picker */}
            <div className="flex items-center gap-2 bg-zinc-800/40 p-1.5 rounded-full border border-zinc-700/40">
              <button
                onClick={() => setActiveTheme("blue")}
                className={`w-3.5 h-3.5 rounded-full bg-blue-500 transition-all ${
                  activeTheme === "blue" ? "scale-125 ring-2 ring-blue-400" : "opacity-50 hover:opacity-100"
                }`}
                title="Blue Theme"
              />
              <button
                onClick={() => setActiveTheme("purple")}
                className={`w-3.5 h-3.5 rounded-full bg-purple-500 transition-all ${
                  activeTheme === "purple" ? "scale-125 ring-2 ring-purple-400" : "opacity-50 hover:opacity-100"
                }`}
                title="Purple Theme"
              />
              <button
                onClick={() => setActiveTheme("emerald")}
                className={`w-3.5 h-3.5 rounded-full bg-emerald-500 transition-all ${
                  activeTheme === "emerald" ? "scale-125 ring-2 ring-emerald-400" : "opacity-50 hover:opacity-100"
                }`}
                title="Emerald Theme"
              />
            </div>
          </div>

          {/* Profile Avatar & Info */}
          <div className="flex flex-col items-center text-center">
            {/* Avatar Ring */}
            <div className="relative group">
              <div className={`absolute -inset-1 rounded-full bg-gradient-to-tr ${theme.avatar} opacity-75 blur transition duration-300 group-hover:opacity-100`} />
              <div className="relative w-28 h-28 rounded-full bg-zinc-900 border-2 border-zinc-800 flex items-center justify-center overflow-hidden text-4xl font-extrabold shadow-inner text-white">
                <span className={`bg-gradient-to-tr ${theme.avatar} bg-clip-text text-transparent`}>
                  김
                </span>
              </div>
              {/* Online / Available Badge */}
              <div className="absolute bottom-1 right-1 flex items-center justify-center w-6 h-6 rounded-full bg-zinc-900 border-2 border-zinc-800" title="Open to Work">
                <span className="w-3 h-3 rounded-full bg-emerald-500 animate-ping absolute" />
                <span className="w-3 h-3 rounded-full bg-emerald-500 relative" />
              </div>
            </div>

            {/* User Name & Title */}
            <h1 className="mt-5 text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-center justify-center gap-2">
              김유림
              <Award className={`w-5 h-5 ${theme.accent}`} />
            </h1>
            <p className={`mt-1 text-sm font-semibold tracking-wide ${theme.accent}`}>
              Frontend & Vibe Developer
            </p>

            {/* Status Pill */}
            <div className={`mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${theme.badge}`}>
              <Zap className="w-3 h-3" />
              <span>새로운 아이디어를 코드로 실현합니다</span>
            </div>

            {/* Bio Description */}
            <p className="mt-4 text-xs sm:text-sm leading-relaxed text-zinc-400 max-w-xs">
              AI와 최신 웹 기술을 적극 활용하여 직관적이고 완성도 높은 웹 서비스를 개발합니다. UX와 코드 퀄리티에 빠져있는 개발자입니다.
            </p>

            {/* Quick Action Buttons (Like & Share) */}
            <div className="mt-6 flex items-center gap-3 w-full justify-center">
              <button
                onClick={handleLike}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border transition-all text-xs sm:text-sm font-medium ${
                  hasLiked
                    ? "bg-rose-500/20 border-rose-500/40 text-rose-400"
                    : "bg-zinc-800/60 border-zinc-700/60 text-zinc-300 hover:bg-zinc-800 hover:text-white"
                }`}
              >
                <Heart className={`w-4 h-4 ${hasLiked ? "fill-rose-500 text-rose-500" : ""}`} />
                <span>{likes}</span>
              </button>

              <button
                onClick={handleCopyLink}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-zinc-800/60 border border-zinc-700/60 text-zinc-300 hover:bg-zinc-800 hover:text-white transition-all text-xs sm:text-sm font-medium"
              >
                <Share2 className="w-4 h-4" />
                <span>공유하기</span>
              </button>
            </div>
          </div>

          {/* Key Stats Bar */}
          <div className="mt-6 grid grid-cols-3 gap-2 py-3 px-4 rounded-2xl bg-zinc-800/40 border border-zinc-700/40 text-center">
            <div>
              <div className="text-lg font-bold text-white">24+</div>
              <div className="text-[10px] text-zinc-400 font-medium">Projects</div>
            </div>
            <div className="border-x border-zinc-700/40">
              <div className="text-lg font-bold text-white">3+ Yrs</div>
              <div className="text-[10px] text-zinc-400 font-medium">Experience</div>
            </div>
            <div>
              <div className="text-lg font-bold text-white">100%</div>
              <div className="text-[10px] text-zinc-400 font-medium">Vibe</div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="mt-6 flex border-b border-zinc-800">
            <button
              onClick={() => setActiveTab("links")}
              className={`flex-1 pb-3 text-xs sm:text-sm font-medium transition-all relative ${
                activeTab === "links" ? "text-white" : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              주요 링크
              {activeTab === "links" && (
                <div className={`absolute bottom-0 left-0 right-0 h-0.5 rounded-full ${theme.button.split(" ")[0]}`} />
              )}
            </button>
            <button
              onClick={() => setActiveTab("projects")}
              className={`flex-1 pb-3 text-xs sm:text-sm font-medium transition-all relative ${
                activeTab === "projects" ? "text-white" : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              대표 프로젝트
              {activeTab === "projects" && (
                <div className={`absolute bottom-0 left-0 right-0 h-0.5 rounded-full ${theme.button.split(" ")[0]}`} />
              )}
            </button>
            <button
              onClick={() => setActiveTab("contact")}
              className={`flex-1 pb-3 text-xs sm:text-sm font-medium transition-all relative ${
                activeTab === "contact" ? "text-white" : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              문의하기
              {activeTab === "contact" && (
                <div className={`absolute bottom-0 left-0 right-0 h-0.5 rounded-full ${theme.button.split(" ")[0]}`} />
              )}
            </button>
          </div>

          {/* Tab Content 1: Links */}
          {activeTab === "links" && (
            <div className="mt-5 space-y-3">
              {links.map((item, idx) => (
                <a
                  key={idx}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center justify-between p-3.5 rounded-2xl bg-zinc-800/40 hover:bg-zinc-800/80 border border-zinc-800 hover:border-zinc-700 transition-all duration-200"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 group-hover:scale-105 transition-transform">
                      {item.icon}
                    </div>
                    <div className="text-left">
                      <div className="flex items-center gap-2">
                        <span className="text-xs sm:text-sm font-semibold text-zinc-100 group-hover:text-white">
                          {item.title}
                        </span>
                        {item.tag && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-700/60 text-zinc-300 font-medium">
                            {item.tag}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] sm:text-xs text-zinc-400 mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-zinc-500 group-hover:text-zinc-300 transition-colors" />
                </a>
              ))}

              {/* Tech Stack Badges */}
              <div className="pt-4 border-t border-zinc-800/80">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-400 mb-3">
                  <Code2 className="w-4 h-4" />
                  <span>주요 사용 기술</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {techStack.map((tech, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded-lg bg-zinc-800/80 border border-zinc-700/50 text-[11px] font-medium text-zinc-300 hover:text-white transition-colors"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tab Content 2: Projects */}
          {activeTab === "projects" && (
            <div className="mt-5 space-y-3">
              {projects.map((proj, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-zinc-800/40 border border-zinc-800 hover:border-zinc-700 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                      <Layers className={`w-4 h-4 ${theme.accent}`} />
                      {proj.name}
                    </h3>
                    <div className="flex items-center gap-1 text-xs text-yellow-400 font-medium">
                      ★ {proj.stars}
                    </div>
                  </div>
                  <p className="text-[11px] sm:text-xs text-zinc-400 mt-1.5 leading-relaxed">
                    {proj.desc}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {proj.tech.map((t, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded-md bg-zinc-900 text-[10px] text-zinc-400 border border-zinc-800"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Tab Content 3: Contact Form */}
          {activeTab === "contact" && (
            <div className="mt-5">
              {messageSent ? (
                <div className="p-6 text-center rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                  <Check className="w-8 h-8 mx-auto mb-2 text-emerald-400" />
                  <p className="text-sm font-semibold">메시지가 성공적으로 전달되었습니다!</p>
                  <p className="text-xs text-emerald-500/80 mt-1">확인 후 빠르게 연락드리겠습니다.</p>
                </div>
              ) : (
                <form onSubmit={handleSendMessage} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1">성함 / 이메일</label>
                    <input
                      type="text"
                      placeholder="홍길동 (your@email.com)"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-800/80 border border-zinc-700/80 text-xs sm:text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1">문의 내용</label>
                    <textarea
                      rows={3}
                      placeholder="프로젝트 의뢰나 대화 나누고 싶은 주제를 적어주세요."
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-800/80 border border-zinc-700/80 text-xs sm:text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-500 resize-none"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    className={`w-full py-2.5 rounded-xl font-medium text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-lg ${theme.button}`}
                  >
                    <Send className="w-4 h-4" />
                    <span>메시지 보내기</span>
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Footer */}
          <div className="mt-8 pt-4 border-t border-zinc-800/60 text-center">
            <p className="text-[11px] text-zinc-500">
              © 2026 <span className="text-zinc-400 font-medium">김유림</span> · Crafted with Next.js & Tailwind
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
