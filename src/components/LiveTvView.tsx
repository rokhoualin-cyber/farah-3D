import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Lock,
  Maximize2,
  RefreshCw,
  Search,
  Tv,
} from 'lucide-react';
import {
  AppLanguage,
  AppSettings,
  LiveChannel,
  PlayerMediaItem,
  Subscription,
} from '../types/iptv';
import { Translations } from '../i18n/translations';
import { COUNTRY_CATALOG, getCountryMeta } from '../utils/countryUtils';
import { fetchXtreamChannelEpg } from '../utils/iptvClient';
import { VideoPlayer } from './VideoPlayer';

interface LiveTvViewProps {
  t: Translations;
  language: AppLanguage;
  settings: AppSettings;
  activeSubscription: Subscription;
  channels: LiveChannel[];
  favorites: string[];
  adultUnlocked: boolean;
  onToggleFavorite: (id: string) => void;
  onRequestAdultUnlock: () => void;
  onReloadPlaylist: () => void;
  onOpenFullscreenPlayer: (media: PlayerMediaItem, channelList: LiveChannel[]) => void;
}

export const LiveTvView: React.FC<LiveTvViewProps> = ({
  t,
  language,
  settings,
  activeSubscription,
  channels,
  favorites,
  adultUnlocked,
  onToggleFavorite,
  onRequestAdultUnlock,
  onReloadPlaylist,
  onOpenFullscreenPlayer,
}) => {
  const [selectedCountry, setSelectedCountry] = useState<string>('all');
  const [selectedBouquet, setSelectedBouquet] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [sortMode, setSortMode] = useState<'default' | 'az' | 'fav'>('default');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [previewChannel, setPreviewChannel] = useState<LiveChannel | null>(
    channels.find((c) => !c.isAdult) || null
  );
  const [liveEpgMap, setLiveEpgMap] = useState<
    Record<string, { current?: LiveChannel['epgCurrent']; next?: LiveChannel['epgNext'] }>
  >({});

  const availableCountries = useMemo(() => {
    const counts = new Map<string, number>();
    for (const ch of channels) {
      counts.set(ch.country, (counts.get(ch.country) || 0) + 1);
    }
    return COUNTRY_CATALOG.filter((c) => (counts.get(c.id) || 0) > 0).map((c) => ({
      ...c,
      count: counts.get(c.id) || 0,
    }));
  }, [channels]);

  const availableBouquets = useMemo(() => {
    const set = new Set<string>();
    for (const ch of channels) {
      if (selectedCountry === 'all' || ch.country === selectedCountry) {
        set.add(ch.group);
      }
    }
    return Array.from(set).sort();
  }, [channels, selectedCountry]);

  const filteredChannels = useMemo(() => {
    let list = channels.filter((ch) => {
      if (selectedCountry !== 'all' && ch.country !== selectedCountry) return false;
      if (selectedBouquet !== 'all' && ch.group !== selectedBouquet) return false;
      if (onlyFavorites && !favorites.includes(ch.id)) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        if (!ch.name.toLowerCase().includes(q) && !ch.group.toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });

    if (sortMode === 'az') {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortMode === 'fav') {
      list = [...list].sort((a, b) => {
        const af = favorites.includes(a.id) ? 0 : 1;
        const bf = favorites.includes(b.id) ? 0 : 1;
        return af - bf;
      });
    }
    return list;
  }, [channels, selectedCountry, selectedBouquet, onlyFavorites, favorites, search, sortMode]);

  const countryLabel = (id: string) => {
    const meta = getCountryMeta(id);
    return language === 'ar' ? meta.labelAr : language === 'en' ? meta.labelEn : meta.labelFr;
  };

  const selectedCountryMeta = selectedCountry !== 'all' ? getCountryMeta(selectedCountry) : null;

  const isLockedAdult = (ch: LiveChannel) =>
    Boolean(ch.isAdult && settings.parentalControl.enabled && settings.parentalControl.blockAdultChannels && !adultUnlocked);

  const handleChannelClick = async (ch: LiveChannel) => {
    if (isLockedAdult(ch)) {
      onRequestAdultUnlock();
      return;
    }

    if (previewChannel?.id === ch.id) {
      // Second click expands to Fullscreen!
      onOpenFullscreenPlayer(
        {
          id: ch.id,
          kind: 'live',
          title: ch.name,
          subtitle: liveEpgMap[ch.id]?.current?.title || ch.epgCurrent?.title || ch.group,
          streamUrl: ch.streamUrl,
          channel: ch,
        },
        filteredChannels.filter((c) => !isLockedAdult(c))
      );
      return;
    }

    setPreviewChannel(ch);

    // Fetch real EPG if Xtream subscription
    if (ch.streamId && activeSubscription.type === 'xtream' && !liveEpgMap[ch.id]) {
      const epg = await fetchXtreamChannelEpg(activeSubscription, ch.streamId);
      if (epg.current || epg.next) {
        setLiveEpgMap((prev) => ({ ...prev, [ch.id]: epg }));
      }
    }
  };

  const zapRelative = (delta: number) => {
    const playable = filteredChannels.filter((c) => !isLockedAdult(c));
    if (playable.length === 0) return;
    const idx = previewChannel ? playable.findIndex((c) => c.id === previewChannel.id) : 0;
    const nextIdx = (idx + delta + playable.length) % playable.length;
    setPreviewChannel(playable[nextIdx]);
  };

  const activeEpg = previewChannel
    ? liveEpgMap[previewChannel.id] || {
        current: previewChannel.epgCurrent,
        next: previewChannel.epgNext,
      }
    : {};

  return (
    <div className="min-h-[calc(100vh-64px)] px-6 md:px-10 py-6 space-y-6">
      {/* Top Toolbar: Search, Sort, Favorites, Reload */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold text-white">{t.live.title}</h1>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.live.searchPlaceholder}
              className="pl-9 pr-4 py-2 rounded-lg bg-[#11111d] border border-white/10 focus:border-sky-400 focus:outline-none text-sm text-white w-56"
            />
          </div>

          <button
            type="button"
            onClick={() => setOnlyFavorites((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              onlyFavorites
                ? 'bg-rose-600/25 border border-rose-400/60 text-rose-200'
                : 'bg-[#11111d] border border-white/10 text-slate-300 hover:text-white'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-current' : ''}`} />
            <span>{t.live.favorites}</span>
          </button>

          <select
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as 'default' | 'az' | 'fav')}
            className="px-3 py-2 rounded-lg bg-[#11111d] border border-white/10 text-xs text-slate-200 focus:outline-none"
          >
            <option value="default">{t.live.sortDefault}</option>
            <option value="az">{t.live.sortAz}</option>
            <option value="fav">{t.live.sortFav}</option>
          </select>

          <button
            type="button"
            onClick={onReloadPlaylist}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#11111d] border border-white/10 hover:border-emerald-400/60 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
            <span>{t.live.reload}</span>
          </button>
        </div>
      </div>

      {/* Country Selector Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 rokhou-scroll">
        <button
          type="button"
          onClick={() => {
            setSelectedCountry('all');
            setSelectedBouquet('all');
          }}
          className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            selectedCountry === 'all'
              ? 'bg-violet-600 text-white'
              : 'bg-[#11111d] text-slate-300 hover:text-white border border-white/10'
          }`}
        >
          {t.live.allCountries} ({channels.length})
        </button>
        {availableCountries.map((country) => (
          <button
            key={country.id}
            type="button"
            onClick={() => {
              setSelectedCountry(country.id);
              setSelectedBouquet('all');
            }}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              selectedCountry === country.id
                ? 'bg-sky-500/25 text-white border border-sky-400/80'
                : 'bg-[#11111d] text-slate-300 hover:text-white border border-white/10'
            }`}
          >
            {countryLabel(country.id)} ({country.count})
          </button>
        ))}
      </div>

      {/* Country Banner when a specific country is chosen */}
      {selectedCountryMeta && (
        <div
          className={`rounded-xl bg-gradient-to-r ${selectedCountryMeta.gradient} border border-white/10 px-6 py-4 flex items-center justify-between`}
        >
          <div>
            <p className="text-xs uppercase tracking-widest text-slate-300">
              {selectedCountryMeta.code} · {t.live.bouquets}
            </p>
            <h2 className="font-display text-xl font-bold text-white mt-0.5">
              {countryLabel(selectedCountryMeta.id)}
            </h2>
          </div>
          <span className="text-xs font-medium text-slate-200 tabular-nums">
            {filteredChannels.length} {t.subscriptions.channelsCount}
          </span>
        </div>
      )}

      {/* Main Split: Bouquets & Channels (Left) + Preview Player & EPG (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Bouquets + Channel List */}
        <div className="lg:col-span-7 space-y-4">
          {/* Bouquets Filter */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 rokhou-scroll">
            <button
              type="button"
              onClick={() => setSelectedBouquet('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 ${
                selectedBouquet === 'all'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[#11111d] text-slate-300 border border-white/10'
              }`}
            >
              {t.live.allBouquets}
            </button>
            {availableBouquets.map((bq) => (
              <button
                key={bq}
                type="button"
                onClick={() => setSelectedBouquet(bq)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 ${
                  selectedBouquet === bq
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#11111d] text-slate-300 border border-white/10 hover:text-white'
                }`}
              >
                {bq}
              </button>
            ))}
          </div>

          <p className="text-xs text-slate-400">{t.live.previewHint}</p>

          {filteredChannels.length === 0 ? (
            <div className="rounded-xl bg-[#10101a] border border-white/10 p-8 text-center text-sm text-slate-400">
              {t.live.noChannels}
            </div>
          ) : (
            <div className="space-y-2 max-h-[62vh] overflow-y-auto pr-1 rokhou-scroll">
              {filteredChannels.map((ch) => {
                const isSelected = previewChannel?.id === ch.id;
                const locked = isLockedAdult(ch);
                const isFav = favorites.includes(ch.id);

                return (
                  <div
                    key={ch.id}
                    className={`flex items-center justify-between gap-3 rounded-xl px-4 py-3 border transition-all ${
                      isSelected
                        ? 'bg-[#11192e] border-sky-400/80'
                        : 'bg-[#10101a] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleChannelClick(ch)}
                      className="flex items-center gap-3.5 min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <div className="w-11 h-11 rounded-lg bg-black/40 border border-white/10 flex items-center justify-center shrink-0 overflow-hidden">
                        {ch.logo ? (
                          <img
                            src={ch.logo}
                            alt={ch.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-contain p-1"
                          />
                        ) : (
                          <Tv className="w-5 h-5 text-violet-400" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-white truncate">
                            {ch.name}
                          </span>
                          {locked && <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                        </div>
                        <p className="text-xs text-slate-400 truncate">
                          {locked
                            ? t.live.adultLocked
                            : ch.epgCurrent?.title || ch.group}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(ch.id)}
                        className={`p-2 rounded-lg transition-colors cursor-pointer ${
                          isFav ? 'text-rose-400 bg-rose-500/10' : 'text-slate-400 hover:text-white'
                        }`}
                        aria-label={t.live.favorites}
                      >
                        <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                      </button>

                      {isSelected && !locked && (
                        <button
                          type="button"
                          onClick={() =>
                            onOpenFullscreenPlayer(
                              {
                                id: ch.id,
                                kind: 'live',
                                title: ch.name,
                                subtitle: activeEpg.current?.title || ch.group,
                                streamUrl: ch.streamUrl,
                                channel: ch,
                              },
                              filteredChannels.filter((c) => !isLockedAdult(c))
                            )
                          }
                          className="p-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white cursor-pointer"
                          title={t.live.fullscreen}
                        >
                          <Maximize2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Preview Window + EPG */}
        <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">
          {previewChannel && !isLockedAdult(previewChannel) ? (
            <>
              <VideoPlayer
                media={{
                  id: previewChannel.id,
                  kind: 'live',
                  title: previewChannel.name,
                  subtitle: activeEpg.current?.title || previewChannel.group,
                  streamUrl: previewChannel.streamUrl,
                  channel: previewChannel,
                }}
                settings={settings}
                t={t}
                isPreview
                onPrevChannel={() => zapRelative(-1)}
                onNextChannel={() => zapRelative(1)}
                onExpandFullscreen={() =>
                  onOpenFullscreenPlayer(
                    {
                      id: previewChannel.id,
                      kind: 'live',
                      title: previewChannel.name,
                      subtitle: activeEpg.current?.title || previewChannel.group,
                      streamUrl: previewChannel.streamUrl,
                      channel: previewChannel,
                    },
                    filteredChannels.filter((c) => !isLockedAdult(c))
                  )
                }
              />

              {/* Zapping Bar + EPG Details */}
              <div className="rounded-xl bg-[#10101a] border border-white/10 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => zapRelative(-1)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-white cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>{t.live.prevChannel}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => zapRelative(1)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-white cursor-pointer"
                  >
                    <span>{t.live.nextChannel}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="pt-2 border-t border-white/10 space-y-2">
                  {activeEpg.current ? (
                    <>
                      <div>
                        <p className="text-xs text-emerald-400 font-medium">
                          {t.live.nowPlaying} · {activeEpg.current.start} – {activeEpg.current.end}
                        </p>
                        <p className="text-sm font-semibold text-white">
                          {activeEpg.current.title}
                        </p>
                      </div>
                      {activeEpg.next && (
                        <div className="pt-1">
                          <p className="text-xs text-slate-400">
                            {t.live.upNext} · {activeEpg.next.start} – {activeEpg.next.end}
                          </p>
                          <p className="text-xs font-medium text-slate-200">
                            {activeEpg.next.title}
                          </p>
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="text-xs text-slate-400">{t.live.noEpg}</p>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="aspect-video rounded-xl bg-[#10101a] border border-white/10 flex flex-col items-center justify-center p-6 text-center gap-3">
              <Lock className="w-8 h-8 text-amber-400" />
              <p className="text-sm text-slate-300">{t.live.adultLocked}</p>
              <button
                type="button"
                onClick={onRequestAdultUnlock}
                className="px-4 py-2 rounded-lg bg-violet-600 text-xs font-medium text-white cursor-pointer"
              >
                {t.live.unlockAdult}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
