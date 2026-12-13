import React, { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RefreshCw,
  Subtitles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AppSettings, PlayerMediaItem } from '../types/iptv';
import { Translations } from '../i18n/translations';

interface VideoPlayerProps {
  media: PlayerMediaItem;
  settings: AppSettings;
  t: Translations;
  isPreview?: boolean;
  initialTimeSeconds?: number;
  onExpandFullscreen?: () => void;
  onClose?: () => void;
  onPrevChannel?: () => void;
  onNextChannel?: () => void;
  onProgress?: (seconds: number, duration: number) => void;
  onEnded?: () => void;
  nextEpisodeTitle?: string;
  onPlayNextEpisode?: () => void;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  media,
  settings,
  t,
  isPreview = false,
  initialTimeSeconds = 0,
  onExpandFullscreen,
  onClose,
  onPrevChannel,
  onNextChannel,
  onProgress,
  onEnded,
  nextEpisodeTitle,
  onPlayNextEpisode,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.85);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffering, setBuffering] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [useProxyFallback, setUseProxyFallback] = useState(false);
  const [retryToken, setRetryToken] = useState(0);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);

  const [audioTracks, setAudioTracks] = useState<Array<{ id: number; name: string }>>([]);
  const [selectedAudio, setSelectedAudio] = useState<number>(0);
  const [subtitleTracks, setSubtitleTracks] = useState<Array<{ id: number; name: string }>>([]);
  const [selectedSub, setSelectedSub] = useState<number>(-1);
  const [showTracksMenu, setShowTracksMenu] = useState(false);
  const [autoNextCountdown, setAutoNextCountdown] = useState<number | null>(null);

  const resolveUrl = (rawUrl: string, forceProxy: boolean): string => {
    if (!rawUrl) return '';
    if (rawUrl.startsWith('/')) return rawUrl;
    const isExternalHttp = /^http:\/\//i.test(rawUrl);
    if (forceProxy || (settings.useCorsProxy && isExternalHttp)) {
      return `/api/iptv/proxy?url=${encodeURIComponent(rawUrl)}`;
    }
    return rawUrl;
  };

  useEffect(() => {
    setErrorMsg(null);
    setBuffering(true);
    setUseProxyFallback(false);
    setAutoNextCountdown(null);
  }, [media.id, media.streamUrl]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !media.streamUrl) return;

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    const playbackUrl = resolveUrl(media.streamUrl, useProxyFallback);
    const isHls =
      media.streamUrl.toLowerCase().includes('.m3u8') ||
      media.kind === 'live' ||
      playbackUrl.includes('m3u8');

    let cancelled = false;

    const seekInitial = () => {
      if (initialTimeSeconds > 3 && media.kind !== 'live' && video.duration > initialTimeSeconds + 2) {
        video.currentTime = initialTimeSeconds;
      }
    };

    if (isHls && Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: media.kind === 'live',
        backBufferLength: 30,
      });
      hlsRef.current = hls;
      hls.loadSource(playbackUrl);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        if (cancelled) return;
        setBuffering(false);
        const aTracks = hls.audioTracks.map((tr, idx) => ({
          id: idx,
          name: tr.name || tr.lang || `Audio ${idx + 1}`,
        }));
        setAudioTracks(aTracks);
        const sTracks = hls.subtitleTracks.map((tr, idx) => ({
          id: idx,
          name: tr.name || tr.lang || `Subtitle ${idx + 1}`,
        }));
        setSubtitleTracks(sTracks);
        seekInitial();
        video.play().catch(() => setIsPlaying(false));
      });

      hls.on(Hls.Events.ERROR, (_evt, data) => {
        if (cancelled) return;
        if (data.fatal) {
          if (!useProxyFallback && !media.streamUrl.startsWith('/')) {
            setUseProxyFallback(true);
          } else {
            setBuffering(false);
            setErrorMsg(t.player.errorTitle);
          }
        }
      });
    } else {
      video.src = playbackUrl;
      const onLoaded = () => {
        if (cancelled) return;
        setBuffering(false);
        seekInitial();
        video.play().catch(() => setIsPlaying(false));
      };
      const onErr = () => {
        if (cancelled) return;
        if (!useProxyFallback && !media.streamUrl.startsWith('/')) {
          setUseProxyFallback(true);
        } else {
          setBuffering(false);
          setErrorMsg(t.player.errorTitle);
        }
      };
      video.addEventListener('loadedmetadata', onLoaded);
      video.addEventListener('error', onErr);
      return () => {
        cancelled = true;
        video.removeEventListener('loadedmetadata', onLoaded);
        video.removeEventListener('error', onErr);
      };
    }

    return () => {
      cancelled = true;
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [media.id, media.streamUrl, useProxyFallback, retryToken, settings.useCorsProxy]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = isMuted ? 0 : volume;
      videoRef.current.muted = isMuted;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (autoNextCountdown === null) return;
    if (autoNextCountdown <= 0) {
      setAutoNextCountdown(null);
      onPlayNextEpisode?.();
      return;
    }
    const timer = setTimeout(() => {
      setAutoNextCountdown((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => clearTimeout(timer);
  }, [autoNextCountdown, onPlayNextEpisode]);

  useEffect(() => {
    const handleFsChange = () => {
      setIsNativeFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  useEffect(() => {
    if (isPreview) return;
    const handleKeys = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.fullscreenElement) {
        onClose?.();
      } else if (e.key === ' ' || e.key === 'MediaPlayPause') {
        e.preventDefault();
        togglePlayPause();
      } else if (e.key === 'ArrowLeft' && media.kind !== 'live' && videoRef.current) {
        videoRef.current.currentTime = Math.max(0, videoRef.current.currentTime - 10);
      } else if (e.key === 'ArrowRight' && media.kind !== 'live' && videoRef.current) {
        videoRef.current.currentTime = Math.min(duration || 99999, videoRef.current.currentTime + 10);
      } else if (e.key === 'PageUp' && onPrevChannel) {
        onPrevChannel();
      } else if (e.key === 'PageDown' && onNextChannel) {
        onNextChannel();
      }
    };
    window.addEventListener('keydown', handleKeys);
    return () => window.removeEventListener('keydown', handleKeys);
  }, [isPreview, media.kind, duration, onClose, onPrevChannel, onNextChannel]);

  const togglePlayPause = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const toggleNativeFullscreen = () => {
    if (isPreview && onExpandFullscreen) {
      onExpandFullscreen();
      return;
    }
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const formatClock = (sec: number) => {
    if (!Number.isFinite(sec) || sec <= 0) return '00:00';
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = Math.floor(sec % 60);
    if (h > 0) {
      return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const effectiveAudioTracks =
    audioTracks.length > 0
      ? audioTracks
      : (media.audioTracks || ['Default Audio']).map((n, i) => ({ id: i, name: n }));

  const effectiveSubTracks =
    subtitleTracks.length > 0
      ? subtitleTracks
      : (media.subtitles || []).map((n, i) => ({ id: i, name: n }));

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden bg-black text-white select-none ${
        isPreview
          ? 'w-full aspect-video rounded-xl border border-white/10'
          : 'w-full h-full'
      }`}
    >
      <video
        ref={videoRef}
        playsInline
        poster={media.poster}
        onClick={() => {
          if (isPreview && onExpandFullscreen) {
            onExpandFullscreen();
          } else {
            togglePlayPause();
          }
        }}
        onWaiting={() => setBuffering(true)}
        onPlaying={() => {
          setBuffering(false);
          setIsPlaying(true);
        }}
        onPause={() => setIsPlaying(false)}
        onTimeUpdate={() => {
          const v = videoRef.current;
          if (!v) return;
          setCurrentTime(v.currentTime);
          setDuration(v.duration || 0);
          if (onProgress && v.duration > 0) {
            onProgress(v.currentTime, v.duration);
          }
        }}
        onEnded={() => {
          onEnded?.();
          if (settings.autoPlayNextEpisode && nextEpisodeTitle && onPlayNextEpisode) {
            setAutoNextCountdown(6);
          }
        }}
        className="w-full h-full object-contain bg-black cursor-pointer"
      />

      {/* Top Gradient & Title Bar */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/85 via-black/40 to-transparent" />
      <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-4 p-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-slate-300">
            {media.kind === 'live' && (
              <span className="font-semibold text-emerald-400 tracking-wide">
                {t.player.live}
              </span>
            )}
            {useProxyFallback && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-violet-300">{t.player.proxyActive}</span>
              </>
            )}
          </div>
          <h3 className="text-base md:text-lg font-semibold text-white truncate">
            {media.title}
          </h3>
          {media.subtitle && (
            <p className="text-xs text-slate-300 truncate">{media.subtitle}</p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isPreview && onExpandFullscreen && (
            <button
              type="button"
              onClick={onExpandFullscreen}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-medium text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>{t.live.fullscreen}</span>
            </button>
          )}
          {onClose && !isPreview && (
            <button
              type="button"
              onClick={onClose}
              aria-label={t.player.close}
              className="p-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Buffering Indicator */}
      {buffering && !errorMsg && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/35">
          <div className="h-10 w-10 rounded-full border-2 border-violet-400/30 border-t-amber-400 animate-spin" />
          <span className="text-xs font-medium text-slate-200">{t.player.buffering}</span>
        </div>
      )}

      {/* Error State with Retry */}
      {errorMsg && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[#090910]/95 p-6 text-center">
          <AlertTriangle className="w-10 h-10 text-amber-400" />
          <div>
            <p className="text-base font-semibold text-white">{errorMsg}</p>
            <p className="mt-1 text-xs text-slate-400 max-w-md">{t.live.streamError}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setBuffering(true);
              setRetryToken((n) => n + 1);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-sm font-medium text-white transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>{t.player.retry}</span>
          </button>
        </div>
      )}

      {/* Auto-Next Episode Countdown */}
      {autoNextCountdown !== null && nextEpisodeTitle && (
        <div className="absolute bottom-24 right-6 z-20 max-w-xs rounded-xl bg-[#12121e]/95 border border-violet-500/40 p-4 shadow-2xl">
          <p className="text-xs text-violet-300">
            {t.series.autoNextIn} {autoNextCountdown}s
          </p>
          <p className="mt-1 text-sm font-semibold text-white truncate">{nextEpisodeTitle}</p>
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setAutoNextCountdown(null);
                onPlayNextEpisode?.();
              }}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-medium text-white cursor-pointer"
            >
              {t.series.playNextNow}
            </button>
            <button
              type="button"
              onClick={() => setAutoNextCountdown(null)}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-slate-200 cursor-pointer"
            >
              {t.series.cancelAutoNext}
            </button>
          </div>
        </div>
      )}

      {/* Audio & Subtitle Menu */}
      {showTracksMenu && (
        <div className="absolute bottom-20 right-4 z-20 w-64 rounded-xl bg-[#11111c]/95 border border-white/15 p-4 shadow-2xl space-y-4">
          <div>
            <p className="text-xs font-semibold text-slate-300 mb-2">{t.player.audioTrack}</p>
            <div className="space-y-1 max-h-28 overflow-y-auto rokhou-scroll">
              {effectiveAudioTracks.map((tr) => (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => {
                    setSelectedAudio(tr.id);
                    if (hlsRef.current && hlsRef.current.audioTracks[tr.id]) {
                      hlsRef.current.audioTrack = tr.id;
                    }
                  }}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                    selectedAudio === tr.id
                      ? 'bg-violet-600 text-white'
                      : 'text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {tr.name}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-300 mb-2">{t.player.subtitleTrack}</p>
            <div className="space-y-1 max-h-28 overflow-y-auto rokhou-scroll">
              <button
                type="button"
                onClick={() => {
                  setSelectedSub(-1);
                  if (hlsRef.current) hlsRef.current.subtitleTrack = -1;
                }}
                className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                  selectedSub === -1 ? 'bg-violet-600 text-white' : 'text-slate-300 hover:bg-white/10'
                }`}
              >
                {t.player.off}
              </button>
              {effectiveSubTracks.map((tr) => (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => {
                    setSelectedSub(tr.id);
                    if (hlsRef.current && hlsRef.current.subtitleTracks[tr.id]) {
                      hlsRef.current.subtitleTrack = tr.id;
                    }
                  }}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                    selectedSub === tr.id
                      ? 'bg-violet-600 text-white'
                      : 'text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {tr.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Bottom Controls */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-3 md:p-4 space-y-2">
        {media.kind !== 'live' && duration > 0 && (
          <div className="flex items-center gap-3 text-xs tabular-nums text-slate-300">
            <span>{formatClock(currentTime)}</span>
            <input
              type="range"
              min={0}
              max={duration}
              value={currentTime}
              onChange={(e) => {
                const val = Number(e.target.value);
                if (videoRef.current) videoRef.current.currentTime = val;
                setCurrentTime(val);
              }}
              className="flex-1 accent-violet-500 h-1.5 cursor-pointer"
            />
            <span>{formatClock(duration)}</span>
          </div>
        )}

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={togglePlayPause}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>

            {onPrevChannel && (
              <button
                type="button"
                onClick={onPrevChannel}
                title={t.live.prevChannel}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}
            {onNextChannel && (
              <button
                type="button"
                onClick={onNextChannel}
                title={t.live.nextChannel}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsMuted((m) => !m)}
              title={isMuted ? t.player.unmute : t.player.mute}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            >
              {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={isMuted ? 0 : volume}
              onChange={(e) => {
                setVolume(Number(e.target.value));
                setIsMuted(false);
              }}
              className="hidden sm:block w-20 accent-emerald-400 h-1 cursor-pointer"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowTracksMenu((s) => !s)}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              title={t.player.subtitleTrack}
            >
              <Subtitles className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={toggleNativeFullscreen}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              title={isNativeFullscreen ? t.player.exitFullscreen : t.player.fullscreen}
            >
              {isNativeFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
