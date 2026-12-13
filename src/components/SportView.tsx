import React, { useMemo, useState } from 'react';
import { Maximize2, Play, Trophy, Tv } from 'lucide-react';
import {
  AppSettings,
  LiveChannel,
  PlayerMediaItem,
  SportMatch,
} from '../types/iptv';
import { Translations } from '../i18n/translations';
import { VideoPlayer } from './VideoPlayer';

interface SportViewProps {
  t: Translations;
  settings: AppSettings;
  channels: LiveChannel[];
  matches: SportMatch[];
  onOpenFullscreenPlayer: (media: PlayerMediaItem, channelList: LiveChannel[]) => void;
}

export const SportView: React.FC<SportViewProps> = ({
  t,
  settings,
  channels,
  matches,
  onOpenFullscreenPlayer,
}) => {
  const sportChannels = useMemo(
    () => channels.filter((c) => c.isSport || /sport|bein|rmc|foot|espn/i.test(`${c.group} ${c.name}`)),
    [channels]
  );

  const [selectedSportType, setSelectedSportType] = useState<string>('all');
  const [previewChannel, setPreviewChannel] = useState<LiveChannel | null>(
    sportChannels[0] || channels[0] || null
  );

  const sportTypes = useMemo(() => {
    const set = new Set<string>();
    matches.forEach((m) => set.add(m.sportType));
    return Array.from(set);
  }, [matches]);

  const filteredMatches = useMemo(() => {
    if (selectedSportType === 'all') return matches;
    return matches.filter((m) => m.sportType === selectedSportType);
  }, [matches, selectedSportType]);

  const handleOpenMatchChannel = (match: SportMatch) => {
    const found =
      sportChannels.find((c) => c.id === match.channelId) ||
      sportChannels.find((c) => c.name.toLowerCase().includes((match.channelName || '').toLowerCase())) ||
      sportChannels[0];
    if (found) {
      setPreviewChannel(found);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] px-6 md:px-10 py-6 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Trophy className="w-6 h-6 text-amber-400" />
          <h1 className="font-display text-2xl font-bold text-white">{t.sport.title}</h1>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setSelectedSportType('all')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
              selectedSportType === 'all'
                ? 'bg-emerald-600 text-white'
                : 'bg-[#11111d] text-slate-300 border border-white/10'
            }`}
          >
            {t.sport.allSports}
          </button>
          {sportTypes.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setSelectedSportType(st)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                selectedSportType === st
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[#11111d] text-slate-300 border border-white/10'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Matches & Preview Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-lg font-semibold text-white">{t.sport.liveMatches}</h2>

          <div className="space-y-3">
            {filteredMatches.map((match) => (
              <div
                key={match.id}
                className="rounded-xl bg-[#10101a] border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-sky-400/60 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-400">{match.league}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`font-semibold tabular-nums ${
                        match.status === 'live'
                          ? 'text-emerald-400'
                          : match.status === 'upcoming'
                            ? 'text-amber-300'
                            : 'text-slate-400'
                      }`}
                    >
                      {match.status === 'live'
                        ? `${t.sport.liveBadge} ${match.kickoff}`
                        : match.kickoff}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-base font-semibold text-white tabular-nums">
                    <span>{match.homeTeam}</span>
                    <span className="text-amber-300">{match.score}</span>
                    <span>{match.awayTeam}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenMatchChannel(match)}
                  className="shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-medium text-white cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{match.channelName || t.sport.watchChannel}</span>
                </button>
              </div>
            ))}
          </div>

          {/* Sports Channels List */}
          <div className="pt-4 space-y-3">
            <h2 className="font-display text-lg font-semibold text-white">{t.sport.channels}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {sportChannels.map((ch) => {
                const selected = previewChannel?.id === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => {
                      if (selected) {
                        onOpenFullscreenPlayer(
                          {
                            id: ch.id,
                            kind: 'live',
                            title: ch.name,
                            subtitle: ch.group,
                            streamUrl: ch.streamUrl,
                            channel: ch,
                          },
                          sportChannels
                        );
                      } else {
                        setPreviewChannel(ch);
                      }
                    }}
                    className={`flex items-center justify-between gap-3 rounded-xl p-3.5 border text-left transition-all cursor-pointer ${
                      selected
                        ? 'bg-[#11192e] border-sky-400/80'
                        : 'bg-[#10101a] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Tv className="w-5 h-5 text-emerald-400 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{ch.name}</p>
                        <p className="text-xs text-slate-400 truncate">{ch.group}</p>
                      </div>
                    </div>
                    {selected && <Maximize2 className="w-4 h-4 text-sky-400 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Preview Player */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          {previewChannel && (
            <VideoPlayer
              media={{
                id: previewChannel.id,
                kind: 'live',
                title: previewChannel.name,
                subtitle: previewChannel.epgCurrent?.title || previewChannel.group,
                streamUrl: previewChannel.streamUrl,
                channel: previewChannel,
              }}
              settings={settings}
              t={t}
              isPreview
              onExpandFullscreen={() =>
                onOpenFullscreenPlayer(
                  {
                    id: previewChannel.id,
                    kind: 'live',
                    title: previewChannel.name,
                    subtitle: previewChannel.group,
                    streamUrl: previewChannel.streamUrl,
                    channel: previewChannel,
                  },
                  sportChannels
                )
              }
            />
          )}
        </div>
      </div>
    </div>
  );
};
