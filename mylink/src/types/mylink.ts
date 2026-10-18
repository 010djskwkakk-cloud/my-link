export type BlockType = 'LINK' | 'HEADER' | 'VIDEO_EMBED' | 'DIVIDER';

export type ButtonStyle = 'rounded-full' | 'rounded-lg' | 'rounded-none' | 'outline' | 'shadow';
export type FontFamily = 'sans' | 'serif' | 'mono' | 'handwriting';
export type SocialPlatform = 'youtube' | 'instagram' | 'github' | 'twitter' | 'email' | 'tiktok' | 'website' | 'discord' | 'threads';

export interface ThemeConfig {
  preset: string;
  bgType?: 'solid' | 'gradient' | 'image';
  bgValue?: string;
  backgroundColor: string;
  cardBackgroundColor: string;
  textColor: string;
  accentColor: string;
  buttonStyle: ButtonStyle;
  buttonColor?: string;
  buttonTextColor?: string;
  fontFamily: FontFamily;
}

export interface SocialLink {
  id: string;
  platform: SocialPlatform;
  url: string;
  icon?: string;
  order: number;
  isEnabled: boolean;
}

export interface LinkBlock {
  id: string;
  type: BlockType;
  title: string;
  subtitle?: string | null;
  url?: string | null;
  thumbnailUrl?: string | null;
  embedUrl?: string | null;
  order: number;
  isEnabled: boolean;
  clickCount: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserProfile {
  id: string;
  username: string;
  name: string;
  bio: string;
  profileImageUrl: string;
  isVerified: boolean;
  category: string;
  theme: ThemeConfig;
  socialLinks: SocialLink[];
  blocks: LinkBlock[];
  createdAt: string;
  updatedAt: string;
}

export interface AnalyticsEvent {
  id: string;
  username: string;
  type: 'page_view' | 'link_click';
  linkBlockId?: string;
  timestamp: string;
}

export interface AnalyticsSummary {
  totalViews: number;
  totalClicks: number;
  ctr: number;
}

export interface MyLinkState {
  currentUser: {
    id: string;
    email: string;
    username: string;
    name: string;
  };
  profile: UserProfile;
  analytics: AnalyticsEvent[];
}
