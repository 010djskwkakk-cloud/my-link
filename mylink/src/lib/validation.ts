import { BlockType } from "@/types/mylink";

export interface FieldErrors {
  title?: string;
  subtitle?: string;
  url?: string;
  thumbnailUrl?: string;
}

/**
 * YouTube 동영상 URL에서 embed URL 추출
 */
export function getYouTubeEmbedUrl(videoUrl: string): string | null {
  if (!videoUrl) return null;
  try {
    const parsedUrl = new URL(videoUrl);
    if (parsedUrl.hostname.includes("youtube.com") && parsedUrl.searchParams.get("v")) {
      return `https://www.youtube.com/embed/${parsedUrl.searchParams.get("v")}`;
    }
    if (parsedUrl.hostname.includes("youtu.be")) {
      return `https://www.youtube.com/embed/${parsedUrl.pathname.slice(1)}`;
    }
    if (parsedUrl.hostname.includes("youtube.com") && parsedUrl.pathname.includes("/shorts/")) {
      const parts = parsedUrl.pathname.split("/shorts/");
      return `https://www.youtube.com/embed/${parts[1]}`;
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * 링크 블록 입력 검증 (AddLinkModal과 인라인 편집에서 동일하게 사용)
 */
export function validateLinkFields(
  type: BlockType,
  title: string,
  subtitle: string,
  url: string,
  thumbnailUrl: string
): FieldErrors {
  const errors: FieldErrors = {};

  // 1. Title Validation
  if (type !== "DIVIDER") {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      errors.title = "제목을 입력해 주세요.";
    } else if (trimmedTitle.length < 2) {
      errors.title = "제목은 최소 2자 이상 입력해 주세요.";
    } else if (trimmedTitle.length > 50) {
      errors.title = "제목은 최대 50자까지 입력 가능합니다.";
    }
  }

  // 2. Subtitle Validation
  if (subtitle && subtitle.trim().length > 100) {
    errors.subtitle = "서브 텍스트는 최대 100자까지 입력 가능합니다.";
  }

  // 3. URL Validation for LINK type
  if (type === "LINK") {
    let testUrl = url.trim();
    if (testUrl && !/^https?:\/\//i.test(testUrl)) {
      testUrl = `https://${testUrl}`;
    }

    if (!testUrl || testUrl === "https://") {
      errors.url = "이동할 URL 주소를 입력해 주세요.";
    } else {
      try {
        const parsed = new URL(testUrl);
        if (!parsed.hostname || !parsed.hostname.includes(".")) {
          errors.url = "올바른 도메인 주소(예: https://smartstore.naver.com)를 입력해 주세요.";
        }
      } catch {
        errors.url = "올바른 URL 형식(예: https://example.com)을 입력해 주세요.";
      }
    }
  }

  // 4. URL Validation for VIDEO_EMBED type
  if (type === "VIDEO_EMBED") {
    let testUrl = url.trim();
    if (testUrl && !/^https?:\/\//i.test(testUrl)) {
      testUrl = `https://${testUrl}`;
    }

    if (!testUrl || testUrl === "https://") {
      errors.url = "유튜브 동영상 주소를 입력해 주세요.";
    } else {
      const embedUrl = getYouTubeEmbedUrl(testUrl);
      if (!embedUrl) {
        errors.url = "올바른 유튜브 영상 주소(예: https://www.youtube.com/watch?v=...)를 입력해 주세요.";
      }
    }
  }

  // 5. Thumbnail URL Validation
  if (type === "LINK" && thumbnailUrl && thumbnailUrl.trim()) {
    const thumb = thumbnailUrl.trim();
    if (!/^https?:\/\//i.test(thumb) && !thumb.startsWith("data:image/")) {
      errors.thumbnailUrl = "썸네일 주소는 http:// 또는 https:// 로 시작해야 합니다.";
    }
  }

  return errors;
}

/**
 * URL 프로토콜 자동 보정
 */
export function normalizeUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (!/^https?:\/\//i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
}
