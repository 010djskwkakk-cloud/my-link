/**
 * Open Graph 이미지 생성을 위한 웹폰트(Pretendard) 로더
 * Satori 엔진을 위해 woff ArrayBuffer를 가져오며, 네트워크 장애 시 안전하게 null을 반환합니다.
 */
export async function getOgFonts() {
  try {
    const boldRes = await fetch(
      "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/packages/pretendard/dist/web/static/woff/Pretendard-Bold.woff",
      { next: { revalidate: 86400 } }
    );

    if (!boldRes.ok) {
      return [];
    }

    const boldData = await boldRes.arrayBuffer();

    return [
      {
        name: "Pretendard",
        data: boldData,
        style: "normal" as const,
        weight: 700 as const,
      },
    ];
  } catch (error) {
    console.warn("OG 이미지 생성 중 웹폰트 로딩 실패, 기본 폰트로 폴백합니다:", error);
    return [];
  }
}
