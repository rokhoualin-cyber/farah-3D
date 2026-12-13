import React, { useMemo, useState } from 'react';
import { Heart, Play, RotateCcw, Search, X } from 'lucide-react';
import {
  EpisodeItem,
  PlayerMediaItem,
  SeriesItem,
  StreamingPlatformId,
  WatchProgress,
} from '../types/iptv';
import { Translations } from '../i18n/translations';

interface SeriesViewProps {
  t: Translations;
  seriesList: SeriesItem[];
  favorites: string[];
  watchProgress: Record<string, WatchProgress>;
  initialPlatformFilter?: StreamingPlatformId | null;
  onClearPlatformFilter?: () => void;
  onToggleFavorite: (id: string) => void;
  onPlayEpisode: (
    media: PlayerMediaItem,
    series: SeriesItem,
    episode: EpisodeItem,
    resumeSeconds?: number
  ) => void;
}

export const SeriesView: React.FC<SeriesViewProps> = ({
  t,
  seriesList,
  favorites,
  watchProgress,
  initialPlatformFilter,
  onClearPlatformFilter,
  onToggleFavorite,
  onPlayEpisode,
}) => {
  const [search, setSearch] = useState('');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [selectedSeries, setSelectedSeries] = useState<SeriesItem | null>(null);
  const [selectedSeason, setSelectedSeason] = useState<number>(1);

  const filtered = useMemo(() => {
    return seriesList.filter((s) => {
      if (initialPlatformFilter && s.platformTag && s.platformTag !== initialPlatformFilter) {
        return false;
      }
      if (onlyFavorites && !favorites.includes(s.id)) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        if (!s.title.toLowerCase().includes(q) && !s.genre.toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [seriesList, initialPlatformFilter, onlyFavorites, favorites, search]);

  const openSeriesDetails = (ser: SeriesItem) => {
    const seasonNums = Object.keys(ser.seasons).map(Number).sort((a, b) => a - b);
    setSelectedSeason(seasonNums[0] || 1);
    setSelectedSeries(ser);
  };

  const getLastWatchedForSeries = (ser: SeriesItem): { ep: EpisodeItem; pos: number } | null => {
    let latest: { ep: EpisodeItem; pos: number; ts: number } | null = null;
    for (const sNum of Object.keys(ser.seasons)) {
      for (const ep of ser.seasons[Number(sNum)] || []) {
        const prog = watchProgress[ep.id];
        if (prog && prog.positionSeconds > 4) {
          const ts = Date.parse(prog.updatedAt) || 0;
          if (!latest || ts > latest.ts) {
            latest = { ep, pos: prog.positionSeconds, ts };
          }
        }
      }
    }
    return latest ? { ep: latest.ep, pos: latest.pos } : null;
  };

  return (
    <div className="min-h-[calc(100vh-64px)] px-6 md:px-10 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="font-display text-2xl font-bold text-white">{t.series.title}</h1>
          {initialPlatformFilter && (
            <button
              type="button"
              onClick={onClearPlatformFilter}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-violet-600/30 border border-violet-400/50 text-xs text-violet-200 cursor-pointer"
            >
              <span className="uppercase">{initialPlatformFilter}</span>
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.series.searchPlaceholder}
              className="pl-9 pr-4 py-2 rounded-lg bg-[#11111d] border border-white/10 focus:border-sky-400 focus:outline-none text-sm text-white w-56"
            />
          </div>

          <button
            type="button"
            onClick={() => setOnlyFavorites((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium cursor-pointer ${
              onlyFavorites
                ? 'bg-rose-600/25 border border-rose-400/60 text-rose-200'
                : 'bg-[#11111d] border border-white/10 text-slate-300 hover:text-white'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-current' : ''}`} />
            <span>{t.films.favorites}</span>
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl bg-[#10101a] border border-white/10 p-10 text-center text-sm text-slate-400">
          {t.series.noSeries}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {filtered.map((ser) => (
            <button
              key={ser.id}
              type="button"
              onClick={() => openSeriesDetails(ser)}
              className="group text-left focus:outline-none cursor-pointer"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-[#11111d] border border-white/10 group-hover:border-sky-400/80 transition-all group-hover:-translate-y-1">
                {ser.poster ? (
                  <img
                    src={ser.poster}
                    alt={ser.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-violet-950 to-emerald-950 p-3 text-center">
                    <span className="font-display text-sm font-semibold text-amber-200">
                      {ser.title}
                    </span>
                  </div>
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                <div className="absolute bottom-2.5 inset-x-2.5">
                  <p className="text-sm font-semibold text-white truncate">{ser.title}</p>
                  <p className="text-xs text-slate-300 truncate">
                    {Object.keys(ser.seasons).length} {t.series.seasons} · {ser.year}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Series Seasons & Episodes Modal */}
      {selectedSeries && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-3xl max-h-[88vh] flex flex-col rounded-2xl bg-[#0e0e18] border border-white/15 overflow-hidden shadow-2xl">
            <div className="flex items-start justify-between gap-4 p-6 border-b border-white/10">
              <div className="space-y-1.5 pr-6">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span>{selectedSeries.year}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedSeries.genre}</span>
                </div>
                <h2 className="font-display text-2xl font-bold text-white">
                  {selectedSeries.title}
                </h2>
                <p className="text-sm text-slate-300">{selectedSeries.synopsis}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleFavorite(selectedSeries.id)}
                  className={`p-2.5 rounded-lg border cursor-pointer ${
                    favorites.includes(selectedSeries.id)
                      ? 'bg-rose-600/20 border-rose-400/60 text-rose-200'
                      : 'bg-white/5 border-white/15 text-slate-300'
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 ${favorites.includes(selectedSeries.id) ? 'fill-current' : ''}`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedSeries(null)}
                  className="p-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto rokhou-scroll space-y-5">
              {/* Continue Last Episode Button */}
              {(() => {
                const last = getLastWatchedForSeries(selectedSeries);
                if (!last) return null;
                return (
                  <button
                    type="button"
                    onClick={() => {
                      const ser = selectedSeries;
                      setSelectedSeries(null);
                      onPlayEpisode(
                        {
                          id: last.ep.id,
                          kind: 'episode',
                          title: `${ser.title} — S${last.ep.seasonNumber}E${last.ep.episodeNumber}`,
                          subtitle: last.ep.title,
                          streamUrl: last.ep.streamUrl,
                          poster: ser.poster,
                          series: ser,
                          episode: last.ep,
                        },
                        ser,
                        last.ep,
                        last.pos
                      );
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>
                      {t.series.continueWatching}: S{last.ep.seasonNumber}E{last.ep.episodeNumber}
                    </span>
                  </button>
                );
              })()}

              {/* Season Tabs */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {Object.keys(selectedSeries.seasons)
                  .map(Number)
                  .sort((a, b) => a - b)
                  .map((sNum) => (
                    <button
                      key={sNum}
                      type="button"
                      onClick={() => setSelectedSeason(sNum)}
                      className={`px-4 py-2 rounded-lg text-xs font-medium cursor-pointer whitespace-nowrap ${
                        selectedSeason === sNum
                          ? 'bg-violet-600 text-white'
                          : 'bg-white/5 text-slate-300 border border-white/10 hover:text-white'
                      }`}
                    >
                      {t.series.season} {sNum}
                    </button>
                  ))}
              </div>

              {/* Episodes List */}
              <div className="space-y-3">
                {(selectedSeries.seasons[selectedSeason] || []).map((ep) => {
                  const prog = watchProgress[ep.id];
                  const pct =
                    prog && prog.durationSeconds > 0
                      ? Math.min(100, Math.round((prog.positionSeconds / prog.durationSeconds) * 100))
                      : 0;

                  return (
                    <div
                      key={ep.id}
                      className="flex items-center justify-between gap-4 rounded-xl bg-[#131320] border border-white/10 p-4 hover:border-sky-400/60 transition-colors"
                    >
                      <div className="min-w-0 space-y-1 flex-1">
                        <div className="flex items-center gap-2 text-xs text-slate-400 tabular-nums">
                          <span className="font-semibold text-amber-300">
                            {t.series.episode} {ep.episodeNumber}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{ep.duration}</span>
                        </div>
                        <p className="text-sm font-semibold text-white truncate">{ep.title}</p>
                        <p className="text-xs text-slate-400 line-clamp-2">{ep.synopsis}</p>
                        {pct > 2 && (
                          <div className="pt-1 max-w-xs">
                            <div className="h-1 w-full rounded-full bg-white/15 overflow-hidden">
                              <div className="h-full bg-emerald-400" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const ser = selectedSeries;
                          setSelectedSeries(null);
                          onPlayEpisode(
                            {
                              id: ep.id,
                              kind: 'episode',
                              title: `${ser.title} — S${ep.seasonNumber}E${ep.episodeNumber}`,
                              subtitle: ep.title,
                              streamUrl: ep.streamUrl,
                              poster: ser.poster,
                              series: ser,
                              episode: ep,
                            },
                            ser,
                            ep,
                            prog?.positionSeconds
                          );
                        }}
                        className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>{t.films.play}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
