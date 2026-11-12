import { ImageResponse } from "next/og";
import { getOgFonts } from "@/lib/ogFont";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";
export const alt = "MyLink - 스마트 개인화 링크 프로필 플랫폼";

export default async function OpenGraphImage() {
  const fonts = await getOgFonts();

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
          backgroundImage:
            "radial-gradient(circle at 15% 20%, rgba(99, 102, 241, 0.22) 0%, transparent 45%), radial-gradient(circle at 85% 80%, rgba(236, 72, 153, 0.2) 0%, transparent 50%), radial-gradient(circle at 70% 25%, rgba(168, 85, 247, 0.15) 0%, transparent 40%)",
          color: "#f8fafc",
          padding: "60px 70px",
          fontFamily: "Pretendard, -apple-system, BlinkMacSystemFont, sans-serif",
          position: "relative",
        }}
      >
        {/* 상단 브랜딩 헤더 */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            {/* 로고 아이콘 */}
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 16,
                background: "linear-gradient(135deg, #6366f1 0%, #a855f7 50%, #ec4899 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 10px 25px -5px rgba(99, 102, 241, 0.5)",
              }}
            >
              <svg
                width="28"
                height="28"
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
            <span
              style={{
                fontSize: 34,
                fontWeight: 900,
                letterSpacing: "-0.03em",
                background: "linear-gradient(to right, #ffffff, #c7d2fe)",
                backgroundClip: "text",
                color: "white",
              }}
            >
              MyLink
            </span>
          </div>

          {/* 태그 뱃지 */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "10px 20px",
              borderRadius: 9999,
              backgroundColor: "rgba(99, 102, 241, 0.12)",
              border: "1px solid rgba(165, 180, 252, 0.25)",
              color: "#c7d2fe",
              fontSize: 18,
              fontWeight: 600,
            }}
          >
            <span>✨ 나만의 스마트 링크 플랫폼</span>
          </div>
        </div>

        {/* 중앙 메인 카피 */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 16,
            maxWidth: 960,
          }}
        >
          <div
            style={{
              fontSize: 54,
              fontWeight: 800,
              lineHeight: 1.18,
              letterSpacing: "-0.03em",
              color: "#ffffff",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span>모든 링크를 한곳에,</span>
            <span
              style={{
                background: "linear-gradient(90deg, #818cf8 0%, #c084fc 50%, #f472b6 100%)",
                backgroundClip: "text",
                color: "transparent",
              }}
            >
              감각적으로 완성하는 나만의 프로필
            </span>
          </div>

          <p
            style={{
              fontSize: 22,
              lineHeight: 1.5,
              color: "#94a3b8",
              margin: 0,
            }}
          >
            소셜 미디어, 포트폴리오, 비즈니스 링크를 커스텀 테마와 실시간 클라우드 연동으로 간편하게 공유하세요.
          </p>
        </div>

        {/* 하단 피처 카드 3열 */}
        <div
          style={{
            display: "flex",
            gap: 18,
            width: "100%",
          }}
        >
          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              gap: 14,
              padding: "18px 22px",
              borderRadius: 16,
              backgroundColor: "rgba(15, 23, 42, 0.75)",
              border: "1px solid rgba(255, 255, 255, 0.08)",
            }}
          >
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 12,
                backgroundColor: "rgba(99, 102, 241, 0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 20,
              }}
            >
              🎨
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: 17, fontWeight: 700, color: "#f1f5f9" }}>
                다채로운 테마 커스텀
              </span>
              <span style={{ fontSize: 13, color: "#94a3b8" }}>
                사이버다크, 파스텔, 미니멀
              </span>
            </div>
          </div>

          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              gap: 14,
              padding: "18px 22px",
              borderRadius: 16,
              backgroundColor: "rgba(15, 23, 42, 0.75)",
              border: "1px solid rgba(255, 255, 255, 0.08)",
            }}
          >
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 12,
                backgroundColor: "rgba(168, 85, 247, 0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 20,
              }}
            >
              ⚡
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: 17, fontWeight: 700, color: "#f1f5f9" }}>
                실시간 Firestore 연동
              </span>
              <span style={{ fontSize: 13, color: "#94a3b8" }}>
                수정 즉시 실시간 동기화
              </span>
            </div>
          </div>

          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              gap: 14,
              padding: "18px 22px",
              borderRadius: 16,
              backgroundColor: "rgba(15, 23, 42, 0.75)",
              border: "1px solid rgba(255, 255, 255, 0.08)",
            }}
          >
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 12,
                backgroundColor: "rgba(236, 72, 153, 0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 20,
              }}
            >
              🔗
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: 17, fontWeight: 700, color: "#f1f5f9" }}>
                원클릭 프로필 공유
              </span>
              <span style={{ fontSize: 13, color: "#94a3b8" }}>
                mylink.app/[이름] 전용 링크
              </span>
            </div>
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
