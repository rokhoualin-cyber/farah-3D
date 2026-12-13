import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AppSettings,
  EpisodeItem,
  FilmItem,
  LiveChannel,
  NavSection,
  PlayerMediaItem,
  SeriesItem,
  StreamingPlatformId,
  Subscription,
  WatchProgress,
} from './types/iptv';
import { TRANSLATIONS } from './i18n/translations';
import {
  DEFAULT_DEMO_SUBSCRIPTION,
  STARTER_FILMS,
  STARTER_LIVE_CHANNELS,
  STARTER_SERIES,
  STARTER_SPORT_MATCHES,
} from './data/starterCatalog';
import {
  loadActiveSubId,
  loadFavorites,
  loadSettings,
  loadSubscriptions,
  loadWatchProgress,
  saveActiveSubId,
  saveFavorites,
  saveSettings,
  saveSubscriptions,
  saveWatchProgress,
} from './utils/iptvStorage';
import { syncSubscriptionFromBackend } from './utils/iptvClient';
import { IntroSplash } from './components/IntroSplash';
import { HomeView } from './components/HomeView';
import { SectionHeader } from './components/SectionHeader';
import { LiveTvView } from './components/LiveTvView';
import { FilmsView } from './components/FilmsView';
import { SeriesView } from './components/SeriesView';
import { SportView } from './components/SportView';
import { KidsView } from './components/KidsView';
import { VideoPlayer } from './components/VideoPlayer';
import { SubscriptionsModal } from './components/SubscriptionsModal';
import { SettingsModal } from './components/SettingsModal';
import { PinPromptModal } from './components/PinPromptModal';
import { PhonePairingPage } from './components/PhonePairingPage';

export default function App() {
  const isPhonePairingRoute =
    typeof window !== 'undefined' && window.location.pathname.startsWith('/pair');

  if (isPhonePairingRoute) {
    return <PhonePairingPage />;
  }

  return <FarahMainApp />;
}

function FarahMainApp() {

  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [showIntro, setShowIntro] = useState<boolean>(() => settings.showIntroOnStart);

  const [subscriptions, setSubscriptions] = useState<Subscription[]>(() => {
    const saved = loadSubscriptions();
    return saved.length > 0 ? saved : [DEFAULT_DEMO_SUBSCRIPTION];
  });

  const [activeSubId, setActiveSubId] = useState<string>(() => {
    const savedId = loadActiveSubId();
    const savedSubs = loadSubscriptions();
    if (savedId && savedSubs.some((s) => s.id === savedId)) return savedId;
    return savedSubs[0]?.id || DEFAULT_DEMO_SUBSCRIPTION.id;
  });

  // Per-subscription isolated playlist data so multiple subscriptions never mix
  const [playlistsBySub, setPlaylistsBySub] = useState<
    Record<
      string,
      {
        liveChannels: LiveChannel[];
        films: FilmItem[];
        series: SeriesItem[];
      }
    >
  >(() => ({
    [DEFAULT_DEMO_SUBSCRIPTION.id]: {
      liveChannels: STARTER_LIVE_CHANNELS,
      films: STARTER_FILMS,
      series: STARTER_SERIES,
    },
  }));

  const [favorites, setFavorites] = useState<string[]>(() => loadFavorites());
  const [watchProgress, setWatchProgress] = useState<Record<string, WatchProgress>>(() =>
    loadWatchProgress()
  );

  const [activeSection, setActiveSection] = useState<NavSection>('home');
  const [platformFilter, setPlatformFilter] = useState<StreamingPlatformId | null>(null);

  const [showSubscriptionsModal, setShowSubscriptionsModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  // Fullscreen Player state
  const [fullscreenMedia, setFullscreenMedia] = useState<{
    media: PlayerMediaItem;
    resumeSeconds?: number;
    channelPool?: LiveChannel[];
  } | null>(null);

  // Parental Control PIN prompt
  const [adultUnlocked, setAdultUnlocked] = useState(false);
  const [pinAction, setPinAction] = useState<
    null | { type: 'adult' | 'settings' | 'leaveKids'; nextSection?: NavSection }
  >(null);

  // Auto-Update notification banner
  const [appVersion, setAppVersion] = useState('2.4.0');
  const [updateBanner, setUpdateBanner] = useState<string | null>(null);

  const t = TRANSLATIONS[settings.language];

  // Apply HTML lang & RTL direction cleanly without mixed text
  useEffect(() => {
    document.documentElement.lang = settings.language;
    document.documentElement.dir = settings.language === 'ar' ? 'rtl' : 'ltr';
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveSubscriptions(subscriptions);
  }, [subscriptions]);

  useEffect(() => {
    saveActiveSubId(activeSubId);
  }, [activeSubId]);

  useEffect(() => {
    saveFavorites(favorites);
  }, [favorites]);

  useEffect(() => {
    saveWatchProgress(watchProgress);
  }, [watchProgress]);

  // Startup Version Check
  useEffect(() => {
    fetch('/api/version')
      .then((r) => r.json())
      .then((data) => {
        if (data.currentVersion) setAppVersion(data.currentVersion);
        if (data.updateAvailable && data.notification) {
          setUpdateBanner(`${data.notification} (v${data.latestVersion})`);
        }
      })
      .catch(() => {});
  }, []);

  // Sync active subscription on switch if it is an external Xtream/M3U/Stalker subscription
  const syncSubscription = useCallback(async (sub: Subscription) => {
    if (sub.type === 'demo') {
      setPlaylistsBySub((prev) => ({
        ...prev,
        [sub.id]: {
          liveChannels: STARTER_LIVE_CHANNELS,
          films: STARTER_FILMS,
          series: STARTER_SERIES,
        },
      }));
      return sub;
    }

    const { updatedSub, data } = await syncSubscriptionFromBackend(sub);
    setPlaylistsBySub((prev) => ({
      ...prev,
      [updatedSub.id]: data,
    }));
    setSubscriptions((prev) =>
      prev.map((s) => (s.id === updatedSub.id ? updatedSub : s))
    );
    return updatedSub;
  }, []);

  useEffect(() => {
    const active = subscriptions.find((s) => s.id === activeSubId);
    if (active && active.type !== 'demo' && !playlistsBySub[active.id]) {
      syncSubscription(active).catch((err) => {
        setSubscriptions((prev) =>
          prev.map((s) =>
            s.id === active.id
              ? {
                  ...s,
                  status: 'error',
                  errorMessage: err instanceof Error ? err.message : 'CONNECTION_ERROR',
                }
              : s
          )
        );
      });
    }
  }, [activeSubId, subscriptions, playlistsBySub, syncSubscription]);

  const activeSubscription = useMemo(
    () => subscriptions.find((s) => s.id === activeSubId) || subscriptions[0] || DEFAULT_DEMO_SUBSCRIPTION,
    [subscriptions, activeSubId]
  );

  const activePlaylist = useMemo(
    () =>
      playlistsBySub[activeSubscription.id] || {
        liveChannels: [],
        films: [],
        series: [],
      },
    [playlistsBySub, activeSubscription.id]
  );

  const handleToggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleNavigate = (next: NavSection) => {
    if (
      activeSection === 'kids' &&
      next !== 'kids' &&
      settings.parentalControl.enabled &&
      settings.parentalControl.lockKidsExit
    ) {
      setPinAction({ type: 'leaveKids', nextSection: next });
      return;
    }
    setActiveSection(next);
  };

  const handleOpenSettings = () => {
    if (settings.parentalControl.enabled && settings.parentalControl.lockSettings) {
      setPinAction({ type: 'settings' });
      return;
    }
    setShowSettingsModal(true);
  };

  const handleAddOrUpdateSubscription = async (sub: Subscription, isEdit: boolean) => {
    const { updatedSub, data } = await syncSubscriptionFromBackend(sub);
    setPlaylistsBySub((prev) => ({
      ...prev,
      [updatedSub.id]: data,
    }));
    setSubscriptions((prev) => {
      if (isEdit) {
        return prev.map((s) => (s.id === updatedSub.id ? updatedSub : s));
      }
      return [...prev, updatedSub];
    });
    setActiveSubId(updatedSub.id);
  };

  const handleDeleteSubscription = (id: string) => {
    setSubscriptions((prev) => {
      const next = prev.filter((s) => s.id !== id);
      if (next.length === 0) return [DEFAULT_DEMO_SUBSCRIPTION];
      if (activeSubId === id) {
        setActiveSubId(next[0].id);
      }
      return next;
    });
  };

  const handleRefreshSubscription = async (sub: Subscription) => {
    setSubscriptions((prev) =>
      prev.map((s) => (s.id === sub.id ? { ...s, status: 'checking' } : s))
    );
    try {
      await syncSubscription(sub);
    } catch (err) {
      setSubscriptions((prev) =>
        prev.map((s) =>
          s.id === sub.id
            ? {
                ...s,
                status: 'error',
                errorMessage: err instanceof Error ? err.message : 'REFRESH_FAILED',
              }
            : s
        )
      );
    }
  };

  const handleSaveProgress = (media: PlayerMediaItem, seconds: number, duration: number) => {
    if (media.kind === 'live' || duration <= 0) return;
    const vodKind: 'film' | 'episode' = media.kind;
    setWatchProgress((prev) => ({
      ...prev,
      [media.id]: {
        itemId: media.id,
        kind: vodKind,
        title: media.title,
        subtitle: media.subtitle,
        positionSeconds: seconds,
        durationSeconds: duration,
        updatedAt: new Date().toISOString(),
        episodeId: media.episode?.id,
        seriesId: media.series?.id,
      },
    }));
  };

  const getNextEpisodeForMedia = (media: PlayerMediaItem): EpisodeItem | null => {
    if (media.kind !== 'episode' || !media.series || !media.episode) return null;
    const seasonEps = media.series.seasons[media.episode.seasonNumber] || [];
    const idx = seasonEps.findIndex((e) => e.id === media.episode?.id);
    if (idx >= 0 && idx + 1 < seasonEps.length) {
      return seasonEps[idx + 1];
    }
    const nextSeason = media.series.seasons[media.episode.seasonNumber + 1];
    return nextSeason?.[0] || null;
  };

  const zapFullscreenChannel = (delta: number) => {
    if (!fullscreenMedia || !fullscreenMedia.channelPool?.length) return;
    const pool = fullscreenMedia.channelPool;
    const idx = pool.findIndex((c) => c.id === fullscreenMedia.media.id);
    const next = pool[(idx + delta + pool.length) % pool.length];
    if (!next) return;
    setFullscreenMedia({
      media: {
        id: next.id,
        kind: 'live',
        title: next.name,
        subtitle: next.epgCurrent?.title || next.group,
        streamUrl: next.streamUrl,
        channel: next,
      },
      channelPool: pool,
    });
  };

  return (
    <div className="min-h-screen bg-[#07070c] text-white">
      {/* 7-Second Intro Splash */}
      {showIntro && (
        <IntroSplash skipLabel={t.skipIntro} onFinish={() => setShowIntro(false)} />
      )}

      {/* Non-intrusive Auto-Update Notification Bar */}
      {updateBanner && !showIntro && (
        <div className="bg-gradient-to-r from-violet-900/90 via-indigo-900/90 to-emerald-900/90 border-b border-white/15 px-6 py-2.5 flex items-center justify-between gap-4 text-xs">
          <span className="font-medium text-amber-200">{updateBanner}</span>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setUpdateBanner(null);
                handleOpenSettings();
              }}
              className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold cursor-pointer"
            >
              {t.settings.downloadInstall}
            </button>
            <button
              type="button"
              onClick={() => setUpdateBanner(null)}
              className="text-slate-300 hover:text-white cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Main Content Routing */}
      {activeSection === 'home' ? (
        <HomeView
          t={t}
          settings={settings}
          activeSubscription={activeSubscription}
          liveChannels={activePlaylist.liveChannels.filter(
            (c) => !(c.isAdult && settings.parentalControl.enabled && settings.parentalControl.blockAdultChannels && !adultUnlocked)
          )}
          films={activePlaylist.films}
          series={activePlaylist.series}
          onNavigate={handleNavigate}
          onOpenSubscriptions={() => setShowSubscriptionsModal(true)}
          onOpenSettings={handleOpenSettings}
          onPlayChannel={(ch) =>
            setFullscreenMedia({
              media: {
                id: ch.id,
                kind: 'live',
                title: ch.name,
                subtitle: ch.epgCurrent?.title || ch.group,
                streamUrl: ch.streamUrl,
                channel: ch,
              },
              channelPool: activePlaylist.liveChannels.filter((c) => !c.isAdult),
            })
          }
          onOpenFilm={(film) =>
            setFullscreenMedia({
              media: {
                id: film.id,
                kind: 'film',
                title: film.title,
                subtitle: `${film.year} · ${film.genre}`,
                streamUrl: film.streamUrl,
                poster: film.poster,
                film,
                audioTracks: film.audioTracks,
                subtitles: film.subtitles,
              },
              resumeSeconds: watchProgress[film.id]?.positionSeconds || 0,
            })
          }
          onOpenSeries={(ser) => {
            const firstSeason = Number(Object.keys(ser.seasons)[0] || 1);
            const firstEp = ser.seasons[firstSeason]?.[0];
            if (!firstEp) {
              setActiveSection('series');
              return;
            }
            setFullscreenMedia({
              media: {
                id: firstEp.id,
                kind: 'episode',
                title: `${ser.title} — S${firstEp.seasonNumber}E${firstEp.episodeNumber}`,
                subtitle: firstEp.title,
                streamUrl: firstEp.streamUrl,
                poster: ser.poster,
                series: ser,
                episode: firstEp,
              },
              resumeSeconds: watchProgress[firstEp.id]?.positionSeconds || 0,
            });
          }}
          onSelectPlatform={(platformId, targetSection) => {
            setPlatformFilter(platformId);
            setActiveSection(targetSection);
          }}
        />
      ) : (
        <>
          <SectionHeader
            t={t}
            activeSection={activeSection}
            onNavigate={handleNavigate}
            onOpenSettings={handleOpenSettings}
            onBackHome={() => handleNavigate('home')}
          />

          {activeSection === 'live' && (
            <LiveTvView
              t={t}
              language={settings.language}
              settings={settings}
              activeSubscription={activeSubscription}
              channels={activePlaylist.liveChannels}
              favorites={favorites}
              adultUnlocked={adultUnlocked}
              onToggleFavorite={handleToggleFavorite}
              onRequestAdultUnlock={() => setPinAction({ type: 'adult' })}
              onReloadPlaylist={() => handleRefreshSubscription(activeSubscription)}
              onOpenFullscreenPlayer={(media, channelPool) =>
                setFullscreenMedia({ media, channelPool })
              }
            />
          )}

          {activeSection === 'films' && (
            <FilmsView
              t={t}
              language={settings.language}
              films={activePlaylist.films}
              favorites={favorites}
              watchProgress={watchProgress}
              initialPlatformFilter={platformFilter}
              onClearPlatformFilter={() => setPlatformFilter(null)}
              onToggleFavorite={handleToggleFavorite}
              onPlayFilm={(media, resumeSeconds) =>
                setFullscreenMedia({ media, resumeSeconds })
              }
            />
          )}

          {activeSection === 'series' && (
            <SeriesView
              t={t}
              seriesList={activePlaylist.series}
              favorites={favorites}
              watchProgress={watchProgress}
              initialPlatformFilter={platformFilter}
              onClearPlatformFilter={() => setPlatformFilter(null)}
              onToggleFavorite={handleToggleFavorite}
              onPlayEpisode={(media, _ser, _ep, resumeSeconds) =>
                setFullscreenMedia({ media, resumeSeconds })
              }
            />
          )}

          {activeSection === 'sport' && (
            <SportView
              t={t}
              settings={settings}
              channels={activePlaylist.liveChannels}
              matches={STARTER_SPORT_MATCHES}
              onOpenFullscreenPlayer={(media, channelPool) =>
                setFullscreenMedia({ media, channelPool })
              }
            />
          )}

          {activeSection === 'kids' && (
            <KidsView
              t={t}
              channels={activePlaylist.liveChannels}
              films={activePlaylist.films}
              seriesList={activePlaylist.series}
              parentalActive={settings.parentalControl.enabled}
              onPlayChannel={(ch, list) =>
                setFullscreenMedia({
                  media: {
                    id: ch.id,
                    kind: 'live',
                    title: ch.name,
                    subtitle: ch.group,
                    streamUrl: ch.streamUrl,
                    channel: ch,
                  },
                  channelPool: list,
                })
              }
              onPlayFilm={(film) =>
                setFullscreenMedia({
                  media: {
                    id: film.id,
                    kind: 'film',
                    title: film.title,
                    subtitle: `${film.year} · ${film.genre}`,
                    streamUrl: film.streamUrl,
                    poster: film.poster,
                    film,
                  },
                  resumeSeconds: watchProgress[film.id]?.positionSeconds || 0,
                })
              }
              onPlaySeriesFirstEp={(ser) => {
                const sNum = Number(Object.keys(ser.seasons)[0] || 1);
                const ep = ser.seasons[sNum]?.[0];
                if (!ep) return;
                setFullscreenMedia({
                  media: {
                    id: ep.id,
                    kind: 'episode',
                    title: `${ser.title} — S${ep.seasonNumber}E${ep.episodeNumber}`,
                    subtitle: ep.title,
                    streamUrl: ep.streamUrl,
                    poster: ser.poster,
                    series: ser,
                    episode: ep,
                  },
                });
              }}
            />
          )}
        </>
      )}

      {/* Fullscreen Video Player Overlay */}
      {fullscreenMedia && (
        <div className="fixed inset-0 z-50 bg-black">
          {(() => {
            const nextEp = getNextEpisodeForMedia(fullscreenMedia.media);
            return (
              <VideoPlayer
                media={fullscreenMedia.media}
                settings={settings}
                t={t}
                initialTimeSeconds={fullscreenMedia.resumeSeconds || 0}
                onClose={() => setFullscreenMedia(null)}
                onPrevChannel={
                  fullscreenMedia.channelPool?.length
                    ? () => zapFullscreenChannel(-1)
                    : undefined
                }
                onNextChannel={
                  fullscreenMedia.channelPool?.length
                    ? () => zapFullscreenChannel(1)
                    : undefined
                }
                onProgress={(sec, dur) =>
                  handleSaveProgress(fullscreenMedia.media, sec, dur)
                }
                nextEpisodeTitle={
                  nextEp
                    ? `S${nextEp.seasonNumber}E${nextEp.episodeNumber} · ${nextEp.title}`
                    : undefined
                }
                onPlayNextEpisode={
                  nextEp && fullscreenMedia.media.series
                    ? () => {
                        const ser = fullscreenMedia.media.series!;
                        setFullscreenMedia({
                          media: {
                            id: nextEp.id,
                            kind: 'episode',
                            title: `${ser.title} — S${nextEp.seasonNumber}E${nextEp.episodeNumber}`,
                            subtitle: nextEp.title,
                            streamUrl: nextEp.streamUrl,
                            poster: ser.poster,
                            series: ser,
                            episode: nextEp,
                          },
                        });
                      }
                    : undefined
                }
              />
            );
          })()}
        </div>
      )}

      {/* Subscription & QR Pairing Modal */}
      {showSubscriptionsModal && (
        <SubscriptionsModal
          t={t}
          subscriptions={subscriptions}
          activeSubId={activeSubId}
          onSelectSubscription={(id) => {
            setActiveSubId(id);
            setShowSubscriptionsModal(false);
          }}
          onAddOrUpdateSubscription={handleAddOrUpdateSubscription}
          onDeleteSubscription={handleDeleteSubscription}
          onRefreshSubscription={handleRefreshSubscription}
          onClose={() => setShowSubscriptionsModal(false)}
        />
      )}

      {/* Settings Modal */}
      {showSettingsModal && (
        <SettingsModal
          t={t}
          settings={settings}
          appVersion={appVersion}
          onUpdateSettings={setSettings}
          onOpenSubscriptions={() => setShowSubscriptionsModal(true)}
          onReplayIntro={() => setShowIntro(true)}
          onVersionInstalled={(ver) => {
            setAppVersion(ver);
            setUpdateBanner(null);
          }}
          onClose={() => setShowSettingsModal(false)}
        />
      )}

      {/* Parental Control PIN Modal */}
      {pinAction && (
        <PinPromptModal
          t={t}
          expectedPin={settings.parentalControl.pinHash}
          onCancel={() => setPinAction(null)}
          onSuccess={() => {
            if (pinAction.type === 'adult') {
              setAdultUnlocked(true);
            } else if (pinAction.type === 'settings') {
              setShowSettingsModal(true);
            } else if (pinAction.type === 'leaveKids' && pinAction.nextSection) {
              setActiveSection(pinAction.nextSection);
            }
            setPinAction(null);
          }}
        />
      )}
    </div>
  );
}
