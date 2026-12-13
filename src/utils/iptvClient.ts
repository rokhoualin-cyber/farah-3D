import {
  EpgProgram,
  FilmItem,
  LiveChannel,
  SeriesItem,
  Subscription,
} from '../types/iptv';
import {
  detectCountryFromText,
  isAdultText,
  isKidsText,
  isSportText,
} from './countryUtils';
import { POSTER_ARTWORKS } from '../data/starterCatalog';

async function readApiJson(response: Response, source: string): Promise<any> {
  const body = await response.text();
  let data: any;
  try {
    data = JSON.parse(body);
  } catch {
    const contentType = response.headers.get('content-type') || 'unknown';
    throw new Error(`${source}_API_INVALID_RESPONSE_${response.status}_${contentType}`);
  }
  if (!response.ok || data?.ok === false) {
    throw new Error(String(data?.error || `${source}_HTTP_${response.status}`));
  }
  return data;
}

export interface SyncedPlaylistData {
  liveChannels: LiveChannel[];
  films: FilmItem[];
  series: SeriesItem[];
}

export async function syncSubscriptionFromBackend(
  sub: Subscription
): Promise<{ updatedSub: Subscription; data: SyncedPlaylistData }> {
  if (sub.type === 'demo') {
    throw new Error('DEMO_TYPE');
  }

  if (sub.type === 'xtream') {
    const res = await fetch('/api/iptv/xtream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        serverUrl: sub.serverUrl,
        username: sub.username || '',
        password: sub.password || '',
      }),
    });

    const json = await readApiJson(res, 'XTREAM');

    const base: string = json.base;
    const catMap = new Map<string, string>();
    for (const c of json.liveCategories || []) {
      catMap.set(String(c.category_id), String(c.category_name || 'Live'));
    }
    const vodCatMap = new Map<string, string>();
    for (const c of json.vodCategories || []) {
      vodCatMap.set(String(c.category_id), String(c.category_name || 'Films'));
    }
    const serCatMap = new Map<string, string>();
    for (const c of json.seriesCategories || []) {
      serCatMap.set(String(c.category_id), String(c.category_name || 'Series'));
    }

    const liveChannels: LiveChannel[] = (json.liveStreams || []).map((item: Record<string, unknown>, idx: number) => {
      const name = String(item.name || `Channel ${idx + 1}`);
      const group = catMap.get(String(item.category_id)) || 'General';
      const streamId = String(item.stream_id || idx + 1);
      return {
        id: `${sub.id}_live_${streamId}`,
        subscriptionId: sub.id,
        name,
        logo: typeof item.stream_icon === 'string' ? item.stream_icon : '',
        group,
        country: detectCountryFromText(group, name),
        streamUrl: `${base}/live/${encodeURIComponent(sub.username || '')}/${encodeURIComponent(sub.password || '')}/${streamId}.${String(item.container_extension || 'ts').replace(/^\./, '')}`,
        streamId,
        tvgId: typeof item.epg_channel_id === 'string' ? item.epg_channel_id : '',
        isAdult: isAdultText(group, name) || String(item.is_adult) === '1',
        isKids: isKidsText(group, name),
        isSport: isSportText(group, name),
      };
    });

    const films: FilmItem[] = (json.vodStreams || []).map((item: Record<string, unknown>, idx: number) => {
      const title = String(item.name || `Film ${idx + 1}`);
      const category = vodCatMap.get(String(item.category_id)) || 'VOD';
      const streamId = String(item.stream_id || idx + 1);
      const ext = String(item.container_extension || 'mp4');
      return {
        id: `${sub.id}_vod_${streamId}`,
        subscriptionId: sub.id,
        title,
        poster: typeof item.stream_icon === 'string' && item.stream_icon ? item.stream_icon : POSTER_ARTWORKS.nebula,
        category,
        country: detectCountryFromText(category, title),
        year: String(item.added || '2025').slice(0, 4),
        genre: category,
        duration: 'VOD',
        rating: item.rating ? String(item.rating) : undefined,
        synopsis: `${title} — ${category}`,
        streamUrl: `${base}/movie/${encodeURIComponent(sub.username || '')}/${encodeURIComponent(sub.password || '')}/${streamId}.${ext}`,
        isNew: idx < 12,
        isPopular: idx >= 4 && idx < 20,
        isKids: isKidsText(category, title),
      };
    });

    const series: SeriesItem[] = (json.series || []).map((item: Record<string, any>, idx: number) => {
      const info = item.info && typeof item.info === 'object' ? item.info : {};
      const title = String(item.name || info.name || `Series ${idx + 1}`);
      const category = serCatMap.get(String(item.category_id)) || 'Series';
      const sid = String(item.series_id || idx + 1);
      const episodeGroups = item.episodes && typeof item.episodes === 'object' ? item.episodes : {};
      const seasons: Record<number, any[]> = {};
      for (const [seasonKey, rawEpisodes] of Object.entries(episodeGroups)) {
        const seasonNumber = Number(seasonKey) || 1;
        const entries = Array.isArray(rawEpisodes) ? rawEpisodes : [];
        seasons[seasonNumber] = entries.map((ep: Record<string, any>, epIndex: number) => {
          const episodeId = String(ep.id || ep.episode_id || `${sid}_s${seasonNumber}e${epIndex + 1}`);
          const extension = String(ep.container_extension || 'mp4').replace(/^\./, '');
          const episodeNumber = Number(ep.episode_num || ep.episode_number || epIndex + 1);
          const epInfo = ep.info && typeof ep.info === 'object' ? ep.info : {};
          return {
            id: `${sub.id}_ser_${sid}_${episodeId}`,
            seasonNumber,
            episodeNumber,
            title: String(ep.title || epInfo.name || `${title} — S${seasonNumber}E${episodeNumber}`),
            duration: String(epInfo.duration || epInfo.duration_secs || '45 min'),
            synopsis: String(epInfo.plot || info.plot || title),
            thumbnail: typeof epInfo.movie_image === 'string' ? epInfo.movie_image : undefined,
            streamUrl: `${base}/series/${encodeURIComponent(sub.username || '')}/${encodeURIComponent(sub.password || '')}/${encodeURIComponent(episodeId)}.${extension}`,
          };
        });
      }
      return {
        id: `${sub.id}_ser_${sid}`,
        subscriptionId: sub.id,
        title,
        poster: typeof item.cover === 'string' && item.cover ? item.cover : (typeof info.cover === 'string' && info.cover ? info.cover : POSTER_ARTWORKS.medina),
        backdrop: Array.isArray(info.backdrop_path) ? info.backdrop_path[0] : undefined,
        category,
        country: detectCountryFromText(category, title),
        year: String(info.releaseDate || info.release_date || '2025').slice(0, 4),
        genre: String(info.genre || category),
        synopsis: String(info.plot || `${title} — ${category}`),
        isNew: idx < 10,
        isPopular: idx < 15,
        isKids: isKidsText(category, title),
        seasons: Object.keys(seasons).length ? seasons : {},
      };
    });

    const updatedSub: Subscription = {
      ...sub,
      status: 'connected',
      errorMessage: undefined,
      expiresAt: json.userInfo?.expiresAt ?? null,
      daysRemaining: json.userInfo?.daysRemaining ?? null,
      lastSyncedAt: new Date().toISOString(),
      counts: {
        live: liveChannels.length,
        films: films.length,
        series: series.length,
      },
    };

    return { updatedSub, data: { liveChannels, films, series } };
  }

  if (sub.type === 'm3u' || sub.type === 'm3u8') {
    const res = await fetch('/api/iptv/m3u', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        url: sub.m3uUrl || sub.serverUrl,
        rawContent: sub.rawM3u,
      }),
    });
    const json = await readApiJson(res, 'M3U');
    if (!res.ok || !json.ok) {
      throw new Error(json.error || 'M3U_PARSE_ERROR');
    }

    const liveChannels: LiveChannel[] = [];
    const films: FilmItem[] = [];
    const seriesByName = new Map<string, SeriesItem>();

    for (const item of json.items || []) {
      const name = String(item.name || 'Stream');
      const group = String(item.group || 'General');
      const country = detectCountryFromText(group, name);
      if (item.kind === 'film') {
        films.push({
          id: `${sub.id}_${item.id}`,
          subscriptionId: sub.id,
          title: name,
          poster: item.logo || POSTER_ARTWORKS.nebula,
          category: group,
          country,
          year: '2025',
          genre: group,
          duration: 'VOD',
          synopsis: `${name} (${group})`,
          streamUrl: item.url,
          isNew: films.length < 10,
          isPopular: films.length < 18,
          isKids: isKidsText(group, name),
        });
      } else if (item.kind === 'series') {
        const seriesTitle = String(item.seriesName || name).trim() || name;
        const key = seriesTitle.toLocaleLowerCase();
        let seriesItem = seriesByName.get(key);
        if (!seriesItem) {
          seriesItem = {
            id: `${sub.id}_series_${encodeURIComponent(key)}`,
            subscriptionId: sub.id,
            title: seriesTitle,
            poster: item.logo || POSTER_ARTWORKS.medina,
            category: group,
            country,
            year: '2025',
            genre: group,
            synopsis: `${seriesTitle} (${group})`,
            isNew: seriesByName.size < 10,
            isKids: isKidsText(group, seriesTitle),
            seasons: {},
          };
          seriesByName.set(key, seriesItem);
        }
        const seasonNumber = Math.max(1, Number(item.seasonNumber) || 1);
        const episodeNumber = Math.max(1, Number(item.episodeNumber) || (seriesItem.seasons[seasonNumber]?.length || 0) + 1);
        const seasonEpisodes = seriesItem.seasons[seasonNumber] || (seriesItem.seasons[seasonNumber] = []);
        seasonEpisodes.push({
          id: `${sub.id}_${item.id}`,
          seasonNumber,
          episodeNumber,
          title: name,
          duration: '42 min',
          synopsis: group,
          streamUrl: item.url,
        });
      } else {
        liveChannels.push({
          id: `${sub.id}_${item.id}`,
          subscriptionId: sub.id,
          name,
          logo: item.logo || '',
          group,
          country,
          streamUrl: item.url,
          tvgId: item.tvgId || '',
          isAdult: isAdultText(group, name),
          isKids: isKidsText(group, name),
          isSport: isSportText(group, name),
        });
      }
    }
    const series = Array.from(seriesByName.values());
    for (const entry of series) {
      for (const episodes of Object.values(entry.seasons)) {
        episodes.sort((a, b) => a.episodeNumber - b.episodeNumber);
      }
    }

    const updatedSub: Subscription = {
      ...sub,
      status: 'connected',
      errorMessage: undefined,
      expiresAt: sub.expiresAt ?? null,
      daysRemaining: sub.daysRemaining ?? null,
      lastSyncedAt: new Date().toISOString(),
      counts: {
        live: liveChannels.length,
        films: films.length,
        series: series.length,
      },
    };

    return { updatedSub, data: { liveChannels, films, series } };
  }

  if (sub.type === 'stalker') {
    const res = await fetch('/api/iptv/stalker', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        serverUrl: sub.serverUrl,
        macAddress: sub.macAddress || '',
      }),
    });
    const json = await readApiJson(res, 'STALKER');

    const makeStalkerUrl = (cmd: unknown, type: 'itv' | 'vod' | 'series') => {
      const raw = String(cmd || '').replace(/^ffmpeg\s+/i, '').trim();
      if (/^https?:\/\//i.test(raw)) return raw;
      const params = new URLSearchParams({
        serverUrl: sub.serverUrl,
        macAddress: sub.macAddress || '',
        cmd: raw,
        type,
      });
      return `/api/iptv/stalker/stream?${params.toString()}`;
    };

    const liveChannels: LiveChannel[] = (json.channels || []).map((ch: Record<string, unknown>, idx: number) => {
      const name = String(ch.name || `Stalker Channel ${idx + 1}`);
      const group = String(ch.tv_genre_id || 'Stalker TV');
      return {
        id: `${sub.id}_stk_${ch.id || idx}`,
        subscriptionId: sub.id,
        name,
        logo: typeof ch.logo === 'string' ? ch.logo : '',
        group,
        country: detectCountryFromText(group, name),
        streamUrl: makeStalkerUrl(ch.cmd, 'itv'),
        isAdult: isAdultText(group, name),
        isKids: isKidsText(group, name),
        isSport: isSportText(group, name),
      };
    });

    const films: FilmItem[] = (json.vod || []).map((item: Record<string, any>, idx: number) => {
      const title = String(item.name || item.title || `Film ${idx + 1}`);
      const group = String(item.category_name || item.genre || 'VOD');
      return {
        id: `${sub.id}_stk_vod_${item.id || idx}`,
        subscriptionId: sub.id,
        title,
        poster: String(item.screenshot_uri || item.logo || item.cover || POSTER_ARTWORKS.nebula),
        category: group,
        country: detectCountryFromText(group, title),
        year: String(item.year || '2025'),
        genre: group,
        duration: String(item.time || 'VOD'),
        synopsis: String(item.description || title),
        streamUrl: makeStalkerUrl(item.cmd, 'vod'),
        isKids: isKidsText(group, title),
      };
    });

    const series: SeriesItem[] = (json.series || []).map((item: Record<string, any>, idx: number) => {
      const title = String(item.name || item.title || `Series ${idx + 1}`);
      const group = String(item.category_name || item.genre || 'Series');
      const rawEpisodes = Array.isArray(item.episodes) ? item.episodes : [];
      const episodes = rawEpisodes.map((ep: Record<string, any>, epIndex: number) => {
        const seasonNumber = Math.max(1, Number(ep.season || ep.season_number || 1));
        const episodeNumber = Math.max(1, Number(ep.episode || ep.episode_num || epIndex + 1));
        return {
          id: `${sub.id}_stk_ep_${ep.id || epIndex}`,
          seasonNumber,
          episodeNumber,
          title: String(ep.name || ep.title || `${title} — Épisode ${episodeNumber}`),
          duration: String(ep.time || '45 min'),
          synopsis: String(ep.description || title),
          streamUrl: makeStalkerUrl(ep.cmd, 'series'),
        };
      });
      const seasons: Record<number, any[]> = {};
      for (const ep of episodes) (seasons[ep.seasonNumber] ||= []).push(ep);
      return {
        id: `${sub.id}_stk_series_${item.id || idx}`,
        subscriptionId: sub.id,
        title,
        poster: String(item.cover || item.screenshot_uri || POSTER_ARTWORKS.medina),
        category: group,
        country: detectCountryFromText(group, title),
        year: String(item.year || '2025'),
        genre: group,
        synopsis: String(item.description || title),
        isKids: isKidsText(group, title),
        seasons,
      };
    });

    const updatedSub: Subscription = {
      ...sub,
      status: 'connected',
      errorMessage: undefined,
      expiresAt: json.expiresAt ?? null,
      daysRemaining: json.daysRemaining ?? null,
      lastSyncedAt: new Date().toISOString(),
      counts: {
        live: liveChannels.length,
        films: films.length,
        series: series.length,
      },
    };

    return { updatedSub, data: { liveChannels, films, series } };
  }

  throw new Error('UNSUPPORTED_PROTOCOL');
}

export async function fetchXtreamChannelEpg(
  sub: Subscription,
  streamId: string
): Promise<{ current?: EpgProgram; next?: EpgProgram }> {
  if (sub.type !== 'xtream' || !sub.username || !sub.password) return {};
  try {
    const params = new URLSearchParams({
      serverUrl: sub.serverUrl,
      username: sub.username,
      password: sub.password,
      streamId,
    });
    const r = await fetch(`/api/iptv/epg?${params.toString()}`);
    const json = await r.json();
    const list = json.listings || [];
    if (!Array.isArray(list) || list.length === 0) return {};

    const decodeTitle = (raw: unknown) => {
      const str = String(raw || '');
      try {
        return decodeURIComponent(escape(atob(str)));
      } catch {
        return str;
      }
    };

    const toEntry = (item: Record<string, unknown>, i: number): EpgProgram => ({
      id: String(item.id || i),
      title: decodeTitle(item.title),
      start: String(item.start || '').slice(11, 16),
      end: String(item.end || '').slice(11, 16),
      description: decodeTitle(item.description),
    });

    return {
      current: list[0] ? toEntry(list[0], 0) : undefined,
      next: list[1] ? toEntry(list[1], 1) : undefined,
    };
  } catch {
    return {};
  }
}
