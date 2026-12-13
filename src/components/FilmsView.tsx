import React, { useMemo, useState } from 'react';
import { Heart, Play, RotateCcw, Search, X } from 'lucide-react';
import {
  AppLanguage,
  FilmItem,
  PlayerMediaItem,
  StreamingPlatformId,
  WatchProgress,
} from '../types/iptv';
import { Translations } from '../i18n/translations';
import { getCountryMeta } from '../utils/countryUtils';

interface FilmsViewProps {
  t: Translations;
  language: AppLanguage;
  films: FilmItem[];
  favorites: string[];
  watchProgress: Record<string, WatchProgress>;
  initialPlatformFilter?: StreamingPlatformId | null;
  onClearPlatformFilter?: () => void;
  onToggleFavorite: (id: string) => void;
  onPlayFilm: (media: PlayerMediaItem, resumeSeconds?: number) => void;
}

export const FilmsView: React.FC<FilmsViewProps> = ({
  t,
  language,
  films,
  favorites,
  watchProgress,
  initialPlatformFilter,
  onClearPlatformFilter,
  onToggleFavorite,
  onPlayFilm,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedCountry, setSelectedCountry] = useState<string>('all');
  const [tab, setTab] = useState<'all' | 'new' | 'popular' | 'fav'>('all');
  const [search, setSearch] = useState('');
  const [selectedFilm, setSelectedFilm] = useState<FilmItem | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>();
    films.forEach((f) => set.add(f.category));
    return Array.from(set);
  }, [films]);

  const countries = useMemo(() => {
    const set = new Set<string>();
    films.forEach((f) => set.add(f.country));
    return Array.from(set);
  }, [films]);

  const filtered = useMemo(() => {
    return films.filter((f) => {
      if (initialPlatformFilter && f.platformTag && f.platformTag !== initialPlatformFilter) {
        return false;
      }
      if (selectedCategory !== 'all' && f.category !== selectedCategory) return false;
      if (selectedCountry !== 'all' && f.country !== selectedCountry) return false;
      if (tab === 'new' && !f.isNew) return false;
      if (tab === 'popular' && !f.isPopular) return false;
      if (tab === 'fav' && !favorites.includes(f.id)) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        if (!f.title.toLowerCase().includes(q) && !f.genre.toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [films, initialPlatformFilter, selectedCategory, selectedCountry, tab, favorites, search]);

  const countryLabel = (id: string) => {
    const meta = getCountryMeta(id);
    return language === 'ar' ? meta.labelAr : language === 'en' ? meta.labelEn : meta.labelFr;
  };

  return (
    <div className="min-h-[calc(100vh-64px)] px-6 md:px-10 py-6 space-y-6">
      {/* Header & Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="font-display text-2xl font-bold text-white">{t.films.title}</h1>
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
              placeholder={t.films.searchPlaceholder}
              className="pl-9 pr-4 py-2 rounded-lg bg-[#11111d] border border-white/10 focus:border-sky-400 focus:outline-none text-sm text-white w-56"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#11111d] border border-white/10 text-xs text-slate-200 focus:outline-none"
          >
            <option value="all">{t.films.allCategories}</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={selectedCountry}
            onChange={(e) => setSelectedCountry(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#11111d] border border-white/10 text-xs text-slate-200 focus:outline-none"
          >
            <option value="all">{t.films.allCountries}</option>
            {countries.map((c) => (
              <option key={c} value={c}>
                {countryLabel(c)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {(
          [
            { id: 'all', label: t.films.allCategories },
            { id: 'new', label: t.films.newest },
            { id: 'popular', label: t.films.popular },
            { id: 'fav', label: t.films.favorites },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-4 py-2 rounded-lg text-xs font-medium cursor-pointer whitespace-nowrap ${
              tab === item.id
                ? 'bg-violet-600 text-white'
                : 'bg-[#11111d] text-slate-300 border border-white/10 hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Poster Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl bg-[#10101a] border border-white/10 p-10 text-center text-sm text-slate-400">
          {t.films.noFilms}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {filtered.map((film) => {
            const prog = watchProgress[film.id];
            const pct =
              prog && prog.durationSeconds > 0
                ? Math.min(100, Math.round((prog.positionSeconds / prog.durationSeconds) * 100))
                : 0;

            return (
              <button
                key={film.id}
                type="button"
                onClick={() => setSelectedFilm(film)}
                className="group text-left focus:outline-none cursor-pointer"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-[#11111d] border border-white/10 group-hover:border-sky-400/80 transition-all group-hover:-translate-y-1">
                  {film.poster ? (
                    <img
                      src={film.poster}
                      alt={film.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-violet-950 to-emerald-950 p-3 text-center">
                      <span className="font-display text-sm font-semibold text-amber-200">
                        {film.title}
                      </span>
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                  <div className="absolute bottom-2.5 inset-x-2.5">
                    <p className="text-sm font-semibold text-white truncate">{film.title}</p>
                    <p className="text-xs text-slate-300 truncate">
                      {film.year} · {film.duration}
                    </p>
                    {pct > 2 && (
                      <div className="mt-1.5 h-1 w-full rounded-full bg-white/20 overflow-hidden">
                        <div className="h-full bg-emerald-400" style={{ width: `${pct}%` }} />
                      </div>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Film Detail Modal */}
      {selectedFilm && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-2xl rounded-2xl bg-[#0e0e18] border border-white/15 overflow-hidden shadow-2xl">
            <button
              type="button"
              onClick={() => setSelectedFilm(null)}
              className="absolute top-4 right-4 z-10 p-2 rounded-lg bg-black/60 hover:bg-black/80 text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12">
              <div className="md:col-span-5 aspect-[3/4] bg-black">
                {selectedFilm.poster ? (
                  <img
                    src={selectedFilm.poster}
                    alt={selectedFilm.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-violet-950 to-emerald-950 p-4 text-center">
                    <span className="font-display text-lg font-bold text-amber-200">
                      {selectedFilm.title}
                    </span>
                  </div>
                )}
              </div>

              <div className="md:col-span-7 p-6 flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span>{selectedFilm.year}</span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedFilm.genre}</span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedFilm.duration}</span>
                  </div>

                  <h2 className="font-display text-2xl font-bold text-white">
                    {selectedFilm.title}
                  </h2>

                  <p className="text-sm text-slate-300 leading-relaxed">
                    {selectedFilm.synopsis}
                  </p>

                  {selectedFilm.audioTracks && selectedFilm.audioTracks.length > 0 && (
                    <div className="text-xs text-slate-400">
                      <span className="text-slate-200 font-medium">{t.films.audio} :</span>{' '}
                      {selectedFilm.audioTracks.join(', ')}
                    </div>
                  )}

                  {selectedFilm.subtitles && selectedFilm.subtitles.length > 0 && (
                    <div className="text-xs text-slate-400">
                      <span className="text-slate-200 font-medium">{t.films.subtitles} :</span>{' '}
                      {selectedFilm.subtitles.join(', ')}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  {watchProgress[selectedFilm.id]?.positionSeconds > 5 && (
                    <button
                      type="button"
                      onClick={() => {
                        const resumeAt = watchProgress[selectedFilm.id].positionSeconds;
                        const film = selectedFilm;
                        setSelectedFilm(null);
                        onPlayFilm(
                          {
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
                          resumeAt
                        );
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>{t.films.resume}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      const film = selectedFilm;
                      setSelectedFilm(null);
                      onPlayFilm({
                        id: film.id,
                        kind: 'film',
                        title: film.title,
                        subtitle: `${film.year} · ${film.genre}`,
                        streamUrl: film.streamUrl,
                        poster: film.poster,
                        film,
                        audioTracks: film.audioTracks,
                        subtitles: film.subtitles,
                      });
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>{t.films.play}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleFavorite(selectedFilm.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-medium cursor-pointer ${
                      favorites.includes(selectedFilm.id)
                        ? 'bg-rose-600/20 border-rose-400/60 text-rose-200'
                        : 'bg-white/5 border-white/15 text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    <Heart
                      className={`w-4 h-4 ${favorites.includes(selectedFilm.id) ? 'fill-current' : ''}`}
                    />
                    <span>
                      {favorites.includes(selectedFilm.id)
                        ? t.films.removeFav
                        : t.films.addToFav}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
