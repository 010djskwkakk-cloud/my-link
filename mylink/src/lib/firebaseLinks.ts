import {
  collection,
  doc,
  setDoc,
  getDocs,
  deleteDoc,
  updateDoc,
  query,
  orderBy,
  onSnapshot,
  Unsubscribe,
} from "firebase/firestore";
import { db } from "./firebase";
import { LinkBlock } from "@/types/mylink";

export const FIREBASE_LINKS_PATH = "users/anonymous/links";

/**
 * Firestore 문서 데이터를 LinkBlock 형태로 변환
 */
function mapDocToLinkBlock(docId: string, data: any): LinkBlock {
  let createdAtStr: string | undefined = undefined;
  if (data.createdAt) {
    if (typeof data.createdAt === "string") {
      createdAtStr = data.createdAt;
    } else if (typeof data.createdAt.toDate === "function") {
      createdAtStr = data.createdAt.toDate().toISOString();
    }
  }

  let updatedAtStr: string | undefined = undefined;
  if (data.updatedAt) {
    if (typeof data.updatedAt === "string") {
      updatedAtStr = data.updatedAt;
    } else if (typeof data.updatedAt.toDate === "function") {
      updatedAtStr = data.updatedAt.toDate().toISOString();
    }
  }

  return {
    id: data.id || docId,
    type: data.type || "LINK",
    title: data.title || "",
    subtitle: data.subtitle ?? null,
    url: data.url ?? null,
    thumbnailUrl: data.thumbnailUrl ?? null,
    embedUrl: data.embedUrl ?? null,
    order: typeof data.order === "number" ? data.order : 0,
    isEnabled: data.isEnabled !== undefined ? data.isEnabled : true,
    clickCount: typeof data.clickCount === "number" ? data.clickCount : 0,
    createdAt: createdAtStr || new Date().toISOString(),
    updatedAt: updatedAtStr || new Date().toISOString(),
  };
}

/**
 * 링크 목록을 createdAt 기준 최신순 (내림차순, 최신 생성일이 맨 위)으로 정렬
 */
export function sortByCreatedAtDesc(links: LinkBlock[]): LinkBlock[] {
  return [...links].sort((a, b) => {
    const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return timeB - timeA;
  });
}

/**
 * users/anonymous/links 에 새 링크 블록 저장 (마이그레이션 핵심 함수)
 */
export async function addLinkToFirebase(link: LinkBlock): Promise<LinkBlock> {
  if (!db) {
    throw new Error("Firestore instance is not initialized");
  }

  const now = new Date().toISOString();
  const createdAt = link.createdAt || now;

  // Firestore 문서 참조: users -> anonymous -> links -> [link.id]
  const linkDocRef = doc(db, "users", "anonymous", "links", link.id);

  // Firestore는 undefined 값을 허용하지 않으므로 null 처리 및 기본값 세팅
  const payload = {
    id: link.id,
    type: link.type,
    title: link.title || "",
    subtitle: link.subtitle ?? null,
    url: link.url ?? null,
    thumbnailUrl: link.thumbnailUrl ?? null,
    embedUrl: link.embedUrl ?? null,
    order: Number(link.order) || 0,
    isEnabled: link.isEnabled !== undefined ? link.isEnabled : true,
    clickCount: Number(link.clickCount) || 0,
    createdAt: createdAt,
    updatedAt: now,
  };

  await setDoc(linkDocRef, payload);
  return { ...link, createdAt, updatedAt: now };
}

/**
 * users/anonymous/links 에서 저장된 모든 링크 목록 불러오기 (createdAt 기준 최신순 정렬)
 */
export async function getLinksFromFirebase(): Promise<LinkBlock[]> {
  try {
    if (!db) return [];
    const linksCol = collection(db, "users", "anonymous", "links");

    let snapshot;
    try {
      // 1순위: Firestore 쿼리로 createdAt 내림차순(최신순) 정렬 조회
      const q = query(linksCol, orderBy("createdAt", "desc"));
      snapshot = await getDocs(q);
    } catch (queryErr) {
      console.warn("Firestore orderBy 쿼리 실패, 전체 조회 후 수동 정렬로 전환:", queryErr);
      snapshot = await getDocs(linksCol);
    }

    if (snapshot.empty) {
      return [];
    }

    const links: LinkBlock[] = snapshot.docs.map((docSnap) =>
      mapDocToLinkBlock(docSnap.id, docSnap.data())
    );

    // createdAt 기준 최신순 내림차순 정렬 보장
    return sortByCreatedAtDesc(links);
  } catch (error) {
    console.error("Firestore 링크 목록 불러오기 실패:", error);
    return [];
  }
}

/**
 * users/anonymous/links 실시간 구독 (링크 추가/수정/삭제 시 실시간 갱신 및 createdAt 최신순 정렬)
 */
export function subscribeToLinksFromFirebase(
  onUpdate: (links: LinkBlock[]) => void,
  onError?: (error: unknown) => void
): Unsubscribe | null {
  if (!db) return null;

  try {
    const linksCol = collection(db, "users", "anonymous", "links");
    const q = query(linksCol, orderBy("createdAt", "desc"));

    return onSnapshot(
      q,
      (snapshot) => {
        const links: LinkBlock[] = snapshot.docs.map((docSnap) =>
          mapDocToLinkBlock(docSnap.id, docSnap.data())
        );
        onUpdate(sortByCreatedAtDesc(links));
      },
      (error) => {
        console.warn("orderBy query onSnapshot failed, falling back to base collection listener:", error);
        // 혹시 index 이슈 등으로 query snapshot 실패 시 기본 collection 구독 시도
        try {
          return onSnapshot(linksCol, (fallbackSnapshot) => {
            const fallbackLinks: LinkBlock[] = fallbackSnapshot.docs.map((docSnap) =>
              mapDocToLinkBlock(docSnap.id, docSnap.data())
            );
            onUpdate(sortByCreatedAtDesc(fallbackLinks));
          });
        } catch (fbErr) {
          if (onError) onError(fbErr);
        }
      }
    );
  } catch (err) {
    console.error("Firestore links subscription error:", err);
    if (onError) onError(err);
    return null;
  }
}

/**
 * users/anonymous/links 에서 링크 수정
 */
export async function updateLinkInFirebase(id: string, updates: Partial<LinkBlock>): Promise<void> {
  try {
    if (!db) {
      throw new Error("Firestore instance is not initialized");
    }
    const linkDocRef = doc(db, "users", "anonymous", "links", id);
    const cleanUpdates: Record<string, any> = {
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    Object.keys(cleanUpdates).forEach((key) => {
      if (cleanUpdates[key] === undefined) {
        delete cleanUpdates[key];
      }
    });
    await updateDoc(linkDocRef, cleanUpdates);
  } catch (error) {
    console.error(`Firestore 링크(${id}) 수정 실패:`, error);
    throw error;
  }
}

/**
 * users/anonymous/links 에서 링크 삭제
 */
export async function deleteLinkFromFirebase(id: string): Promise<void> {
  try {
    if (!db) {
      throw new Error("Firestore instance is not initialized");
    }
    const linkDocRef = doc(db, "users", "anonymous", "links", id);
    await deleteDoc(linkDocRef);
  } catch (error) {
    console.error(`Firestore 링크(${id}) 삭제 실패:`, error);
    throw error;
  }
}
