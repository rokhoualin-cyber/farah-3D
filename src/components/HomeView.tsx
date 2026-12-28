import React, { useEffect, useState } from 'react';
import {
  ChevronRight,
  Play,
  PlusCircle,
  Settings,
  Wifi,
  WifiOff,
} from 'lucide-react';
import {
  AppSettings,
  FilmItem,
  LiveChannel,
  NavSection,
  SeriesItem,
  StreamingPlatformId,
  Subscription,
} from '../types/iptv';
import { Translations } from '../i18n/translations';
import {
  CINEMA_WALLPAPERS,
  STREAMING_PLATFORMS,
} from '../data/starterCatalog';
import { FarahLogo } from './FarahLogo';

interface HomeViewProps {
  t: Translations;
  settings: AppSettings;
  activeSubscription: Subscription;
  liveChannels: LiveChannel[];
  films: FilmItem[];
  series: SeriesItem[];
  onNavigate: (section: NavSection) => void;
  onOpenSubscriptions: () => void;
  onOpenSettings: () => void;
  onPlayChannel: (channel: LiveChannel) => void;
  onOpenFilm: (film: FilmItem) => void;
  onOpenSeries: (seriesItem: SeriesItem) => void;
  onSelectPlatform: (platformId: StreamingPlatformId, targetSection: 'films' | 'series' | 'kids' | 'live') => void;
}

const RIGHT_NAV_ITEMS: Array<{ id: Exclude<NavSection, 'home'>; key: keyof Translations['nav'] }> = [
  { id: 'live', key: 'live' },
  { id: 'films', key: 'films' },
  { id: 'series', key: 'series' },
  { id: 'kids', key: 'kids' },
  { id: 'sport', key: 'sport' },
];

export const HomeView: React.FC<HomeViewProps> = ({
  t,
  settings,
  activeSubscription,
  liveChannels,
  films,
  series,
  onNavigate,
  onOpenSubscriptions,
  onOpenSettings,
  onPlayChannel,
  onOpenFilm,
  onOpenSeries,
  onSelectPlatform,
}) => {
  const [wallpaperIndex, setWallpaperIndex] = useState(settings.selectedWallpaperIndex || 0);
  const [now, setNow] = useState(new Date());
  const [online, setOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [focusedNavIdx, setFocusedNavIdx] = useState(0);

  // Sync manual wallpaper setting
  useEffect(() => {
    setWallpaperIndex(settings.selectedWallpaperIndex || 0);
  }, [settings.selectedWallpaperIndex]);

  // Automatic 60-second backdrop rotation
  useEffect(() => {
    if (!settings.autoRotateWallpaper) return;
    const intervalMs = Math.max(15, settings.wallpaperIntervalSeconds || 60) * 1000;
    const timer = setInterval(() => {
      setWallpaperIndex((prev) => (prev + 1) % CINEMA_WALLPAPERS.length);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [settings.autoRotateWallpaper, settings.wallpaperIntervalSeconds]);

  // Live top clock & Wi-Fi online status
  useEffect(() => {
    const clockTimer = setInterval(() => setNow(new Date()), 1000);
    const goOnline = () => setOnline(true);
    const goOffline = () => setOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      clearInterval(clockTimer);
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  // TV Remote keyboard navigation for the vertical right-side menu
  useEffect(() => {
    const handleRemote = (e: KeyboardEvent) => {
      if (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
        return;
      }
      if (e.key === 'ArrowDown') {
        setFocusedNavIdx((i) => (i + 1) % RIGHT_NAV_ITEMS.length);
      } else if (e.key === 'ArrowUp') {
        setFocusedNavIdx((i) => (i - 1 + RIGHT_NAV_ITEMS.length) % RIGHT_NAV_ITEMS.length);
      } else if (e.key === 'Enter' && settings.tvRemoteMode) {
        const activeEl = document.activeElement;
        if (!activeEl || activeEl === document.body) {
          onNavigate(RIGHT_NAV_ITEMS[focusedNavIdx].id);
        }
      }
    };
    window.addEventListener('keydown', handleRemote);
    return () => window.removeEventListener('keydown', handleRemote);
  }, [focusedNavIdx, settings.tvRemoteMode, onNavigate]);

  const currentWallpaper = CINEMA_WALLPAPERS[wallpaperIndex % CINEMA_WALLPAPERS.length];

  const newFilms = films.filter((f) => f.isNew).slice(0, 8);
  const popularFilms = films.filter((f) => f.isPopular).slice(0, 8);
  const newSeries = series.filter((s) => s.isNew).slice(0, 8);
  const popularSeries = series.filter((s) => s.isPopular).slice(0, 8);
  const trendingMix = [
    ...films.filter((f) => f.isTrending).map((f) => ({ kind: 'film' as const, item: f })),
    ...series.filter((s) => s.isTrending).map((s) => ({ kind: 'series' as const, item: s })),
  ].slice(0, 10);

  const formattedTime = now.toLocaleTimeString(settings.language === 'ar' ? 'ar-DZ' : 'fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const renderPosterCard = (
    title: string,
    subtitle: string,
    poster: string | undefined,
    onClick: () => void
  ) => (
    <button
      type="button"
      onClick={onClick}
      className="group relative w-40 sm:w-44 shrink-0 text-left focus:outline-none cursor-pointer"
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-[#12121f] border border-white/10 group-hover:border-sky-400/80 transition-all duration-200 group-hover:-translate-y-1">
        {poster ? (
          <img
            src={poster}
            alt={title}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-violet-950 via-slate-900 to-emerald-950 p-3 text-center">
            <span className="font-display text-sm font-semibold text-amber-200">{title}</span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
        <div className="absolute bottom-2.5 inset-x-2.5">
          <p className="text-sm font-semibold text-white truncate">{title}</p>
          <p className="text-xs text-slate-300 truncate">{subtitle}</p>
        </div>
      </div>
    </button>
  );

  return (
    <div className="relative min-h-screen bg-[#07070c] text-white">
      {/* Fullscreen Hero with 60s Auto-Rotating Cinematic Wallpaper */}
      <section className="jardin-hero relative min-h-[92vh] flex flex-col justify-between overflow-hidden">
        {/* Background Layers — Jardin Majorelle cover + rotating photographic ambience */}
        <img
          src="/redesign/cover.webp"
          alt=""
          aria-hidden="true"
          decoding="async"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        />
        {CINEMA_WALLPAPERS.map((wp, idx) => (
          <img
            key={wp.id}
            src={wp.url}
            alt={wp.label}
            referrerPolicy="no-referrer"
            style={{
              mixBlendMode: 'luminosity',
              opacity: idx === wallpaperIndex % CINEMA_WALLPAPERS.length ? 0.10 : 0,
            }}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-1000"
          />
        ))}
        {/* Measured Scrims for Crisp Contrast */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070B26]/88 via-[#070B26]/28 to-[#070B26]/55" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070B26] via-transparent to-[#070B26]/55" />
        <div className="majorelle-grain pointer-events-none absolute inset-0" />

        {/* Clean Top HUD: Logo + Clock + Wi-Fi + Quick Actions */}
        <header className="relative z-10 flex items-center justify-between gap-6 px-6 md:px-12 pt-6 pb-4">
          <FarahLogo size="md" showTagline />

          <div className="flex items-center gap-5 md:gap-7">
            <div className="hidden sm:flex items-center gap-3 text-sm text-slate-200 tabular-nums">
              {online ? (
                <Wifi className="w-4 h-4 text-emerald-400" aria-label="Wi-Fi" />
              ) : (
                <WifiOff className="w-4 h-4 text-rose-400" aria-label="Offline" />
              )}
              <span className="font-semibold tracking-wide">{formattedTime}</span>
            </div>

            <button
              type="button"
              onClick={onOpenSubscriptions}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/10 text-xs font-medium text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <PlusCircle className="w-4 h-4 text-emerald-400" />
              <span>{t.nav.subscriptions}</span>
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              aria-label={t.nav.settings}
              className="p-2.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/10 text-slate-100 transition-colors cursor-pointer"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Middle Hero Area: Featured Spotlight (Left) + Vertical Navigation (Right) */}
        <div className="relative z-10 flex-1 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-10 px-6 md:px-12 py-8">
          {/* Left Area — Clean Subscription Status & Quick Actions without movie text overlay */}
          <div className="jardin-hero-copy max-w-xl space-y-5 mt-auto">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#F2A03D]/45 bg-[#14257E]/55 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.28em] text-[#FFD98A]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D9694A]" />
                Jardin Majorelle
              </span>
              <span className="h-px flex-1 bg-gradient-to-r from-[#F2A03D]/70 to-transparent" />
              <span className="hidden text-[10px] font-semibold uppercase tracking-[0.34em] text-[#F6EBD8]/45 sm:inline">
                FARAH 3D
              </span>
            </div>
            <div>
              <h1 className="font-display text-3xl md:text-4xl font-extrabold leading-tight text-[#F6EBD8]">
                Le grand soir commence ici<span className="text-[#F2A03D]">.</span>
              </h1>
              <p dir="rtl" className="mt-2 text-sm leading-relaxed text-[#E9DFCB]/80">
                ليل من السحر على أروقة ماجوريل — بث مباشر، أفلام ومسلسلات في مكان واحد.
              </p>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-300">
              <span className="font-medium text-amber-300">{t.home.activeSub}</span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-100">{activeSubscription.name}</span>
              <span aria-hidden="true">·</span>
              <span>
                {activeSubscription.daysRemaining !== null
                  ? `${activeSubscription.daysRemaining} ${t.home.daysLeft}`
                  : t.home.noExpiry}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('live')}
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-emerald-600 hover:from-violet-500 hover:to-emerald-500 text-sm font-semibold text-white shadow-lg shadow-violet-950/50 transition-all cursor-pointer whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{t.nav.live}</span>
              </button>

              <button
                type="button"
                onClick={onOpenSubscriptions}
                className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-sm font-medium text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                {t.home.manageSubs}
              </button>
            </div>
          </div>

          {/* Right Vertical Navigation Menu (Compact, Clear, Soft Blue Contour on Selection) */}
          <nav
            aria-label="Primary sections"
            className="jardin-nav w-full lg:w-64 flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0"
          >
            {RIGHT_NAV_ITEMS.map((item, idx) => {
              const isFocused = focusedNavIdx === idx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setFocusedNavIdx(idx)}
                  onFocus={() => setFocusedNavIdx(idx)}
                  onClick={() => onNavigate(item.id)}
                  className={`group flex min-h-12 items-center justify-between gap-3 px-4 py-3.5 rounded-xl text-sm font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                    isFocused
                      ? 'bg-[#0c1526]/75 text-white tv-focus-blue border border-sky-400/70'
                      : 'bg-black/35 text-slate-200 border border-transparent hover:bg-black/55 hover:text-white'
                  }`}
                >
                  <span>{t.nav[item.key]}</span>
                  <ChevronRight
                    className={`w-4 h-4 transition-transform ${
                      isFocused ? 'text-sky-400 translate-x-0.5' : 'text-slate-500'
                    }`}
                  />
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Subtle Hint */}
        <div className="relative z-10 px-6 md:px-12 pb-6 flex items-center justify-between text-xs text-slate-400">
          <span>{t.home.remoteHint}</span>
          <span className="hidden sm:inline">Nuit Majorelle — Cobalt &amp; Safran</span>
        </div>
      </section>

      {/* Scroll-Revealed Content Sections Below */}
      <div className="relative z-10 space-y-12 px-6 md:px-12 py-12 bg-[#07070c]">
        {/* Direct (Live TV Row) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-white">{t.home.direct}</h2>
            <button
              type="button"
              onClick={() => onNavigate('live')}
              className="text-xs font-medium text-sky-400 hover:text-sky-300 cursor-pointer"
            >
              {t.nav.live} →
            </button>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2 rokhou-scroll">
            {liveChannels.slice(0, 10).map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => onPlayChannel(ch)}
                className="group w-56 shrink-0 rounded-xl bg-[#10101a] border border-white/10 hover:border-sky-400/80 p-4 text-left transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-emerald-400">
                    {t.player.live}
                  </span>
                  <span className="text-xs text-slate-400 truncate">{ch.country.toUpperCase()}</span>
                </div>
                <p className="mt-2.5 text-sm font-semibold text-white truncate group-hover:text-sky-300">
                  {ch.name}
                </p>
                <p className="mt-1 text-xs text-slate-400 truncate">
                  {ch.epgCurrent?.title || ch.group}
                </p>
              </button>
            ))}
          </div>
        </section>

        {/* Nouveau Film */}
        {newFilms.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-white">{t.home.newFilms}</h2>
              <button
                type="button"
                onClick={() => onNavigate('films')}
                className="text-xs font-medium text-sky-400 hover:text-sky-300 cursor-pointer"
              >
                {t.nav.films} →
              </button>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-2 rokhou-scroll">
              {newFilms.map((film) =>
                renderPosterCard(film.title, `${film.year} · ${film.genre}`, film.poster, () =>
                  onOpenFilm(film)
                )
              )}
            </div>
          </section>
        )}

        {/* Nouvelle Série */}
        {newSeries.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-white">{t.home.newSeries}</h2>
              <button
                type="button"
                onClick={() => onNavigate('series')}
                className="text-xs font-medium text-sky-400 hover:text-sky-300 cursor-pointer"
              >
                {t.nav.series} →
              </button>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-2 rokhou-scroll">
              {newSeries.map((ser) =>
                renderPosterCard(ser.title, `${ser.year} · ${ser.genre}`, ser.poster, () =>
                  onOpenSeries(ser)
                )
              )}
            </div>
          </section>
        )}

        {/* Films Populaires */}
        {popularFilms.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-display text-xl font-semibold text-white">{t.home.popularFilms}</h2>
            <div className="flex gap-4 overflow-x-auto pb-2 rokhou-scroll">
              {popularFilms.map((film) =>
                renderPosterCard(film.title, `${film.year} · ${film.duration}`, film.poster, () =>
                  onOpenFilm(film)
                )
              )}
            </div>
          </section>
        )}

        {/* Séries Populaires */}
        {popularSeries.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-display text-xl font-semibold text-white">{t.home.popularSeries}</h2>
            <div className="flex gap-4 overflow-x-auto pb-2 rokhou-scroll">
              {popularSeries.map((ser) =>
                renderPosterCard(ser.title, `${Object.keys(ser.seasons).length} ${t.series.seasons}`, ser.poster, () =>
                  onOpenSeries(ser)
                )
              )}
            </div>
          </section>
        )}

        {/* Trending Now */}
        {trendingMix.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-display text-xl font-semibold text-white">{t.home.trendingNow}</h2>
            <div className="flex gap-4 overflow-x-auto pb-2 rokhou-scroll">
              {trendingMix.map((entry) =>
                entry.kind === 'film'
                  ? renderPosterCard(
                      entry.item.title,
                      `${entry.item.year} · ${entry.item.category}`,
                      entry.item.poster,
                      () => onOpenFilm(entry.item)
                    )
                  : renderPosterCard(
                      entry.item.title,
                      `${entry.item.year} · ${entry.item.category}`,
                      entry.item.poster,
                      () => onOpenSeries(entry.item)
                    )
              )}
            </div>
          </section>
        )}

        {/* Streaming Platforms — Functional Shortcuts */}
        <section className="space-y-4 pt-2 border-t border-white/10">
          <h2 className="font-display text-xl font-semibold text-white">
            {t.home.streamingPlatforms}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {STREAMING_PLATFORMS.map((platform) => (
              <button
                key={platform.id}
                type="button"
                onClick={() => onSelectPlatform(platform.id, platform.targetSection)}
                className="group flex items-center justify-center h-16 rounded-xl bg-[#10101b] border border-white/10 hover:border-sky-400/80 transition-all cursor-pointer px-4"
              >
                <span
                  className="font-display text-base font-bold tracking-tight transition-transform group-hover:scale-105 whitespace-nowrap"
                  style={{ color: platform.wordmarkColor }}
                >
                  {platform.name}
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
