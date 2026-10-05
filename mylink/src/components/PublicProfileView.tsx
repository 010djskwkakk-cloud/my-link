"use client";

import React, { useState } from "react";
import { UserProfile, LinkBlock } from "@/types/mylink";
import { recordLinkClick } from "@/lib/storage";
import QRCodeModal from "./QRCodeModal";
import { SocialIcon } from "./SocialIcons";
import {
  ExternalLink,
  CheckCircle2,
  Share2,
  QrCode,
  Check,
  Play,
} from "lucide-react";

interface PublicProfileViewProps {
  profile: UserProfile;
  isEmbed?: boolean; // When rendered in mobile frame inside dashboard editor
  onProfileUpdate?: () => void;
}

export default function PublicProfileView({ profile, isEmbed = false, onProfileUpdate }: PublicProfileViewProps) {
  const [copied, setCopied] = useState(false);
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);

  const { name, username, bio, profileImageUrl, isVerified, category, theme, socialLinks, blocks } = profile;

  // Helper to extract YouTube Embed URL
  const getYouTubeEmbedUrl = (url?: string | null, embedUrl?: string | null) => {
    if (embedUrl) return embedUrl;
    if (!url) return null;
    try {
      const parsedUrl = new URL(url);
      if (parsedUrl.hostname.includes("youtube.com") && parsedUrl.searchParams.get("v")) {
        return `https://www.youtube.com/embed/${parsedUrl.searchParams.get("v")}`;
      }
      if (parsedUrl.hostname.includes("youtu.be")) {
        return `https://www.youtube.com/embed/${parsedUrl.pathname.slice(1)}`;
      }
    } catch {
      return null;
    }
    return null;
  };

  const currentUrl = typeof window !== "undefined" ? `${window.location.origin}/${username}` : `https://mylink.com/${username}`;

  const handleCopyShareLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleBlockClick = (block: LinkBlock, e: React.MouseEvent) => {
    recordLinkClick(block.id);
    if (onProfileUpdate) onProfileUpdate();

    if (block.type === "LINK" && block.url) {
      if (isEmbed) {
        e.preventDefault();
        window.open(block.url, "_blank");
      }
    }
  };

  // Font family helper class
  const getFontClass = (fontFamily?: string) => {
    switch (fontFamily) {
      case "serif":
        return "font-serif";
      case "mono":
        return "font-mono";
      case "handwriting":
        return "font-sans tracking-wide";
      default:
        return "font-sans";
    }
  };

  // Button Style helper classes
  const getButtonStyleClasses = () => {
    const style = theme?.buttonStyle || "rounded-lg";
    switch (style) {
      case "rounded-full":
        return "rounded-full shadow-md hover:scale-[1.01] transition-transform duration-200";
      case "rounded-lg":
        return "rounded-xl shadow-sm hover:scale-[1.01] transition-transform duration-200";
      case "rounded-none":
        return "rounded-none shadow-sm hover:translate-x-1 transition-transform duration-200";
      case "outline":
        return "rounded-xl border-2 hover:bg-white/10 transition-colors duration-200";
      case "shadow":
        return "rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,0.9)] border-2 border-black hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,0.9)] transition-all duration-200";
      default:
        return "rounded-xl shadow-md hover:scale-[1.01] transition-transform duration-200";
    }
  };

  // Inline styling calculations
  const bgStyle: React.CSSProperties = {
    background: theme?.bgType === "gradient" ? theme.bgValue || theme.backgroundColor : theme?.backgroundColor || "#0f172a",
    color: theme?.textColor || "#ffffff",
  };

  const cardStyle: React.CSSProperties = {
    backgroundColor: theme?.buttonStyle === "outline" ? "transparent" : theme?.buttonColor || theme?.cardBackgroundColor || "#1e293b",
    borderColor: theme?.accentColor || "rgba(255,255,255,0.2)",
    color: theme?.buttonTextColor || theme?.textColor || "#ffffff",
  };

  const activeBlocks = blocks.filter((b) => b.isEnabled).sort((a, b) => a.order - b.order);
  const activeSocials = socialLinks.filter((s) => s.isEnabled).sort((a, b) => a.order - b.order);

  return (
    <div
      className={`min-h-full w-full flex flex-col items-center justify-between p-4 sm:p-6 transition-all ${getFontClass(
        theme?.fontFamily
      )}`}
      style={bgStyle}
    >
      {/* Toast Notification */}
      {copied && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2 bg-emerald-500 text-white font-bold text-xs rounded-full shadow-2xl animate-bounce">
          <Check className="w-4 h-4 stroke-[3]" />
          <span>프로필 주소가 복사 되었습니다!</span>
        </div>
      )}

      <div className="w-full max-w-md mx-auto flex flex-col items-center pt-4 pb-8">
        {/* Profile Avatar Header */}
        <div className="relative mb-4 group">
          <div
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-4 shadow-xl flex items-center justify-center bg-slate-800"
            style={{ borderColor: theme?.accentColor || "#6366f1" }}
          >
            {profileImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={profileImageUrl} alt={name} className="w-full h-full object-cover" />
            ) : (
              <div className="text-3xl font-bold uppercase">{name.charAt(0)}</div>
            )}
          </div>
          {isVerified && (
            <div className="absolute bottom-1 right-1 bg-white text-blue-600 rounded-full p-0.5 shadow-md">
              <CheckCircle2 className="w-5 h-5 fill-blue-600 text-white" />
            </div>
          )}
        </div>

        {/* Profile Name & Handles */}
        <div className="text-center mb-5 px-2">
          <div className="flex items-center justify-center gap-1.5 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight">{name}</h1>
          </div>

          <p className="text-xs sm:text-sm font-semibold opacity-80 mt-0.5">@{username}</p>

          {category && (
            <span
              className="inline-block mt-2 px-3 py-0.5 text-[11px] font-medium rounded-full bg-white/10 backdrop-blur-sm border border-white/20"
              style={{ color: theme?.accentColor || "#a5b4fc" }}
            >
              {category}
            </span>
          )}

          {bio && <p className="text-xs sm:text-sm mt-3 leading-relaxed opacity-90 max-w-xs mx-auto whitespace-pre-line">{bio}</p>}
        </div>

        {/* Social Icons Bar */}
        {activeSocials.length > 0 && (
          <div className="flex flex-wrap justify-center items-center gap-3 mb-6 px-4">
            {activeSocials.map((soc) => (
              <a
                key={soc.id}
                href={soc.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 hover:scale-110 backdrop-blur-md transition-all border border-white/15 shadow-sm text-current"
                title={soc.platform}
              >
                <SocialIcon platform={soc.platform} className="w-5 h-5" />
              </a>
            ))}
          </div>
        )}

        {/* Dynamic Blocks Container */}
        <div className="w-full space-y-3.5 px-1 sm:px-2">
          {activeBlocks.length === 0 ? (
            <div className="text-center py-8 opacity-60 text-sm">등록된 링크가 없습니다.</div>
          ) : (
            activeBlocks.map((block) => {
              if (block.type === "HEADER") {
                return (
                  <div key={block.id} className="pt-4 pb-1 text-center">
                    <h3 className="font-bold text-sm sm:text-base tracking-wide uppercase opacity-95">{block.title}</h3>
                    {block.subtitle && <p className="text-xs opacity-75 mt-0.5">{block.subtitle}</p>}
                  </div>
                );
              }

              if (block.type === "DIVIDER") {
                return (
                  <div key={block.id} className="py-2 flex items-center justify-center">
                    <div className="w-full border-b opacity-25" style={{ borderColor: theme?.textColor || "#ffffff" }} />
                  </div>
                );
              }

              if (block.type === "VIDEO_EMBED") {
                const embedSrc = getYouTubeEmbedUrl(block.url, block.embedUrl);
                return (
                  <div
                    key={block.id}
                    className={`overflow-hidden p-3.5 border transition-all ${getButtonStyleClasses()}`}
                    style={cardStyle}
                  >
                    <div className="flex items-center gap-2 mb-2 font-bold text-xs sm:text-sm">
                      <Play className="w-4 h-4 text-red-500 fill-red-500 shrink-0" />
                      <span className="truncate">{block.title}</span>
                    </div>

                    {embedSrc ? (
                      <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-black/40 border border-black/20 my-2">
                        <iframe
                          src={embedSrc}
                          title={block.title}
                          className="w-full h-full border-0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                    ) : (
                      block.url && (
                        <a
                          href={block.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => handleBlockClick(block, e)}
                          className="text-xs font-semibold text-indigo-400 hover:underline block my-1"
                        >
                          ▶ 동영상 보러가기 ({block.url})
                        </a>
                      )
                    )}

                    {block.subtitle && <p className="text-[11px] opacity-75 mt-1">{block.subtitle}</p>}
                  </div>
                );
              }

              // Standard LINK block
              return (
                <a
                  key={block.id}
                  href={block.url || "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => handleBlockClick(block, e)}
                  className={`block w-full p-3.5 border text-left transition-all relative group overflow-hidden ${getButtonStyleClasses()}`}
                  style={cardStyle}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {block.thumbnailUrl && (
                        <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 border border-black/10 bg-slate-800">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={block.thumbnailUrl} alt={block.title} className="w-full h-full object-cover" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <h4 className="font-bold text-xs sm:text-sm truncate leading-tight">{block.title}</h4>
                        {block.subtitle && <p className="text-[11px] opacity-75 truncate mt-0.5">{block.subtitle}</p>}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 opacity-80 group-hover:opacity-100">
                      <ExternalLink className="w-4 h-4 stroke-[2.5]" />
                    </div>
                  </div>
                </a>
              );
            })
          )}
        </div>
      </div>

      {/* Footer & Share Actions */}
      <div className="w-full max-w-md mx-auto pt-6 pb-4 flex flex-col items-center gap-3 border-t border-white/10 text-center">
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyShareLink}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md text-xs font-semibold transition border border-white/15"
          >
            <Share2 className="w-3.5 h-3.5" />
            프로필 공유
          </button>
          <button
            onClick={() => setIsQRModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md text-xs font-semibold transition border border-white/15"
          >
            <QrCode className="w-3.5 h-3.5" />
            QR 코드
          </button>
        </div>

        <p className="text-[11px] opacity-50 font-medium tracking-wide">
          Powered by <span className="font-bold text-current opacity-90">MyLink</span>
        </p>
      </div>

      {/* QR Code Modal */}
      <QRCodeModal
        isOpen={isQRModalOpen}
        onClose={() => setIsQRModalOpen(false)}
        url={currentUrl}
        username={username}
      />
    </div>
  );
}
