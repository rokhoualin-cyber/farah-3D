import React, { useMemo } from 'react';
import { Play, ShieldCheck, Tv } from 'lucide-react';
import {
  FilmItem,
  LiveChannel,
  PlayerMediaItem,
  SeriesItem,
} from '../types/iptv';
import { Translations } from '../i18n/translations';

interface KidsViewProps {
  t: Translations;
  channels: LiveChannel[];
  films: FilmItem[];
  seriesList: SeriesItem[];
  parentalActive: boolean;
  onPlayChannel: (ch: LiveChannel, list: LiveChannel[]) => void;
  onPlayFilm: (film: FilmItem) => void;
  onPlaySeriesFirstEp: (ser: SeriesItem) => void;
}

export const KidsView: React.FC<KidsViewProps> = ({
  t,
  channels,
  films,
  seriesList,
  parentalActive,
  onPlayChannel,
  onPlayFilm,
  onPlaySeriesFirstEp,
}) => {
  const kidsChannels = useMemo(
    () =>
      channels.filter(
        (c) => !c.isAdult && (c.isKids || /kids|enfant|cartoon|disney|spacetoon|gulli/i.test(`${c.group} ${c.name}`))
      ),
    [channels]
  );

  const kidsFilms = useMemo(
    () => films.filter((f) => f.isKids || /animation|famille|kids|enfant/i.test(`${f.category} ${f.genre}`)),
    [films]
  );

  const kidsSeries = useMemo(
    () => seriesList.filter((s) => s.isKids || /kids|enfant|animation|dessin/i.test(`${s.category} ${s.genre}`)),
    [seriesList]
  );

  return (
    <div className="min-h-[calc(100vh-64px)] px-6 md:px-10 py-6 space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold text-white">{t.kids.title}</h1>
        {parentalActive && (
          <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
            <span>{t.kids.parentalBadge}</span>
          </div>
        )}
      </div>

      {/* Kids Channels */}
      <section className="space-y-4">
        <h2 className="font-display text-lg font-semibold text-white">{t.kids.channels}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {kidsChannels.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => onPlayChannel(ch, kidsChannels)}
              className="flex items-center gap-3.5 rounded-xl bg-gradient-to-br from-violet-950/70 to-emerald-950/60 border border-white/10 hover:border-sky-400/80 p-4 text-left transition-all cursor-pointer"
            >
              <div className="w-12 h-12 rounded-xl bg-black/40 flex items-center justify-center shrink-0">
                <Tv className="w-6 h-6 text-amber-300" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">{ch.name}</p>
                <p className="text-xs text-slate-300 truncate">{ch.epgCurrent?.title || ch.group}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Kids Movies */}
      {kidsFilms.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-lg font-semibold text-white">{t.kids.movies}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {kidsFilms.map((film) => (
              <button
                key={film.id}
                type="button"
                onClick={() => onPlayFilm(film)}
                className="group text-left cursor-pointer"
              >
                <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-[#12121f] border border-white/10 group-hover:border-sky-400/80 transition-all">
                  {film.poster && (
                    <img
                      src={film.poster}
                      alt={film.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  )}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                  <div className="absolute bottom-2.5 inset-x-2.5 flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-white truncate">{film.title}</span>
                    <Play className="w-4 h-4 text-emerald-400 shrink-0 fill-current" />
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Kids Series / Cartoons */}
      {kidsSeries.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-lg font-semibold text-white">{t.kids.cartoons}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {kidsSeries.map((ser) => (
              <button
                key={ser.id}
                type="button"
                onClick={() => onPlaySeriesFirstEp(ser)}
                className="group text-left cursor-pointer"
              >
                <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-[#12121f] border border-white/10 group-hover:border-sky-400/80 transition-all">
                  {ser.poster && (
                    <img
                      src={ser.poster}
                      alt={ser.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  )}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                  <div className="absolute bottom-2.5 inset-x-2.5">
                    <p className="text-xs font-semibold text-white truncate">{ser.title}</p>
                    <p className="text-[11px] text-slate-300 truncate">{ser.genre}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
