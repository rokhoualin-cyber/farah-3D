export type AppLanguage = 'fr' | 'ar' | 'en';

export type NavSection = 'home' | 'live' | 'films' | 'series' | 'kids' | 'sport';

export type SubscriptionType = 'demo' | 'xtream' | 'm3u' | 'm3u8' | 'stalker';

export interface Subscription {
  id: string;
  name: string;
  type: SubscriptionType;
  serverUrl: string;
  username?: string;
  password?: string;
  macAddress?: string;
  m3uUrl?: string;
  rawM3u?: string;
  status: 'connected' | 'error' | 'checking';
  errorMessage?: string;
  expiresAt: string | null;
  daysRemaining: number | null;
  addedAt: string;
  lastSyncedAt?: string;
  counts?: {
    live: number;
    films: number;
    series: number;
  };
}

export interface EpgProgram {
  id: string;
  title: string;
  start: string;
  end: string;
  description?: string;
}

export interface LiveChannel {
  id: string;
  subscriptionId: string;
  name: string;
  logo?: string;
  group: string;
  country: string;
  streamUrl: string;
  streamId?: string;
  tvgId?: string;
  isAdult?: boolean;
  isKids?: boolean;
  isSport?: boolean;
  platformTag?: StreamingPlatformId;
  epgCurrent?: EpgProgram;
  epgNext?: EpgProgram;
}

export interface FilmItem {
  id: string;
  subscriptionId: string;
  title: string;
  poster?: string;
  backdrop?: string;
  category: string;
  country: string;
  year: string;
  genre: string;
  duration: string;
  rating?: string;
  synopsis: string;
  streamUrl: string;
  isNew?: boolean;
  isPopular?: boolean;
  isTrending?: boolean;
  isKids?: boolean;
  platformTag?: StreamingPlatformId;
  audioTracks?: string[];
  subtitles?: string[];
}

export interface EpisodeItem {
  id: string;
  seasonNumber: number;
  episodeNumber: number;
  title: string;
  duration: string;
  synopsis: string;
  streamUrl: string;
  thumbnail?: string;
}

export interface SeriesItem {
  id: string;
  subscriptionId: string;
  title: string;
  poster?: string;
  backdrop?: string;
  category: string;
  country: string;
  year: string;
  genre: string;
  synopsis: string;
  isNew?: boolean;
  isPopular?: boolean;
  isTrending?: boolean;
  isKids?: boolean;
  platformTag?: StreamingPlatformId;
  seasons: Record<number, EpisodeItem[]>;
}

export interface SportMatch {
  id: string;
  league: string;
  sportType: string;
  homeTeam: string;
  awayTeam: string;
  score: string;
  status: 'live' | 'upcoming' | 'finished';
  kickoff: string;
  channelId?: string;
  channelName?: string;
}

export type StreamingPlatformId =
  | 'netflix'
  | 'prime'
  | 'disney'
  | 'max'
  | 'appletv'
  | 'paramount'
  | 'hulu'
  | 'peacock'
  | 'crunchyroll'
  | 'youtube';

export interface WatchProgress {
  itemId: string;
  kind: 'film' | 'episode';
  title: string;
  subtitle?: string;
  positionSeconds: number;
  durationSeconds: number;
  updatedAt: string;
  episodeId?: string;
  seriesId?: string;
}

export interface AppSettings {
  language: AppLanguage;
  autoRotateWallpaper: boolean;
  wallpaperIntervalSeconds: number;
  selectedWallpaperIndex: number;
  showIntroOnStart: boolean;
  useCorsProxy: boolean;
  autoPlayNextEpisode: boolean;
  preferredAudioLang: string;
  preferredSubtitleLang: string;
  defaultQuality: 'auto' | '1080p' | '720p' | '480p';
  tvRemoteMode: boolean;
  parentalControl: {
    enabled: boolean;
    pinHash: string;
    blockAdultChannels: boolean;
    lockSettings: boolean;
    lockKidsExit: boolean;
  };
  externalPairingEndpoint: string;
}

export interface PlayerMediaItem {
  id: string;
  kind: 'live' | 'film' | 'episode';
  title: string;
  subtitle?: string;
  streamUrl: string;
  poster?: string;
  channel?: LiveChannel;
  film?: FilmItem;
  series?: SeriesItem;
  episode?: EpisodeItem;
  audioTracks?: string[];
  subtitles?: string[];
}
