import { collection, doc, setDoc, getDocs, deleteDoc, updateDoc } from "firebase/firestore";
import { db } from "./firebase";
import { LinkBlock } from "@/types/mylink";

export const FIREBASE_LINKS_PATH = "users/anonymous/links";

/**
 * users/anonymous/links 에 새 링크 블록 저장 (마이그레이션 핵심 함수)
 */
export async function addLinkToFirebase(link: LinkBlock): Promise<LinkBlock> {
  if (!db) {
    throw new Error("Firestore instance is not initialized");
  }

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
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  await setDoc(linkDocRef, payload);
  return link;
}

/**
 * users/anonymous/links 에서 저장된 모든 링크 목록 불러오기
 */
export async function getLinksFromFirebase(): Promise<LinkBlock[]> {
  try {
    if (!db) return [];
    const linksCol = collection(db, "users", "anonymous", "links");
    const snapshot = await getDocs(linksCol);

    if (snapshot.empty) {
      return [];
    }

    const links: LinkBlock[] = snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        id: data.id || docSnap.id,
        type: data.type || "LINK",
        title: data.title || "",
        subtitle: data.subtitle ?? null,
        url: data.url ?? null,
        thumbnailUrl: data.thumbnailUrl ?? null,
        embedUrl: data.embedUrl ?? null,
        order: typeof data.order === "number" ? data.order : 0,
        isEnabled: data.isEnabled !== undefined ? data.isEnabled : true,
        clickCount: typeof data.clickCount === "number" ? data.clickCount : 0,
      };
    });

    return links.sort((a, b) => a.order - b.order);
  } catch (error) {
    console.error("Firestore 링크 목록 불러오기 실패:", error);
    return [];
  }
}

/**
 * users/anonymous/links 에서 링크 수정
 */
export async function updateLinkInFirebase(id: string, updates: Partial<LinkBlock>): Promise<void> {
  try {
    if (!db) return;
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
  }
}

/**
 * users/anonymous/links 에서 링크 삭제
 */
export async function deleteLinkFromFirebase(id: string): Promise<void> {
  try {
    if (!db) return;
    const linkDocRef = doc(db, "users", "anonymous", "links", id);
    await deleteDoc(linkDocRef);
  } catch (error) {
    console.error(`Firestore 링크(${id}) 삭제 실패:`, error);
  }
}
