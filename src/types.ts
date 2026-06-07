export interface Playlist {
  id: string;
  name: string;
  coverUrl: string;
  followers: number;
  description: string;
  genres: string[];
  botScore: number; // Percentage 0-100% of bot suspicion
  lastChecked: string;
  verifiedPlacementCount: number;
  isActive: boolean;
  engagementStats: {
    monthlyListeners: number;
    streamRatio: number; // Streams per follower
    skipRate: number; // Skip rate percentage
    saveRate: number; // Add to library rate percentage
  };
}

export interface TrackSubmission {
  id: string;
  title: string;
  artist: string;
  label: string; // Major or Indie Label API source
  labelLogo?: string;
  coverUrl: string;
  budget: number; // Escrow locked budget USD
  escrowStatus: 'pending_review' | 'escrow_locked' | 'verifying' | 'released' | 'refunded';
  submittedAt: string;
  isrc: string;
  spotifyId?: string;
  targetPlaylistId: string;
  durationMs: number;
  verificationLogs: string[];
}

export interface AdCampaign {
  id: string;
  title: string;
  platform: 'meta' | 'tiktok' | 'google';
  templateType: string;
  microGenre: string;
  dailyBudget: number;
  durationDays: number;
  status: 'draft' | 'active' | 'completed';
  spent: number;
  followersGained: number;
  clicks: number;
  ctr: number;
  conversionRate: number; // Follower conversion %
  reinvestmentRate: number; // % of reviews earnings reinvested
  createdAt: string;
}

export interface SyncDeal {
  id: string;
  project: string; // film, series, game, ad
  company: string; // Netflix, Rockstar Games, EA, Nike, etc.
  songTitle: string;
  artistName: string;
  payout: number;
  status: 'negotiation' | 'escrow_active' | 'payout_released';
  date: string;
}

export interface CreatorRevenueMetrics {
  creatorPayForStreams: number; // Spotify for Creators dashboard
  syncLicensingEarnings: number;
  submissionReviewEarnings: number;
  totalWithdrawable: number;
  monthlyTrend: {
    month: string;
    submissions: number;
    sync: number;
    creatorStreams: number;
  }[];
}

export interface ClientThemeConfig {
  agencyName: string;
  themeStyle: 'neon-vibe' | 'sunset-pulse' | 'cyberpunk-dark' | 'mint-curator';
  logoUrl?: string;
  customDomain?: string;
  primaryColor: string; // hex
  secondaryColor: string; // hex
  enabled: boolean;
}
