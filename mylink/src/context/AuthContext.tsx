"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  User,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged,
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

export interface CustomUserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  username?: string | null;
  photoURL: string | null;
  bio?: string | null;
  category?: string | null;
  lastLoginAt: string;
}

/**
 * 이메일의 앞부분(@ 앞의 아이디)을 display name으로 추출합니다.
 */
export function getEmailPrefix(email: string | null | undefined, fallback: string = "User"): string {
  if (!email) return fallback;
  const prefix = email.split("@")[0];
  return prefix || fallback;
}

interface AuthContextType {
  user: User | null;
  userProfile: CustomUserProfile | null;
  loading: boolean;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  updateUserProfileState: (profile: Partial<CustomUserProfile>) => void;
  error: string | null;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  userProfile: null,
  loading: true,
  loginWithGoogle: async () => {},
  logout: async () => {},
  updateUserProfileState: () => {},
  error: null,
  clearError: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<CustomUserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Firestore users/{uid} 문서에 사용자 정보 저장 및 동기화
  const syncUserToFirestore = async (firebaseUser: User) => {
    if (!db) return;
    try {
      const userRef = doc(db, "users", firebaseUser.uid);
      const snapshot = await getDoc(userRef);

      const existingData = snapshot.exists() ? snapshot.data() : null;
      // 기존에 저장된 커스텀 displayName이 있으면 그것을 우선 유지
      const effectiveDisplayName =
        existingData?.displayName ||
        getEmailPrefix(firebaseUser.email, firebaseUser.displayName || "User");
      const effectiveUsername =
        existingData?.username ||
        (firebaseUser.email ? firebaseUser.email.split("@")[0] : "user");

      const profileData: CustomUserProfile = {
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        displayName: effectiveDisplayName,
        username: effectiveUsername,
        photoURL: existingData?.photoURL || firebaseUser.photoURL,
        bio: existingData?.bio || "",
        category: existingData?.category || "",
        lastLoginAt: new Date().toISOString(),
      };

      await setDoc(userRef, profileData, { merge: true });
      setUserProfile(profileData);
    } catch (err: any) {
      console.error("Firestore user profile sync error:", err);
    }
  };

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        await syncUserToFirestore(currentUser);
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async () => {
    setError(null);
    try {
      if (!auth) throw new Error("Firebase Auth is not initialized");
      const provider = new GoogleAuthProvider();
      // 프롬프트 강제하여 계정 선택 화면 표시
      provider.setCustomParameters({ prompt: "select_account" });
      const result = await signInWithPopup(auth, provider);
      if (result.user) {
        await syncUserToFirestore(result.user);
      }
    } catch (err: any) {
      console.error("Google login failed:", err);
      // 사용자가 팝업을 닫은 경우 등은 경고만 처리
      if (err.code !== "auth/popup-closed-by-user") {
        setError(err.message || "구글 로그인에 실패했습니다. 다시 시도해 주세요.");
      }
    }
  };

  const logout = async () => {
    setError(null);
    try {
      if (!auth) throw new Error("Firebase Auth is not initialized");
      await firebaseSignOut(auth);
      setUser(null);
      setUserProfile(null);
    } catch (err: any) {
      console.error("Logout failed:", err);
      setError(err.message || "로그아웃 중 오류가 발생했습니다.");
    }
  };

  const clearError = () => setError(null);

  const updateUserProfileState = (updated: Partial<CustomUserProfile>) => {
    setUserProfile((prev) => (prev ? { ...prev, ...updated } : null));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        loading,
        loginWithGoogle,
        logout,
        updateUserProfileState,
        error,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
