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

    const json = await res.json();
    if (!res.ok || !json.ok) {
      throw new Error(json.error || 'XTREAM_CONNECTION_ERROR');
    }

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
        streamUrl: `${base}/live/${encodeURIComponent(sub.username || '')}/${encodeURIComponent(sub.password || '')}/${streamId}.m3u8`,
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

    const series: SeriesItem[] = (json.series || []).map((item: Record<string, unknown>, idx: number) => {
      const title = String(item.name || `Series ${idx + 1}`);
      const category = serCatMap.get(String(item.category_id)) || 'Series';
      const sid = String(item.series_id || idx + 1);
      return {
        id: `${sub.id}_ser_${sid}`,
        subscriptionId: sub.id,
        title,
        poster: typeof item.cover === 'string' && item.cover ? item.cover : POSTER_ARTWORKS.medina,
        category,
        country: detectCountryFromText(category, title),
        year: String(item.releaseDate || '2025').slice(0, 4),
        genre: String(item.genre || category),
        synopsis: String(item.plot || `${title} — ${category}`),
        isNew: idx < 10,
        isPopular: idx < 15,
        isKids: isKidsText(category, title),
        seasons: {
          1: [
            {
              id: `${sub.id}_ser_${sid}_e1`,
              seasonNumber: 1,
              episodeNumber: 1,
              title: `${title} — Épisode 1`,
              duration: '45 min',
              synopsis: String(item.plot || title),
              streamUrl: `${base}/series/${encodeURIComponent(sub.username || '')}/${encodeURIComponent(sub.password || '')}/${sid}.mp4`,
            },
          ],
        },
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
    const json = await res.json();
    if (!res.ok || !json.ok) {
      throw new Error(json.error || 'M3U_PARSE_ERROR');
    }

    const liveChannels: LiveChannel[] = [];
    const films: FilmItem[] = [];
    const series: SeriesItem[] = [];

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
        series.push({
          id: `${sub.id}_${item.id}`,
          subscriptionId: sub.id,
          title: name,
          poster: item.logo || POSTER_ARTWORKS.medina,
          category: group,
          country,
          year: '2025',
          genre: group,
          synopsis: `${name} (${group})`,
          isNew: series.length < 10,
          isKids: isKidsText(group, name),
          seasons: {
            1: [
              {
                id: `${sub.id}_${item.id}_e1`,
                seasonNumber: 1,
                episodeNumber: 1,
                title: name,
                duration: '42 min',
                synopsis: group,
                streamUrl: item.url,
              },
            ],
          },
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
    const json = await res.json();
    if (!res.ok || !json.ok) {
      throw new Error(json.error || 'STALKER_CONNECTION_ERROR');
    }

    const liveChannels: LiveChannel[] = (json.channels || []).map((ch: Record<string, unknown>, idx: number) => {
      const name = String(ch.name || `Stalker Channel ${idx + 1}`);
      const group = String(ch.tv_genre_id || 'Stalker TV');
      const cmd = String(ch.cmd || '');
      const cleanCmd = cmd.replace(/^ffmpeg\s+/i, '').trim();
      return {
        id: `${sub.id}_stk_${ch.id || idx}`,
        subscriptionId: sub.id,
        name,
        logo: typeof ch.logo === 'string' ? ch.logo : '',
        group,
        country: detectCountryFromText(group, name),
        streamUrl: cleanCmd.startsWith('http') ? cleanCmd : `${sub.serverUrl}`,
        isAdult: isAdultText(group, name),
        isKids: isKidsText(group, name),
        isSport: isSportText(group, name),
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
        films: 0,
        series: 0,
      },
    };

    return { updatedSub, data: { liveChannels, films: [], series: [] } };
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
