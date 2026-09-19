"use client";

import React, { useState } from "react";
import {
  ChevronRight,
  Search,
  Check,
  Star,
  Gamepad2,
  Terminal,
  Layers,
  Sparkles,
  Heart,
  Share2,
  Lock,
  Mail,
  HelpCircle,
  Cpu,
} from "lucide-react";

export default function Home() {
  const [activePoll, setActivePoll] = useState<string>("next16");
  const [pollVoted, setPollVoted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [heroColor, setHeroColor] = useState<"lavender" | "teal" | "red">("lavender");

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const heroAccents = {
    lavender: {
      bg: "bg-[#acace7]",
      title: "KIM YURIM // VIBE CODE",
      tagline: "Gorgeous graphics, fast execution & high-vibe web applications.",
    },
    teal: {
      bg: "bg-[#206479]",
      title: "SYSTEMS & HARDWARE",
      tagline: "Powered by Next.js 16, React 19 & TypeScript infrastructure.",
    },
    red: {
      bg: "bg-[#a7282b]",
      title: "GAMES & PROJECTS",
      tagline: "High-octane interactive frontend experiences & AI tools.",
    },
  };

  const currentHero = heroAccents[heroColor];

  const newsItems = [
    {
      title: "Kim Yurim launches new Nintendo 2001 Console Hardware Profile UI!",
      date: "09.19.2026",
      category: "ANNOUNCEMENT",
    },
    {
      title: "Next.js 16 & Turbopack integration benchmarks released",
      date: "09.18.2026",
      category: "TECH SPECS",
    },
    {
      title: "MyLink Profile Service hits 500+ stars on GitHub",
      date: "09.15.2026",
      category: "COMMUNITY",
    },
  ];

  const projectTiles = [
    {
      name: "MYLINK CONSOLE",
      desc: "Brushed-periwinkle hardware interface rendered in Next.js 16",
      stars: "284",
      tag: "GAME BOY ADVANCE",
      icon: <Gamepad2 className="w-5 h-5 text-[#21242e]" />,
    },
    {
      name: "AI CODE HUB",
      desc: "Automated LLM prompt pipeline management tool",
      stars: "192",
      tag: "NINTENDO 64",
      icon: <Terminal className="w-5 h-5 text-[#21242e]" />,
    },
    {
      name: "VIBE UI KIT",
      desc: "Beveled metal plates & retro component library",
      stars: "450",
      tag: "GAME CUBE",
      icon: <Layers className="w-5 h-5 text-[#21242e]" />,
    },
    {
      name: "HARDWARE ENGINE",
      desc: "Pixel-perfect vintage web UI reproduction framework",
      stars: "310",
      tag: "SNES",
      icon: <Cpu className="w-5 h-5 text-[#21242e]" />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#5b6a97] text-[#21242e] font-sans flex justify-center py-3 sm:py-6 px-1.5 sm:px-4 overflow-x-hidden">
      {/* Toast Notification */}
      {copied && (
        <div className="fixed top-3 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2 bg-[#ecab37] text-[#21242e] border-2 border-[#21242e] font-bold text-[11px] sm:text-xs shadow-lg uppercase animate-bounce whitespace-nowrap">
          <Check className="w-4 h-4 stroke-[3]" />
          <span>LINK COPIED TO CLIPBOARD!</span>
        </div>
      )}

      {/* Main Console Chassis (Fixed-Width Application Canvas ~840px max) */}
      <div className="w-full max-w-[840px] relative overflow-hidden sm:overflow-visible">
        {/* Left Rail Rotated Tabs (Desktop only) */}
        <div className="hidden lg:flex flex-col gap-2 absolute -left-7 top-36 z-0">
          {["TOP TEN", "TOP RENTALS", "PLAYER'S CHOICE", "ESRB RATINGS"].map((tab, i) => (
            <div
              key={i}
              className="nintendo-carbon text-[#9fbee7] font-bold text-[9px] tracking-wider px-2 py-1 border border-[#3d4f97] -rotate-90 origin-right cursor-pointer hover:text-white"
            >
              {tab}
            </div>
          ))}
        </div>

        {/* Masthead Header */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 mb-2 px-1 sm:px-2">
          {/* Mario Mascot & Speech Bubble */}
          <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-start">
            {/* Mascot Icon Pill */}
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#e60012] border-2 border-[#ffffff] flex items-center justify-center text-white font-black text-lg sm:text-xl shadow-md shrink-0">
              M
            </div>
            {/* Speech Bubble */}
            <div className="relative bg-[#ffffff] border-2 border-[#21242e] rounded-xl px-2.5 py-1 sm:px-3 sm:py-1.5 shadow-sm max-w-[240px] sm:max-w-none">
              <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-0 h-0 border-y-4 border-y-transparent border-r-8 border-r-[#21242e]" />
              <p className="text-[10px] sm:text-[11px] font-bold text-[#21242e] leading-tight">
                &quot;Welcome to Nintendo.com! Check out Yurim&apos;s Profile!&quot;
              </p>
            </div>
          </div>

          {/* Search Module */}
          <div className="flex flex-wrap items-center gap-1 sm:gap-1.5 bg-[#7a8aba] p-1 sm:p-1.5 border-t-2 border-l-2 border-[#a6b7e5] border-r-2 border-b-2 border-[#3d4f97] w-full sm:w-auto justify-between sm:justify-start">
            <input
              type="text"
              placeholder="Search..."
              className="px-2 py-0.5 sm:py-1 bg-white border border-[#3d4f97] text-[11px] sm:text-xs font-bold flex-1 sm:flex-none w-24 sm:w-40 focus:outline-none"
            />
            <select className="px-1 py-0.5 sm:py-1 bg-white border border-[#3d4f97] text-[10px] sm:text-[11px] font-bold">
              <option>All</option>
              <option>Games</option>
              <option>Systems</option>
            </select>
            <button className="nintendo-btn-amber px-2 py-0.5 sm:py-1 text-[10px] sm:text-[11px] font-black tracking-wider flex items-center gap-1">
              <Search className="w-3 h-3 stroke-[3]" />
              GO
            </button>
          </div>
        </div>

        {/* Outer Beveled Metallic Chassis */}
        <div className="nintendo-plate p-1.5 sm:p-3 shadow-2xl relative z-10">
          {/* Carbon Command Layer (Primary Top Nav Bar) */}
          <div className="nintendo-carbon p-1.5 sm:p-2 flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 border-b-2 border-[#0d0f14]">
            {/* Nintendo Red Logo Racetrack Pill */}
            <div className="bg-white rounded-full px-2.5 py-0.5 sm:px-3 sm:py-1 border-2 border-[#e60012] flex items-center justify-center shrink-0">
              <span className="text-[#e60012] font-black text-xs sm:text-sm tracking-tighter uppercase italic">
                Nintendo
              </span>
            </div>

            {/* Primary Section Words */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-4 md:gap-6 text-[#e48600] font-black text-[11px] sm:text-xs md:text-sm tracking-wider uppercase">
              <button
                onClick={() => setHeroColor("red")}
                className={`hover:text-white transition-colors ${heroColor === "red" ? "text-white underline" : ""}`}
              >
                GAMES
              </button>
              <button
                onClick={() => setHeroColor("teal")}
                className={`hover:text-white transition-colors ${heroColor === "teal" ? "text-white underline" : ""}`}
              >
                SYSTEMS
              </button>
              <button
                onClick={() => setHeroColor("lavender")}
                className={`hover:text-white transition-colors ${heroColor === "lavender" ? "text-white underline" : ""}`}
              >
                NEWS
              </button>
              <span className="hover:text-white cursor-pointer">NSIDER</span>
              <span className="hover:text-white cursor-pointer">DOWNLOADS</span>
            </div>

            {/* Utility Chips */}
            <div className="hidden md:flex items-center gap-2">
              <span className="nintendo-btn-amber text-[10px] font-black px-2 py-0.5 uppercase cursor-pointer">
                GAME FINDER
              </span>
              <span className="nintendo-btn-amber text-[10px] font-black px-2 py-0.5 uppercase cursor-pointer">
                CODE BANK
              </span>
            </div>
          </div>

          {/* Secondary Subnav Strip */}
          <div className="bg-[#9fbee7] border-t border-[#8ba1d4] border-b-2 border-[#3d4f97] px-2 py-1 flex flex-wrap items-center justify-between gap-1 text-[10px] sm:text-[11px] font-bold text-[#21242e]">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5 tracking-tight">
              <span className="hover:underline cursor-pointer">PARENTS</span>
              <span className="text-[#3d4f97]">|</span>
              <span className="hover:underline cursor-pointer">SERVICE</span>
              <span className="text-[#3d4f97]">|</span>
              <span className="hover:underline cursor-pointer">CORPORATE</span>
              <span className="text-[#3d4f97]">|</span>
              <span className="hover:underline cursor-pointer">STORE</span>
              <span className="text-[#3d4f97]">|</span>
              <span className="hover:underline cursor-pointer">CONTACT</span>
            </div>

            {/* Hero Accent Switcher Buttons */}
            <div className="flex items-center gap-1 shrink-0">
              <span className="text-[9px] sm:text-[10px] font-black text-[#3d4f97] uppercase">TINT:</span>
              <button
                onClick={() => setHeroColor("lavender")}
                className={`w-3 h-3 sm:w-3.5 sm:h-3.5 bg-[#acace7] border border-[#21242e] ${heroColor === "lavender" ? "ring-2 ring-white" : ""}`}
                title="Lavender (Home)"
              />
              <button
                onClick={() => setHeroColor("teal")}
                className={`w-3 h-3 sm:w-3.5 sm:h-3.5 bg-[#206479] border border-[#21242e] ${heroColor === "teal" ? "ring-2 ring-white" : ""}`}
                title="Systems Teal"
              />
              <button
                onClick={() => setHeroColor("red")}
                className={`w-3 h-3 sm:w-3.5 sm:h-3.5 bg-[#a7282b] border border-[#21242e] ${heroColor === "red" ? "ring-2 ring-white" : ""}`}
                title="Games Red"
              />
            </div>
          </div>

          {/* Hero Field Box-Art Panel */}
          <div className={`mt-2 sm:mt-3 ${currentHero.bg} border-2 border-[#3d4f97] p-3 sm:p-6 relative overflow-hidden text-white shadow-inner`}>
            {/* Background Grid Pattern */}
            <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.15)_1px,transparent_1px)] [background-size:12px_12px] pointer-events-none" />

            <div className="relative z-10 max-w-xl">
              <div className="inline-block bg-[#f68d1f] text-white border border-[#ffffff] font-black text-[9px] sm:text-[10px] px-2 py-0.5 uppercase mb-1.5 tracking-wider">
                FEATURED HARDWARE PROFILE
              </div>
              
              {/* Box-Art Display Typography */}
              <h1 className="nintendo-boxart-text text-xl sm:text-3xl md:text-4xl font-black tracking-tight uppercase leading-tight break-words">
                {currentHero.title}
              </h1>

              <p className="mt-2 text-[11px] sm:text-xs md:text-sm font-bold text-white drop-shadow leading-relaxed">
                {currentHero.tagline}
              </p>

              <div className="mt-3 sm:mt-5 flex flex-wrap items-center gap-2 sm:gap-3">
                {/* Signal Orange Circular Arrow CTA */}
                <button
                  onClick={handleCopyLink}
                  className="nintendo-btn-signal px-3 py-1.5 sm:px-4 sm:py-2 font-black text-[11px] sm:text-xs uppercase flex items-center gap-1.5 w-full sm:w-auto justify-center"
                >
                  <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-white text-[#f68d1f] flex items-center justify-center font-black text-xs">
                    ➔
                  </div>
                  <span>SHARE PROFILE</span>
                </button>

                <div className="bg-[#21242e] text-[#ecab37] border border-[#3d4f97] font-black text-[10px] sm:text-[11px] px-2.5 py-1.5 uppercase text-center w-full sm:w-auto">
                  STATUS: AVAILABLE FOR WORK ★
                </div>
              </div>
            </div>
          </div>

          {/* Two-Column Machine Body */}
          <div className="mt-2.5 sm:mt-3 grid grid-cols-1 md:grid-cols-3 gap-2.5 sm:gap-3">
            {/* Left 2/3 Content Column */}
            <div className="md:col-span-2 space-y-2.5 sm:space-y-3">
              {/* Official News Panel */}
              <div className="nintendo-mid-panel p-2 sm:p-3 space-y-2">
                {/* Panel Header */}
                <div className="nintendo-plate p-1.5 flex items-center justify-between text-[#21242e] font-black text-[11px] sm:text-xs uppercase tracking-wider">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#ecab37]" />
                    OFFICIAL NEWS & UPDATES
                  </span>
                  <span className="text-[9px] sm:text-[10px] text-[#3d4f97] hidden sm:inline">NINTENDO.COM // 2001</span>
                </div>

                {/* News List Rows */}
                <div className="space-y-1.5">
                  {newsItems.map((news, idx) => (
                    <div
                      key={idx}
                      className="bg-[#dedede] border border-[#a6b7e5] p-2 sm:p-2.5 flex items-start sm:items-center justify-between gap-2 hover:bg-white transition-colors"
                    >
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-1.5 sm:gap-2.5">
                        <span className="bg-[#ecab37] text-[#21242e] text-[8px] sm:text-[9px] font-black px-1.5 py-0.5 uppercase shrink-0">
                          {news.category}
                        </span>
                        <div>
                          <a href="#" className="text-[11px] sm:text-xs font-bold text-[#3d4f97] hover:underline block leading-snug">
                            {news.title}
                          </a>
                          <span className="text-[9px] sm:text-[10px] text-zinc-500 font-bold">{news.date}</span>
                        </div>
                      </div>

                      {/* Chevron Chip */}
                      <div className="w-5 h-5 bg-[#f68d1f] text-white flex items-center justify-center font-black text-xs shrink-0 self-center">
                        <ChevronRight className="w-3.5 h-3.5 stroke-[3]" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Featured Systems & Projects Grid */}
              <div className="nintendo-mid-panel p-2 sm:p-3 space-y-2">
                <div className="nintendo-plate p-1.5 text-[#21242e] font-black text-[11px] sm:text-xs uppercase tracking-wider">
                  FEATURED HARDWARE & PROJECTS
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {projectTiles.map((tile, i) => (
                    <div
                      key={i}
                      className="nintendo-plate bg-[#8ba1d4] p-2.5 sm:p-3 space-y-2 hover:brightness-105 transition-all"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <div className="p-1 sm:p-1.5 bg-[#dedede] border border-[#21242e] shrink-0">
                          {tile.icon}
                        </div>
                        <span className="bg-[#ecab37] text-[#21242e] font-black text-[8px] sm:text-[9px] px-1.5 py-0.5 uppercase truncate">
                          {tile.tag}
                        </span>
                      </div>

                      <div>
                        <h3 className="font-black text-[11px] sm:text-xs text-[#21242e] uppercase">{tile.name}</h3>
                        <p className="text-[10px] sm:text-[11px] font-bold text-[#3d4f97] leading-snug mt-0.5">
                          {tile.desc}
                        </p>
                      </div>

                      <div className="flex items-center justify-between text-[9px] sm:text-[10px] font-black text-[#21242e] pt-1 border-t border-[#3d4f97]">
                        <span className="flex items-center gap-1 text-[#e48600]">
                          <Star className="w-3 h-3 fill-[#ecab37] stroke-none" /> {tile.stars}
                        </span>
                        <span className="text-[#3d4f97] hover:underline cursor-pointer">READ MORE ➔</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Player's Poll Panel */}
              <div className="nintendo-mid-panel p-2 sm:p-3 space-y-2">
                <div className="nintendo-plate p-1.5 text-[#21242e] font-black text-[11px] sm:text-xs uppercase tracking-wider">
                  PLAYER&apos;S POLL // VOTE NOW
                </div>

                <div className="p-1.5 sm:p-2 space-y-2">
                  <p className="text-[11px] sm:text-xs font-bold text-[#21242e]">
                    Q: What is your favorite tech stack component in Yurim&apos;s builds?
                  </p>

                  <div className="space-y-1.5 text-[11px] sm:text-xs font-bold text-[#21242e]">
                    {[
                      { id: "next16", label: "Next.js 16 App Router & Turbopack" },
                      { id: "tailwind", label: "Tailwind CSS & Vintage Hardware UI" },
                      { id: "typescript", label: "TypeScript Strict Type Safety" },
                      { id: "aivibe", label: "AI & Vibe Coding Execution" },
                    ].map((opt) => (
                      <label key={opt.id} className="flex items-start gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="poll"
                          checked={activePoll === opt.id}
                          onChange={() => setActivePoll(opt.id)}
                          className="accent-[#f68d1f] mt-0.5 shrink-0"
                        />
                        <span className="leading-snug">{opt.label}</span>
                      </label>
                    ))}
                  </div>

                  {pollVoted ? (
                    <div className="p-2 bg-[#ecab37] text-[#21242e] font-black text-xs text-center border border-[#21242e]">
                      THANK YOU FOR VOTING! YOUR POLL RESPONSE WAS SAVED. ★
                    </div>
                  ) : (
                    <button
                      onClick={() => setPollVoted(true)}
                      className="nintendo-btn-signal px-3 py-1 sm:px-4 sm:py-1.5 text-[11px] sm:text-xs font-black uppercase w-full sm:w-auto"
                    >
                      SUBMIT VOTE
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Right 1/3 Action Rail */}
            <div className="space-y-2.5 sm:space-y-3">
              {/* Carbon Command Action Buttons */}
              <div className="grid grid-cols-2 md:grid-cols-1 gap-1.5">
                {[
                  { label: "MEMBER LOGIN", icon: <Lock className="w-3.5 h-3.5" /> },
                  { label: "SUBSCRIBE NSIDER", icon: <Mail className="w-3.5 h-3.5" /> },
                  { label: "GET NEWSLETTER", icon: <Sparkles className="w-3.5 h-3.5 text-[#ecab37]" /> },
                  { label: "TECHNICAL HELP", icon: <HelpCircle className="w-3.5 h-3.5" /> },
                ].map((btn, i) => (
                  <button
                    key={i}
                    className="nintendo-btn-carbon w-full py-1.5 sm:py-2 px-2 sm:px-3 text-[10px] sm:text-xs font-black uppercase flex items-center justify-between text-left"
                  >
                    <span className="flex items-center gap-1.5 truncate">{btn.icon} {btn.label}</span>
                    <span className="hidden sm:inline">➔</span>
                  </button>
                ))}
              </div>

              {/* What Is Card */}
              <div className="bg-white border-2 border-[#3d4f97] p-2.5 sm:p-3 space-y-1.5 sm:space-y-2">
                <div className="bg-[#ecab37] text-[#21242e] font-black text-[10px] sm:text-[11px] px-2 py-0.5 uppercase tracking-wider">
                  WHAT IS — GAME FINDER
                </div>
                <p className="text-[10px] sm:text-[11px] font-bold text-[#21242e] leading-relaxed">
                  Looking for Yurim&apos;s latest web repositories or game hardware ports? Use our Code Bank tool to search over 24+ projects.
                </p>
              </div>

              {/* Promo Card (Game Boy Advance / Vibe) */}
              <div className="bg-[#acace7] border-2 border-[#3d4f97] p-2.5 sm:p-3 space-y-1.5 sm:space-y-2">
                <div className="bg-[#21242e] text-[#f68d1f] font-black text-[9px] sm:text-[10px] px-2 py-0.5 uppercase">
                  PROMO // HARDWARE
                </div>
                <h4 className="nintendo-boxart-text font-black text-xs sm:text-sm uppercase">
                  GAME BOY ADVANCE
                </h4>
                <p className="text-[10px] sm:text-[11px] font-bold text-[#21242e]">
                  32-Bit portable gaming power in the palm of your hand!
                </p>
              </div>
            </div>
          </div>

          {/* Footer Bar */}
          <div className="mt-3 sm:mt-4 nintendo-carbon p-3 sm:p-4 border-t-2 border-[#0d0f14] flex flex-col sm:flex-row items-center justify-between gap-2.5 text-white text-[9px] sm:text-[10px] font-bold text-center sm:text-left">
            <div>
              <p>© 1997–2001 NINTENDO OF AMERICA INC. · KIM YURIM PROFILE</p>
              <p className="text-[#9fbee7] mt-0.5">All rights reserved. Styled after Nintendo.com circa 2001 specification.</p>
            </div>

            {/* ESRB Privacy Badge */}
            <div className="bg-[#ecab37] text-[#21242e] border border-[#ffffff] px-2.5 py-1 text-center font-black shrink-0">
              <div>ESRB</div>
              <div className="text-[8px]">PRIVACY CERTIFIED</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
