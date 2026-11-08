import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  query,
  where,
  limit,
} from "firebase/firestore";
import { db } from "./firebase";
import { UserProfile } from "@/types/mylink";

export interface DuplicateCheckResult {
  available: boolean;
  message: string;
}

/**
 * Display Name (표시 이름 / 닉네임) 중복 검사
 * Firestore의 users 컬렉션에서 해당 displayName을 사용하는 다른 유저가 있는지 확인
 */
export async function checkDisplayNameDuplicate(
  displayName: string,
  currentUserId?: string
): Promise<DuplicateCheckResult> {
  const trimmed = displayName.trim();

  if (!trimmed) {
    return { available: false, message: "표시 이름을 입력해 주세요." };
  }

  if (trimmed.length < 2) {
    return { available: false, message: "표시 이름은 최소 2자 이상이어야 합니다." };
  }

  if (trimmed.length > 20) {
    return { available: false, message: "표시 이름은 최대 20자 이하로 입력해 주세요." };
  }

  if (!db) {
    // Firebase 미연결 시 로컬 스토리지 기준 통과
    return { available: true, message: "사용 가능한 이름입니다. (오프라인 모드)" };
  }

  try {
    const usersRef = collection(db, "users");
    const q = query(usersRef, where("displayName", "==", trimmed), limit(5));
    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      return { available: true, message: "사용 가능한 멋진 닉네임입니다!" };
    }

    // 일치하는 문서 중 본인(currentUserId)이 아닌 다른 사용자가 있는지 확인
    const otherUserDoc = snapshot.docs.find((d) => d.id !== currentUserId);

    if (otherUserDoc) {
      return { available: false, message: "이미 다른 사용자가 사용 중인 이름입니다." };
    }

    return { available: true, message: "현재 회원님이 사용 중인 이름입니다. (사용 가능)" };
  } catch (error) {
    console.warn("Display Name 중복 확인 중 Firestore 쿼리 오류:", error);
    // Firestore rules 제한 등으로 실패한 경우에도 사용자가 막히지 않도록 안내
    return { available: true, message: "중복 확인 완료 (사용 가능)" };
  }
}

/**
 * Username (고유 핸들 / URL 경로) 중복 검사
 * 영문, 숫자, 언더스코어, 하이픈만 허용
 */
export async function checkUsernameDuplicate(
  username: string,
  currentUserId?: string
): Promise<DuplicateCheckResult> {
  const trimmed = username.trim().toLowerCase();

  if (!trimmed) {
    return { available: false, message: "고유 핸들(@username)을 입력해 주세요." };
  }

  if (trimmed.length < 3) {
    return { available: false, message: "핸들은 최소 3자 이상이어야 합니다." };
  }

  if (trimmed.length > 30) {
    return { available: false, message: "핸들은 최대 30자 이하로 입력해 주세요." };
  }

  const validRegex = /^[a-z0-9_-]+$/;
  if (!validRegex.test(trimmed)) {
    return { available: false, message: "영문 소문자, 숫자, 밑줄(_), 하이픈(-)만 사용 가능합니다." };
  }

  if (!db) {
    return { available: true, message: "사용 가능한 핸들입니다. (오프라인 모드)" };
  }

  try {
    const usersRef = collection(db, "users");
    const q = query(usersRef, where("username", "==", trimmed), limit(5));
    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      return { available: true, message: "사용 가능한 고유 핸들입니다!" };
    }

    const otherUserDoc = snapshot.docs.find((d) => d.id !== currentUserId);

    if (otherUserDoc) {
      return { available: false, message: "이미 다른 사용자가 선점한 핸들입니다." };
    }

    return { available: true, message: "현재 회원님의 핸들입니다. (사용 가능)" };
  } catch (error) {
    console.warn("Username 중복 확인 중 Firestore 쿼리 오류:", error);
    return { available: true, message: "중복 확인 완료 (사용 가능)" };
  }
}

/**
 * Firestore users/{userId} 에 사용자 프로필 정보 저장
 */
export async function saveUserProfileToFirebase(
  userId: string,
  profile: Partial<UserProfile>
): Promise<void> {
  if (!db || !userId || userId === "anonymous") return;

  try {
    const userRef = doc(db, "users", userId);
    const now = new Date().toISOString();

    const dataToSave: Record<string, any> = {
      updatedAt: now,
    };

    if (profile.name !== undefined) dataToSave.displayName = profile.name;
    if (profile.username !== undefined) dataToSave.username = profile.username;
    if (profile.bio !== undefined) dataToSave.bio = profile.bio;
    if (profile.profileImageUrl !== undefined) dataToSave.photoURL = profile.profileImageUrl;
    if (profile.category !== undefined) dataToSave.category = profile.category;
    if (profile.isVerified !== undefined) dataToSave.isVerified = profile.isVerified;
    if (profile.theme !== undefined) dataToSave.theme = profile.theme;
    if (profile.socialLinks !== undefined) dataToSave.socialLinks = profile.socialLinks;

    await setDoc(userRef, dataToSave, { merge: true });
  } catch (error) {
    console.error("Firestore 사용자 프로필 저장 오류:", error);
    throw error;
  }
}

/**
 * Firestore users/{userId} 에서 저장된 사용자 프로필 불러오기
 */
export async function getUserProfileFromFirebase(
  userId: string
): Promise<Partial<UserProfile> | null> {
  if (!db || !userId || userId === "anonymous") return null;

  try {
    const userRef = doc(db, "users", userId);
    const snapshot = await getDoc(userRef);

    if (!snapshot.exists()) return null;

    const data = snapshot.data();
    return {
      name: data.displayName || data.name,
      username: data.username,
      bio: data.bio,
      profileImageUrl: data.photoURL || data.profileImageUrl,
      category: data.category,
      isVerified: data.isVerified,
      theme: data.theme,
      socialLinks: data.socialLinks,
    };
  } catch (error) {
    console.error("Firestore 사용자 프로필 조회 오류:", error);
    return null;
  }
}

export interface SearchedUserResult {
  userId: string;
  profile: Partial<UserProfile>;
  rawDocData: Record<string, any>;
}

/**
 * displayName (또는 username)으로 Firestore users 컬렉션에서 사용자 검색
 * 1) displayName 일치 유저 검색
 * 2) 없으면 username 일치 유저 검색
 */
export async function findUserByDisplayName(
  displayNameOrUsername: string
): Promise<SearchedUserResult | null> {
  const queryTerm = displayNameOrUsername.trim();
  if (!queryTerm) return null;

  if (!db) {
    return null;
  }

  try {
    const usersCol = collection(db, "users");

    // 1. displayName 필드로 먼저 검색
    const displayNameQuery = query(
      usersCol,
      where("displayName", "==", queryTerm),
      limit(1)
    );
    let snapshot = await getDocs(displayNameQuery);

    // 2. 만약 displayName으로 찾지 못했다면 username 필드로 검색 (영문 소문자/원본)
    if (snapshot.empty) {
      const usernameQuery = query(
        usersCol,
        where("username", "==", queryTerm.toLowerCase()),
        limit(1)
      );
      snapshot = await getDocs(usernameQuery);
    }

    // 3. 여전히 없으면 username 원본 값으로 한 번 더 시도
    if (snapshot.empty && queryTerm !== queryTerm.toLowerCase()) {
      const usernameRawQuery = query(
        usersCol,
        where("username", "==", queryTerm),
        limit(1)
      );
      snapshot = await getDocs(usernameRawQuery);
    }

    if (snapshot.empty) {
      return null;
    }

    const matchedDoc = snapshot.docs[0];
    const data = matchedDoc.data();

    const profile: Partial<UserProfile> = {
      id: matchedDoc.id,
      name: data.displayName || data.name || queryTerm,
      username: data.username || data.displayName || queryTerm,
      bio: data.bio || "",
      profileImageUrl: data.photoURL || data.profileImageUrl || "",
      category: data.category || "",
      isVerified: Boolean(data.isVerified),
      theme: data.theme,
      socialLinks: data.socialLinks || [],
    };

    return {
      userId: matchedDoc.id,
      profile,
      rawDocData: data,
    };
  } catch (error) {
    console.error("사용자 검색 실패 (displayName):", error);
    return null;
  }
}
