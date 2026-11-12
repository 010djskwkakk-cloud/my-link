import { ImageResponse } from "next/og";
import { getOgFonts } from "@/lib/ogFont";

export const runtime = "nodejs";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";
export const alt = "MyLink 사용자 프로필";

interface Props {
  params: Promise<{
    displayName: string;
  }>;
}

export default async function OpenGraphImage({ params }: Props) {
  const { displayName: rawDisplayName } = await params;
  const decodedDisplayName = rawDisplayName
    ? decodeURIComponent(rawDisplayName).trim()
    : "사용자";

  const fonts = await getOgFonts();

  // Firestore에서 유저 데이터 조회 (실패 시 안전하게 폴백)
  let profileName = decodedDisplayName;
  let username = decodedDisplayName.toLowerCase().replace(/[^a-z0-9_-]/g, "");
  let bio = "MyLink에서 링크와 소셜 미디어를 확인해 보세요.";
  let category = "크리에이터";
  let profileImageUrl: string | null = null;
  let isVerified = false;
  let accentColor = "#6366f1"; // 기본 인디고 테마

  try {
    // 빌드 타임에 Firebase가 초기화되지 않도록 동적 import 사용
    const { findUserByDisplayName } = await import("@/lib/userProfile");
    const searchResult = await findUserByDisplayName(decodedDisplayName);
    if (searchResult) {
      const { profile, rawDocData } = searchResult;
      profileName = profile.name || decodedDisplayName;
      if (profile.username) username = profile.username;
      if (profile.bio) bio = profile.bio;
      if (profile.category) category = profile.category;
      if (profile.isVerified) isVerified = true;

      const photo =
        profile.profileImageUrl || rawDocData.photoURL || rawDocData.profileImageUrl;
      if (typeof photo === "string" && photo.startsWith("http")) {
        profileImageUrl = photo;
      }

      if (rawDocData.theme?.accentColor) {
        accentColor = rawDocData.theme.accentColor;
      }
    }
  } catch (error) {
    console.warn("OG 이미지 생성 중 Firestore 유저 조회 오류 (기본 정보 적용):", error);
  }

  // 첫 글자 이니셜 아바타용
  const initialChar = profileName ? profileName.charAt(0).toUpperCase() : "U";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#030712",
          backgroundImage: `radial-gradient(circle at 10% 15%, ${accentColor}33 0%, transparent 45%), radial-gradient(circle at 90% 85%, #ec489926 0%, transparent 45%), radial-gradient(circle at 80% 20%, #a855f726 0%, transparent 40%)`,
          color: "#f8fafc",
          padding: "55px 65px",
          fontFamily: "Pretendard, -apple-system, BlinkMacSystemFont, sans-serif",
          position: "relative",
        }}
      >
        {/* 상단 브랜딩 바 */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          {/* MyLink 브랜딩 */}
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                background: "linear-gradient(135deg, #6366f1 0%, #a855f7 50%, #ec4899 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 8px 20px -4px rgba(99, 102, 241, 0.5)",
              }}
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 17H7A5 50 0 1 7 7h2" />
                <path d="M15 7h2a5 50 0 1 0 10h-2" />
                <line x1="8" y1="12" x2="16" y2="12" />
              </svg>
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontSize: 26,
                  fontWeight: 900,
                  letterSpacing: "-0.03em",
                  color: "#ffffff",
                }}
              >
                MyLink
              </span>
              <span style={{ fontSize: 13, color: "#94a3b8", marginTop: -2 }}>
                Verified Profile
              </span>
            </div>
          </div>

          {/* 카테고리 배지 */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "8px 18px",
              borderRadius: 9999,
              backgroundColor: "rgba(15, 23, 42, 0.8)",
              border: `1px solid ${accentColor}66`,
              color: "#e2e8f0",
              fontSize: 16,
              fontWeight: 600,
            }}
          >
            <span style={{ color: accentColor }}>✦</span>
            <span>{category || "프로필"}</span>
          </div>
        </div>

        {/* 중앙 프로필 카드 */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 40,
            padding: "45px 50px",
            borderRadius: 24,
            backgroundColor: "rgba(15, 23, 42, 0.7)",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            boxShadow: `0 20px 50px -10px ${accentColor}26`,
          }}
        >
          {/* 아바타 영역 */}
          <div
            style={{
              width: 140,
              height: 140,
              borderRadius: "50%",
              padding: 5,
              background: `linear-gradient(135deg, ${accentColor}, #ec4899)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            {profileImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profileImageUrl}
                alt={profileName}
                width={130}
                height={130}
                style={{
                  width: 130,
                  height: 130,
                  borderRadius: "50%",
                  objectFit: "cover",
                }}
              />
            ) : (
              <div
                style={{
                  width: 130,
                  height: 130,
                  borderRadius: "50%",
                  backgroundColor: "#1e293b",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 56,
                  fontWeight: 800,
                  color: "#f8fafc",
                }}
              >
                {initialChar}
              </div>
            )}
          </div>

          {/* 유저 상세 텍스트 */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 12,
              flex: 1,
              overflow: "hidden",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <span
                style={{
                  fontSize: 42,
                  fontWeight: 800,
                  letterSpacing: "-0.02em",
                  color: "#ffffff",
                  lineHeight: 1.2,
                }}
              >
                {profileName}
              </span>
              {isVerified && (
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: "50%",
                    backgroundColor: "#3b82f6",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="white"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
              )}
            </div>

            {username && (
              <span
                style={{
                  fontSize: 20,
                  fontWeight: 600,
                  color: "#94a3b8",
                  letterSpacing: "0.01em",
                }}
              >
                @{username}
              </span>
            )}

            <p
              style={{
                fontSize: 21,
                lineHeight: 1.45,
                color: "#cbd5e1",
                margin: 0,
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
            >
              {bio}
            </p>
          </div>
        </div>

        {/* 하단 푸터 바 */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          {/* 개인 URL 배지 */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "12px 22px",
              borderRadius: 14,
              backgroundColor: "rgba(15, 23, 42, 0.75)",
              border: "1px solid rgba(255, 255, 255, 0.12)",
              fontSize: 18,
              fontWeight: 600,
              color: "#e2e8f0",
            }}
          >
            <span style={{ color: accentColor, fontSize: 20 }}>🔗</span>
            <span>mylink.app/{decodedDisplayName}</span>
          </div>

          {/* 링크 둘러보기 CTA 뱃지 */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "12px 24px",
              borderRadius: 14,
              background: `linear-gradient(135deg, ${accentColor}, #8b5cf6)`,
              boxShadow: `0 8px 20px -4px ${accentColor}66`,
              color: "#ffffff",
              fontSize: 17,
              fontWeight: 700,
            }}
          >
            <span>전체 링크 확인하기</span>
            <span style={{ fontSize: 20 }}>→</span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: fonts.length > 0 ? fonts : undefined,
    }
  );
}
