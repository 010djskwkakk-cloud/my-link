import { UserProfile, AnalyticsEvent, MyLinkState } from "@/types/mylink";
import { DEFAULT_PROFILE, DEFAULT_ANALYTICS } from "./initialData";

const STORAGE_KEY = "mylink_state";

export function getStoredState(): MyLinkState {
  if (typeof window === "undefined") {
    return {
      currentUser: {
        id: DEFAULT_PROFILE.id,
        email: "user@example.com",
        username: DEFAULT_PROFILE.username,
        name: DEFAULT_PROFILE.name,
      },
      profile: DEFAULT_PROFILE,
      analytics: DEFAULT_ANALYTICS,
    };
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw || !raw.includes("alex_creator")) {
      const initialState: MyLinkState = {
        currentUser: {
          id: DEFAULT_PROFILE.id,
          email: "user@example.com",
          username: DEFAULT_PROFILE.username,
          name: DEFAULT_PROFILE.name,
        },
        profile: DEFAULT_PROFILE,
        analytics: DEFAULT_ANALYTICS,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initialState));
      return initialState;
    }
    const parsed = JSON.parse(raw);
    return {
      currentUser: parsed.currentUser || {
        id: DEFAULT_PROFILE.id,
        email: "user@example.com",
        username: DEFAULT_PROFILE.username,
        name: DEFAULT_PROFILE.name,
      },
      profile: parsed.profile || parsed.profiles?.[parsed.currentUser?.username || "creator"] || DEFAULT_PROFILE,
      analytics: parsed.analytics || DEFAULT_ANALYTICS,
    };
  } catch (error) {
    console.error("Error reading localStorage:", error);
    return {
      currentUser: {
        id: DEFAULT_PROFILE.id,
        email: "user@example.com",
        username: DEFAULT_PROFILE.username,
        name: DEFAULT_PROFILE.name,
      },
      profile: DEFAULT_PROFILE,
      analytics: DEFAULT_ANALYTICS,
    };
  }
}

export function saveStoredProfile(profile: UserProfile): void {
  if (typeof window === "undefined") return;
  try {
    const current = getStoredState();
    const updated: MyLinkState = {
      ...current,
      profile: {
        ...profile,
        updatedAt: new Date().toISOString(),
      },
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (error) {
    console.error("Error saving profile to localStorage:", error);
  }
}

export function recordLinkClick(blockId: string): void {
  if (typeof window === "undefined") return;
  try {
    const state = getStoredState();
    const updatedBlocks = state.profile.blocks.map((blk) =>
      blk.id === blockId ? { ...blk, clickCount: blk.clickCount + 1 } : blk
    );
    const newEvent: AnalyticsEvent = {
      id: `anl_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      username: state.profile.username,
      type: "link_click",
      linkBlockId: blockId,
      timestamp: new Date().toISOString(),
    };
    const updatedState: MyLinkState = {
      ...state,
      profile: {
        ...state.profile,
        blocks: updatedBlocks,
        updatedAt: new Date().toISOString(),
      },
      analytics: [newEvent, ...state.analytics],
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedState));
  } catch (error) {
    console.error("Error recording link click:", error);
  }
}

export function recordPageView(): void {
  if (typeof window === "undefined") return;
  try {
    const state = getStoredState();
    const newEvent: AnalyticsEvent = {
      id: `anl_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      username: state.profile.username,
      type: "page_view",
      timestamp: new Date().toISOString(),
    };
    const updatedState: MyLinkState = {
      ...state,
      analytics: [newEvent, ...state.analytics],
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedState));
  } catch (error) {
    console.error("Error recording page view:", error);
  }
}

export function resetToDefaultData(): MyLinkState {
  const defaultState: MyLinkState = {
    currentUser: {
      id: DEFAULT_PROFILE.id,
      email: "user@example.com",
      username: DEFAULT_PROFILE.username,
      name: DEFAULT_PROFILE.name,
    },
    profile: DEFAULT_PROFILE,
    analytics: DEFAULT_ANALYTICS,
  };
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultState));
  }
  return defaultState;
}

export function exportStateToJson(): void {
  if (typeof window === "undefined") return;
  const state = getStoredState();
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
  const downloadAnchor = document.createElement("a");
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", `mylink_backup_${state.profile.username}_${Date.now()}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

export function importStateFromJson(jsonString: string): MyLinkState | null {
  try {
    const parsed = JSON.parse(jsonString);
    let newState: MyLinkState;
    if (parsed.profile && parsed.currentUser) {
      newState = parsed as MyLinkState;
    } else if (parsed.username && parsed.blocks) {
      newState = {
        currentUser: {
          id: parsed.id || "usr_imported",
          email: "user@example.com",
          username: parsed.username,
          name: parsed.name,
        },
        profile: parsed,
        analytics: [],
      };
    } else if (parsed.data && parsed.data.username) {
      newState = {
        currentUser: {
          id: parsed.data.id || "usr_imported",
          email: "user@example.com",
          username: parsed.data.username,
          name: parsed.data.name,
        },
        profile: parsed.data,
        analytics: [],
      };
    } else {
      throw new Error("Invalid format");
    }

    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newState));
    }
    return newState;
  } catch (error) {
    console.error("Failed to import JSON:", error);
    return null;
  }
}
