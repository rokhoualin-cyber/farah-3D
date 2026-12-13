import { AppSettings, Subscription, WatchProgress } from '../types/iptv';

const STORAGE_KEYS = {
  SUBSCRIPTIONS: 'farah3d_subscriptions_v1',
  ACTIVE_SUB_ID: 'farah3d_active_sub_id_v1',
  FAVORITES: 'farah3d_favorites_v1',
  WATCH_PROGRESS: 'farah3d_watch_progress_v1',
  SETTINGS: 'farah3d_settings_v1',
  EPG_CACHE: 'farah3d_epg_cache_v1',
};

export const DEFAULT_SETTINGS: AppSettings = {
  language: 'fr',
  autoRotateWallpaper: true,
  wallpaperIntervalSeconds: 60,
  selectedWallpaperIndex: 0,
  showIntroOnStart: true,
  useCorsProxy: true,
  autoPlayNextEpisode: true,
  preferredAudioLang: 'fr',
  preferredSubtitleLang: 'off',
  defaultQuality: 'auto',
  tvRemoteMode: true,
  parentalControl: {
    enabled: true,
    pinHash: '0000',
    blockAdultChannels: true,
    lockSettings: false,
    lockKidsExit: false,
  },
  externalPairingEndpoint: 'https://rokhou-cinema-pairing.rokhoualin.workers.dev',
};

export function loadSubscriptions(): Subscription[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SUBSCRIPTIONS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSubscriptions(subs: Subscription[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SUBSCRIPTIONS, JSON.stringify(subs));
  } catch {
    // ignore storage quota errors
  }
}

export function loadActiveSubId(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEYS.ACTIVE_SUB_ID);
  } catch {
    return null;
  }
}

export function saveActiveSubId(id: string): void {
  try {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_SUB_ID, id);
  } catch {
    // ignore
  }
}

export function loadFavorites(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.FAVORITES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveFavorites(ids: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(ids));
  } catch {
    // ignore
  }
}

export function loadWatchProgress(): Record<string, WatchProgress> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.WATCH_PROGRESS);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveWatchProgress(map: Record<string, WatchProgress>): void {
  try {
    localStorage.setItem(STORAGE_KEYS.WATCH_PROGRESS, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      parentalControl: {
        ...DEFAULT_SETTINGS.parentalControl,
        ...(parsed?.parentalControl || {}),
      },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export function clearCachePreservingSubscriptions(): void {
  // Strictly clears transient caches only; NEVER touches subscriptions or settings
  try {
    localStorage.removeItem(STORAGE_KEYS.EPG_CACHE);
    sessionStorage.clear();
  } catch {
    // ignore
  }
}
