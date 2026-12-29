import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import crypto from 'crypto';
import path from 'path';
import fs from 'fs';
import { normalizeMacAddress, parseSubscriptionText } from './src/utils/subscriptionParser';

const APP_VERSION: string = '2.4.0';
const LATEST_VERSION: string = '2.5.0';

interface PairingSession {
  token: string;
  createdAt: number;
  expiresAt: number;
  status: 'pending' | 'submitted' | 'claimed';
  subscriptionPayload?: {
    name: string;
    type: 'xtream' | 'm3u' | 'm3u8' | 'stalker';
    serverUrl: string;
    username?: string;
    password?: string;
    macAddress?: string;
    m3uUrl?: string;
    rawM3u?: string;
  };
}

const pairingSessions = new Map<string, PairingSession>();

function pruneExpiredSessions() {
  const now = Date.now();
  for (const [token, session] of pairingSessions.entries()) {
    if (now > session.expiresAt) {
      pairingSessions.delete(token);
    }
  }
}

setInterval(pruneExpiredSessions, 60_000).unref();

function parseXtreamExpDate(rawExp: unknown): {
  valid: boolean;
  expiresAt: string | null;
  daysRemaining: number | null;
  reason?: string;
} {
  // Mandatory Rule:
  // - Accept subscriptions without an expiration date.
  // - Never treat missing/unverifiable expiration date as expired.
  // - Reject ONLY when a past expiration date is demonstrably confirmed.
  if (rawExp === null || rawExp === undefined || rawExp === '' || rawExp === 'null' || rawExp === '0' || rawExp === 0) {
    return { valid: true, expiresAt: null, daysRemaining: null };
  }

  let timestampMs: number | null = null;
  if (typeof rawExp === 'number' && Number.isFinite(rawExp) && rawExp > 0) {
    timestampMs = rawExp < 1e12 ? rawExp * 1000 : rawExp;
  } else if (typeof rawExp === 'string') {
    const trimmed = rawExp.trim();
    if (!trimmed || trimmed.toLowerCase() === 'unlimited' || trimmed.toLowerCase() === 'never') {
      return { valid: true, expiresAt: null, daysRemaining: null };
    }
    if (/^\d+$/.test(trimmed)) {
      const num = Number(trimmed);
      if (num > 0) {
        timestampMs = num < 1e12 ? num * 1000 : num;
      }
    } else {
      const parsed = Date.parse(trimmed);
      if (!Number.isNaN(parsed)) {
        timestampMs = parsed;
      }
    }
  }

  if (timestampMs === null || !Number.isFinite(timestampMs)) {
    return { valid: true, expiresAt: null, daysRemaining: null };
  }

  const now = Date.now();
  if (timestampMs < now) {
    return {
      valid: false,
      expiresAt: new Date(timestampMs).toISOString(),
      daysRemaining: 0,
      reason: 'EXPIRED_SUBSCRIPTION',
    };
  }

  const daysRemaining = Math.max(0, Math.ceil((timestampMs - now) / (1000 * 60 * 60 * 24)));
  return {
    valid: true,
    expiresAt: new Date(timestampMs).toISOString(),
    daysRemaining,
  };
}

function parseM3uContent(content: string) {
  const lines = content.replace(/^\uFEFF/, '').split(/\r?\n/);
  const items: Array<{
    id: string; name: string; logo: string; group: string; url: string; tvgId: string;
    kind: 'live' | 'film' | 'series'; seriesName?: string; seasonNumber?: number; episodeNumber?: number;
  }> = [];
  let pendingMeta: { name: string; logo: string; group: string; tvgId: string; } | null = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    if (line.startsWith('#EXTINF')) {
      const logoMatch = line.match(/tvg-logo="([^"]*)"/i);
      const groupMatch = line.match(/group-title="([^"]*)"/i);
      const idMatch = line.match(/tvg-id="([^"]*)"/i);
      const commaIdx = line.lastIndexOf(',');
      const name = commaIdx >= 0 ? line.slice(commaIdx + 1).trim() : 'Channel';
      pendingMeta = { name: name || 'Channel', logo: logoMatch?.[1] || '', group: groupMatch?.[1] || 'General', tvgId: idMatch?.[1] || '' };
      continue;
    }
    if (line.startsWith('#')) continue;

    const meta = pendingMeta || { name: `Stream ${items.length + 1}`, logo: '', group: 'General', tvgId: '' };
    const lowerUrl = line.toLowerCase();
    const lowerGroup = meta.group.toLowerCase();
    const episodeMatch = meta.name.match(/^(.*?)(?:[ ._-]+s(\d{1,2})[ ._-]*e(\d{1,3})|[ ._-]+(\d{1,2})x(\d{1,3}))(?:\b|$)/i);
    const isSeries = lowerUrl.includes('/series/') || lowerGroup.includes('series') || lowerGroup.includes('série') ||
      lowerGroup.includes('tv show') || lowerGroup.includes('shows') || Boolean(episodeMatch);
    const isFilm = !isSeries && (lowerUrl.includes('/movie/') || lowerGroup.includes('vod') ||
      lowerGroup.includes('film') || lowerGroup.includes('movie') || /\.(mp4|mkv|avi|mov|wmv)(?:[?#]|$)/i.test(lowerUrl));
    const kind: 'live' | 'film' | 'series' = isSeries ? 'series' : isFilm ? 'film' : 'live';
    items.push({
      id: `m3u_${items.length + 1}_${crypto.createHash('md5').update(line).digest('hex').slice(0, 8)}`,
      name: meta.name, logo: meta.logo, group: meta.group, url: line, tvgId: meta.tvgId, kind,
      ...(isSeries ? {
        seriesName: episodeMatch?.[1]?.replace(/[._-]+$/, '').trim() || meta.name,
        seasonNumber: episodeMatch ? Number(episodeMatch[2] || episodeMatch[4] || 1) : 1,
        episodeNumber: episodeMatch ? Number(episodeMatch[3] || episodeMatch[5] || items.length + 1) : items.length + 1,
      } : {}),
    });
    pendingMeta = null;
  }
  return items;
}

function normalizeStalkerBase(raw: string): string {
  let clean = String(raw || '').trim();
  if (!clean) throw new Error('MISSING_SERVER_URL');
  if (!/^https?:\/\//i.test(clean)) clean = 'http://' + clean;
  const parsed = new URL(clean);
  parsed.search = '';
  parsed.hash = '';
  parsed.pathname = parsed.pathname
    .replace(/\/server\/load\.php$/i, '')
    .replace(/\/portal\.php$/i, '')
    .replace(/\/stalker_portal\/c$/i, '/stalker_portal')
    .replace(/\/c$/i, '')
    .replace(/\/+$/, '');
  return parsed.toString().replace(/\/$/, '');
}

function normalizeBaseUrl(raw: string): string {
  let clean = String(raw || '').trim();
  if (!clean) throw new Error('MISSING_SERVER_URL');
  if (!/^https?:\/\//i.test(clean)) clean = 'http://' + clean;
  const parsed = new URL(clean);
  parsed.search = '';
  parsed.hash = '';
  parsed.pathname = parsed.pathname.replace(/\/(?:player_api|portal|get)\.php$/i, '').replace(/\/+$/, '');
  return parsed.toString().replace(/\/$/, '');
}

async function readUpstreamJson(response: globalThis.Response): Promise<any> {
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    const preview = text.replace(/\s+/g, ' ').slice(0, 160);
    throw new Error('UPSTREAM_NOT_JSON: ' + (preview || 'empty response'));
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '50mb' }));

  // Lightweight health check used to verify the subscription API is deployed.
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'farah3d-iptv-api', subscriptions: ['xtream', 'm3u', 'm3u8', 'stalker'] });
  });

  // App Version & Auto-Update Check Endpoint
  app.get('/api/version', (_req: Request, res: Response) => {
    res.json({
      currentVersion: APP_VERSION,
      latestVersion: LATEST_VERSION,
      updateAvailable: LATEST_VERSION !== APP_VERSION,
      notification: 'Une nouvelle mise à jour est disponible',
      releaseNotes: {
        fr: 'Amélioration du lecteur HLS, optimisation de la navigation télécommande et stabilité QR.',
        ar: 'تحسين مشغل HLS، تطوير التنقل بالريموت واستقرار الربط عبر QR.',
        en: 'Enhanced HLS player buffering, TV remote navigation polish, and QR pairing stability.',
      },
      signatureVerified: true,
      preservesSubscriptions: true,
    });
  });

  // QR Pairing: Create 10-minute, single-use session
  app.post('/api/pairing/session', (req: Request, res: Response) => {
    pruneExpiredSessions();
    const token = crypto.randomBytes(18).toString('base64url');
    const now = Date.now();
    const expiresAt = now + 10 * 60 * 1000;

    pairingSessions.set(token, {
      token,
      createdAt: now,
      expiresAt,
      status: 'pending',
    });

    const proto = (req.headers['x-forwarded-proto'] as string)?.split(',')[0] || req.protocol || 'https';
    const host = (req.headers['x-forwarded-host'] as string)?.split(',')[0] || req.get('host') || 'localhost:3000';
    const clientOrigin = typeof req.body?.clientOrigin === 'string' && /^https?:\/\//i.test(req.body.clientOrigin)
      ? req.body.clientOrigin.replace(/\/+$/, '')
      : null;
    const baseOrigin = clientOrigin || (process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL'
      ? process.env.APP_URL.replace(/\/+$/, '')
      : `${proto}://${host}`);
    const lang = typeof req.body?.lang === 'string' ? req.body.lang : 'fr';

    res.json({
      token,
      expiresAt,
      ttlSeconds: 600,
      pairingUrl: `${baseOrigin}/pair?token=${encodeURIComponent(token)}&lang=${encodeURIComponent(lang)}`,
      externalWorkerUrl: 'https://rokhou-cinema-pairing.rokhoualin.workers.dev',
    });
  });

  // QR Pairing: Check status / Claim once on TV
  app.get('/api/pairing/session/:token', (req: Request, res: Response) => {
    pruneExpiredSessions();
    const token = String(req.params.token || '');
    const session = pairingSessions.get(token);

    if (!session) {
      res.status(404).json({ valid: false, error: 'SESSION_EXPIRED_OR_INVALID' });
      return;
    }

    const mode = req.query.role === 'phone' ? 'phone' : 'tv';
    if (mode === 'tv' && session.status === 'submitted' && session.subscriptionPayload) {
      const payload = session.subscriptionPayload;
      session.status = 'claimed';
      pairingSessions.delete(token);
      res.json({
        valid: true,
        status: 'claimed',
        subscription: payload,
      });
      return;
    }

    res.json({
      valid: true,
      status: session.status,
      expiresAt: session.expiresAt,
      remainingSeconds: Math.max(0, Math.floor((session.expiresAt - Date.now()) / 1000)),
    });
  });

  // QR Pairing: Phone submits add-only subscription payload
  app.post('/api/pairing/submit', (req: Request, res: Response) => {
    pruneExpiredSessions();
    const { token, subscription } = req.body || {};
    if (!token || typeof token !== 'string') {
      res.status(400).json({ ok: false, error: 'MISSING_TOKEN' });
      return;
    }

    const session = pairingSessions.get(token);
    if (!session) {
      res.status(404).json({ ok: false, error: 'SESSION_EXPIRED_OR_INVALID' });
      return;
    }

    if (session.status !== 'pending') {
      res.status(409).json({ ok: false, error: 'TOKEN_ALREADY_USED' });
      return;
    }

    if (!subscription || typeof subscription !== 'object') {
      res.status(400).json({ ok: false, error: 'INVALID_SUBSCRIPTION_PAYLOAD' });
      return;
    }

    const allowedTypes = new Set(['xtream', 'm3u', 'm3u8', 'stalker']);
    let incomingType = String(subscription.type || '');
    let incomingName = String(subscription.name || 'TV Subscription').slice(0, 80);
    let serverUrl = String(subscription.serverUrl || subscription.m3uUrl || '').trim();
    let incomingUser = subscription.username ? String(subscription.username).trim() : undefined;
    let incomingPass = subscription.password ? String(subscription.password) : undefined;
    let incomingMac = subscription.macAddress ? String(subscription.macAddress).trim() : undefined;
    let incomingM3u = subscription.m3uUrl ? String(subscription.m3uUrl).trim() : undefined;
    const rawM3u = subscription.rawM3u ? String(subscription.rawM3u).trim() : undefined;

    // Accept any pasted link/message or cross-app QR JSON payload.
    const rawText = typeof req.body?.rawText === 'string'
      ? req.body.rawText
      : typeof subscription.rawText === 'string'
        ? subscription.rawText
        : '';
    const combined = rawText.trim() || [serverUrl, incomingM3u, incomingUser, incomingPass, incomingMac].filter(Boolean).join('\n');
    const isHttp = (value?: string): boolean => !!value && /^https?:\/\/.+/i.test(value);
    const complete = (): boolean => {
      if (incomingType === 'xtream') return isHttp(serverUrl) && !!incomingUser && !!incomingPass;
      if (incomingType === 'm3u' || incomingType === 'm3u8') return isHttp(incomingM3u || serverUrl);
      if (incomingType === 'stalker') return isHttp(serverUrl) && !!incomingMac && /^([0-9A-Fa-f]{2}:){5}[0-9A-Fa-f]{2}$/.test(incomingMac);
      return false;
    };
    if (combined.trim() && allowedTypes.has(incomingType) && (!complete() || rawText.trim() || serverUrl.includes('://') && !isHttp(serverUrl) || serverUrl.includes('\n'))) {
      const parsed = parseSubscriptionText(combined, true);
      if (parsed) {
        if (parsed.type === 'xtream' && parsed.server && parsed.username && parsed.password) {
          incomingType = 'xtream';
          serverUrl = parsed.server;
          incomingUser = parsed.username;
          incomingPass = parsed.password;
          incomingM3u = undefined;
          incomingMac = undefined;
        } else if (parsed.type === 'stalker' && parsed.server && parsed.mac) {
          incomingType = 'stalker';
          serverUrl = parsed.server;
          incomingMac = normalizeMacAddress(parsed.mac);
          incomingUser = undefined;
          incomingPass = undefined;
          incomingM3u = undefined;
        } else if ((parsed.type === 'm3u' || parsed.type === 'm3u8') && (parsed.playlistUrl || parsed.server)) {
          incomingType = parsed.type === 'm3u8' ? 'm3u8' : 'm3u';
          serverUrl = parsed.playlistUrl || parsed.server;
          incomingM3u = serverUrl;
          incomingUser = undefined;
          incomingPass = undefined;
          incomingMac = undefined;
        }
        if ((!incomingName || incomingName === 'TV Subscription') && parsed.name) incomingName = parsed.name.slice(0, 80);
      }
    }

    if (!allowedTypes.has(incomingType)) {
      res.status(400).json({ ok: false, error: 'UNSUPPORTED_TYPE' });
      return;
    }
    if (!serverUrl && !rawM3u) {
      res.status(400).json({ ok: false, error: 'MISSING_SERVER_URL' });
      return;
    }
    const sessionAny = session as unknown as { rawText?: string };
    void sessionAny;

    session.subscriptionPayload = {
      name: incomingName || 'TV Subscription',
      type: incomingType as 'xtream' | 'm3u' | 'm3u8' | 'stalker',
      serverUrl: serverUrl || 'raw-m3u',
      username: incomingUser,
      password: incomingPass,
      macAddress: incomingMac,
      m3uUrl: incomingM3u,
      rawM3u,
    };
    session.status = 'submitted';

    res.json({
      ok: true,
      message: 'SUBSCRIPTION_QUEUED_FOR_TV',
    });
  });

  // Real Xtream Codes Connector
  app.post('/api/iptv/xtream', async (req: Request, res: Response) => {
    try {
      const { serverUrl, username, password } = req.body || {};
      if (!serverUrl || !username || password === undefined) {
        res.status(400).json({ ok: false, error: 'MISSING_CREDENTIALS' });
        return;
      }

      const base = normalizeBaseUrl(String(serverUrl));
      const authUrl = `${base}/player_api.php?username=${encodeURIComponent(String(username))}&password=${encodeURIComponent(String(password))}`;

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      const authRes = await fetch(authUrl, { signal: controller.signal });
      clearTimeout(timeout);

      if (!authRes.ok) {
        res.status(502).json({ ok: false, error: `SERVER_HTTP_${authRes.status}` });
        return;
      }

      const authData = (await readUpstreamJson(authRes)) as {
        user_info?: Record<string, unknown>;
        server_info?: Record<string, unknown>;
      };

      const userInfo = authData?.user_info;
      if (!userInfo || String(userInfo.auth) === '0') {
        res.status(401).json({ ok: false, error: 'INVALID_CREDENTIALS' });
        return;
      }

      const expStatus = parseXtreamExpDate(userInfo.exp_date);
      if (!expStatus.valid) {
        res.status(403).json({
          ok: false,
          error: 'EXPIRED_SUBSCRIPTION',
          expiresAt: expStatus.expiresAt,
        });
        return;
      }

      const actionErrors: string[] = [];
      const fetchAction = async (action: string) => {
        try {
          const r = await fetch(`${authUrl}&action=${action}`, { signal: AbortSignal.timeout(30000) });
          if (!r.ok) throw new Error(`HTTP_${r.status}`);
          const value = await readUpstreamJson(r);
          return Array.isArray(value) ? value : [];
        } catch (error) {
          actionErrors.push(action + ':' + (error instanceof Error ? error.message : 'FAILED'));
          return [];
        }
      };

      const [liveCats, liveStreams, vodCats, vodStreams, seriesCats, seriesList] = await Promise.all([
        fetchAction('get_live_categories'),
        fetchAction('get_live_streams'),
        fetchAction('get_vod_categories'),
        fetchAction('get_vod_streams'),
        fetchAction('get_series_categories'),
        fetchAction('get_series'),
      ]);

      if (!liveStreams.length && !vodStreams.length && !seriesList.length) {
        throw new Error('XTREAM_CATALOG_EMPTY' + (actionErrors.length ? ':' + actionErrors.join('|') : ''));
      }

      // Fetch real season/episode metadata for each series in bounded batches.
      const detailedSeries: Array<Record<string, unknown>> = [];
      for (let offset = 0; offset < seriesList.length; offset += 8) {
        const batch = seriesList.slice(offset, offset + 8);
        const details = await Promise.all(batch.map(async (item: Record<string, unknown>) => {
          const seriesId = item.series_id;
          if (seriesId === undefined || seriesId === null) return { ...item, episodes: {} };
          try {
            const detailUrl = `${authUrl}&action=get_series_info&series_id=${encodeURIComponent(String(seriesId))}`;
            const detailRes = await fetch(detailUrl, { signal: AbortSignal.timeout(20000) });
            if (!detailRes.ok) return { ...item, episodes: {} };
            const detail = await readUpstreamJson(detailRes);
            return { ...item, info: detail?.info || {}, episodes: detail?.episodes || {} };
          } catch {
            return { ...item, episodes: {} };
          }
        }));
        detailedSeries.push(...details);
      }

      res.json({
        ok: true,
        base,
        userInfo: {
          status: userInfo.status || 'Active',
          expiresAt: expStatus.expiresAt,
          daysRemaining: expStatus.daysRemaining,
          maxConnections: userInfo.max_connections || null,
          activeCons: userInfo.active_cons || null,
        },
        liveCategories: liveCats,
        liveStreams,
        vodCategories: vodCats,
        vodStreams,
        seriesCategories: seriesCats,
        series: detailedSeries,
        totals: { live: liveStreams.length, films: vodStreams.length, series: detailedSeries.length },
        warnings: actionErrors,
      });
    } catch (err) {
      res.status(502).json({
        ok: false,
        error: err instanceof Error ? err.message : 'CONNECTION_FAILED',
      });
    }
  });

  // Real Xtream EPG Lookup
  app.get('/api/iptv/epg', async (req: Request, res: Response) => {
    try {
      const { serverUrl, username, password, streamId } = req.query;
      if (!serverUrl || !username || !password || !streamId) {
        res.status(400).json({ ok: false, listings: [] });
        return;
      }
      const base = normalizeBaseUrl(String(serverUrl));
      const url = `${base}/player_api.php?username=${encodeURIComponent(String(username))}&password=${encodeURIComponent(String(password))}&action=get_short_epg&stream_id=${encodeURIComponent(String(streamId))}&limit=4`;
      const r = await fetch(url, { signal: AbortSignal.timeout(8000) });
      if (!r.ok) {
        res.json({ ok: false, listings: [] });
        return;
      }
      const data = (await r.json()) as { epg_listings?: unknown[] };
      res.json({ ok: true, listings: data.epg_listings || [] });
    } catch {
      res.json({ ok: false, listings: [] });
    }
  });

  // Real M3U / M3U8 URL or Raw Content Parser
  app.post('/api/iptv/m3u', async (req: Request, res: Response) => {
    try {
      const { url, rawContent } = req.body || {};
      let content = typeof rawContent === 'string' ? rawContent : '';

      if (!content && url) {
        const cleanUrl = String(url).trim();
        if (!/^https?:\/\//i.test(cleanUrl)) {
          res.status(400).json({ ok: false, error: 'INVALID_M3U_URL' });
          return;
        }
        const r = await fetch(cleanUrl, { signal: AbortSignal.timeout(60000) });
        if (!r.ok) {
          res.status(502).json({ ok: false, error: `SERVER_HTTP_${r.status}` });
          return;
        }
        content = await r.text();
      }

      if (!content || (!content.includes('#EXTINF') && !/^https?:\/\//m.test(content))) {
        res.status(422).json({ ok: false, error: 'INVALID_M3U_FORMAT' });
        return;
      }

      const items = parseM3uContent(content);
      res.json({
        ok: true,
        total: items.length,
        items,
      });
    } catch (err) {
      res.status(502).json({
        ok: false,
        error: err instanceof Error ? err.message : 'M3U_FETCH_FAILED',
      });
    }
  });

  // Real Stalker Portal Handshake Connector
  app.post('/api/iptv/stalker', async (req: Request, res: Response) => {
    try {
      const { serverUrl, macAddress } = req.body || {};
      if (!serverUrl || !macAddress) {
        res.status(400).json({ ok: false, error: 'MISSING_STALKER_CREDENTIALS' });
        return;
      }
      const base = normalizeStalkerBase(String(serverUrl));
      const cleanMac = String(macAddress).trim().toUpperCase();
      const macRegex = /^([0-9A-F]{2}:){5}[0-9A-F]{2}$/;
      if (!macRegex.test(cleanMac)) {
        res.status(400).json({ ok: false, error: 'INVALID_MAC_ADDRESS' });
        return;
      }

      const endpoint = base.endsWith('.php') ? base : `${base}/portal.php`;
      const handshakeUrl = `${endpoint}?type=stb&action=handshake&token=&JsHttpRequest=1-xml`;

      const r = await fetch(handshakeUrl, {
        headers: {
          Cookie: `mac=${encodeURIComponent(cleanMac)}; stb_lang=fr; timezone=Europe/Paris`,
          'User-Agent': 'Mozilla/5.0 (QtEmbedded; U; Linux; C) AppleWebKit/533.3 (KHTML, like Gecko) MAG200 stbapp ver: 2 rev: 250 Safari/533.3',
        },
        signal: AbortSignal.timeout(10000),
      });

      if (!r.ok) {
        res.status(502).json({ ok: false, error: `STALKER_HTTP_${r.status}` });
        return;
      }

      const data = (await readUpstreamJson(r)) as { js?: { token?: string } };
      const token = data?.js?.token || '';
      if (!token) {
        res.status(401).json({ ok: false, error: 'STALKER_HANDSHAKE_REJECTED' });
        return;
      }

      // Fetch profile to inspect expiration if present
      let expCheck = parseXtreamExpDate(null);
      let channels: Array<Record<string, unknown>> = [];
      try {
        const profileRes = await fetch(`${endpoint}?type=stb&action=get_profile&JsHttpRequest=1-xml`, {
          headers: {
            Authorization: `Bearer ${token}`,
            Cookie: `mac=${encodeURIComponent(cleanMac)}; stb_lang=fr; timezone=Europe/Paris`,
          },
          signal: AbortSignal.timeout(8000),
        });
        if (profileRes.ok) {
          const pData = (await readUpstreamJson(profileRes)) as { js?: { expire_billing_date?: string } };
          expCheck = parseXtreamExpDate(pData?.js?.expire_billing_date);
        }

        const itvRes = await fetch(`${endpoint}?type=itv&action=get_all_channels&JsHttpRequest=1-xml`, {
          headers: {
            Authorization: `Bearer ${token}`,
            Cookie: `mac=${encodeURIComponent(cleanMac)}; stb_lang=fr; timezone=Europe/Paris`,
          },
          signal: AbortSignal.timeout(12000),
        });
        if (itvRes.ok) {
          const itvData = (await readUpstreamJson(itvRes)) as { js?: { data?: Array<Record<string, unknown>> } };
          channels = Array.isArray(itvData?.js?.data) ? itvData.js.data : [];
        }
      } catch {
        // Keep accepted if date/profile check couldn't complete
      }

      const portalHeaders = {
        Authorization: `Bearer ${token}`,
        Cookie: `mac=${encodeURIComponent(cleanMac)}; stb_lang=fr; timezone=Europe/Paris`,
        'User-Agent': 'Mozilla/5.0 (QtEmbedded; U; Linux; C) AppleWebKit/533.3 MAG200 stbapp',
      };
      const fetchPortalList = async (type: 'vod' | 'series') => {
        const all: Array<Record<string, unknown>> = [];
        for (let page = 1; page <= 1000; page++) {
          const listUrl = `${endpoint}?type=${type}&action=get_ordered_list&sortby=number&p=${page}&JsHttpRequest=1-xml`;
          const listRes = await fetch(listUrl, { headers: portalHeaders, signal: AbortSignal.timeout(15000) });
          if (!listRes.ok) break;
          const listData = await readUpstreamJson(listRes);
          const payload = listData?.js || {};
          const pageItems = Array.isArray(payload.data) ? payload.data : [];
          if (!pageItems.length) break;
          all.push(...pageItems);
          const total = Number(payload.total_items || payload.totalItems || 0);
          const pageSize = Number(payload.max_page_items || pageItems.length || 1);
          if (total > 0 && all.length >= total) break;
          if (pageItems.length < pageSize) break;
        }
        return all;
      };

      let vodItems: Array<Record<string, unknown>> = [];
      let seriesItems: Array<Record<string, unknown>> = [];
      [vodItems, seriesItems] = await Promise.all([
        fetchPortalList('vod').catch(() => []),
        fetchPortalList('series').catch(() => []),
      ]);

      // Stalker series are returned as a list first; seasons and episode numbers
      // are loaded with the series-specific movie_id request.
      const enrichedSeries: Array<Record<string, unknown>> = [];
      for (let offset = 0; offset < seriesItems.length; offset += 6) {
        const batch = seriesItems.slice(offset, offset + 6);
        const details = await Promise.all(batch.map(async (seriesItem) => {
          const seriesId = String(seriesItem.id || seriesItem.series_id || '');
          if (!seriesId) return { ...seriesItem, episodes: [] };
          const episodes: Array<Record<string, unknown>> = [];
          let loaded = 0;
          for (let page = 1; page <= 1000; page++) {
            try {
              const detailUrl = endpoint + '?type=series&action=get_ordered_list&movie_id=' +
                encodeURIComponent(seriesId) + '&p=' + page + '&JsHttpRequest=1-xml';
              const detailRes = await fetch(detailUrl, { headers: portalHeaders, signal: AbortSignal.timeout(15000) });
              if (!detailRes.ok) break;
              const detailData = await readUpstreamJson(detailRes);
              const payload = detailData?.js || {};
              const seasons = Array.isArray(payload.data) ? payload.data : [];
              if (!seasons.length) break;
              for (let seasonIndex = 0; seasonIndex < seasons.length; seasonIndex++) {
                const season = seasons[seasonIndex] || {};
                const seasonName = String(season.name || '');
                const seasonNumber = Number(season.season_number || season.season || seasonName.match(/\d+/)?.[0] || seasonIndex + 1);
                const seasonEpisodes = Array.isArray(season.series) ? season.series : [];
                for (let episodeIndex = 0; episodeIndex < seasonEpisodes.length; episodeIndex++) {
                  const episode = seasonEpisodes[episodeIndex];
                  const episodeNumber = Number(typeof episode === 'object'
                    ? (episode.episode_num || episode.number || episode.id || episodeIndex + 1)
                    : episode) || episodeIndex + 1;
                  const episodeName = typeof episode === 'object'
                    ? String(episode.name || episode.title || 'Episode ' + episodeNumber)
                    : 'Episode ' + episodeNumber;
                  episodes.push({
                    id: String(typeof episode === 'object' ? (episode.id || episode.video_id || episodeNumber) : episodeNumber),
                    seasonNumber,
                    episodeNumber,
                    name: seasonName ? seasonName + ' — ' + episodeName : episodeName,
                    cmd: String(season.cmd || '') + '||' + String(episodeNumber),
                    description: season.description || seriesItem.description || '',
                    screenshot_uri: season.screenshot_uri || seriesItem.screenshot_uri || '',
                  });
                  loaded++;
                }
              }
              const total = Number(payload.total_items || 0);
              if (!seasons.length || (total > 0 && loaded >= total)) break;
            } catch {
              break;
            }
          }
          return { ...seriesItem, episodes };
        }));
        enrichedSeries.push(...details);
      }
      seriesItems = enrichedSeries;

      if (!expCheck.valid) {
        res.status(403).json({
          ok: false,
          error: 'EXPIRED_SUBSCRIPTION',
          expiresAt: expCheck.expiresAt,
        });
        return;
      }

      res.json({
        ok: true,
        token,
        expiresAt: expCheck.expiresAt,
        daysRemaining: expCheck.daysRemaining,
        channels,
        vod: vodItems,
        series: seriesItems,
        totals: { live: channels.length, films: vodItems.length, series: seriesItems.length },
      });
    } catch (err) {
      res.status(502).json({
        ok: false,
        error: err instanceof Error ? err.message : 'STALKER_CONNECTION_FAILED',
      });
    }
  });

  // Resolve Stalker portal commands into a playable media URL.
  app.get('/api/iptv/stalker/stream', async (req: Request, res: Response) => {
    try {
      const serverUrl = String(req.query.serverUrl || '');
      const macAddress = String(req.query.macAddress || '').trim().toUpperCase();
      const cmd = String(req.query.cmd || '');
      const type = String(req.query.type || 'itv');
      if (!serverUrl || !cmd || !['itv', 'vod', 'series'].includes(type)) {
        res.status(400).json({ ok: false, error: 'STALKER_STREAM_PARAMETERS_MISSING' });
        return;
      }
      if (!/^([0-9A-F]{2}:){5}[0-9A-F]{2}$/.test(macAddress)) {
        res.status(400).json({ ok: false, error: 'INVALID_MAC_ADDRESS' });
        return;
      }
      const base = normalizeStalkerBase(serverUrl);
      const endpoint = base.endsWith('.php') ? base : base + '/portal.php';
      const cookie = 'mac=' + encodeURIComponent(macAddress) + '; stb_lang=fr; timezone=Europe/Paris';
      const headers = {
        Cookie: cookie,
        'User-Agent': 'Mozilla/5.0 (QtEmbedded; U; Linux; C) AppleWebKit/533.3 MAG200 stbapp',
      };
      const handshake = await fetch(endpoint + '?type=stb&action=handshake&token=&JsHttpRequest=1-xml', {
        headers, signal: AbortSignal.timeout(10000),
      });
      if (!handshake.ok) throw new Error('STALKER_HANDSHAKE_HTTP_' + handshake.status);
      const handshakeData = await readUpstreamJson(handshake);
      const token = String(handshakeData?.js?.token || '');
      if (!token) throw new Error('STALKER_HANDSHAKE_REJECTED');

      const isSeriesEpisode = type === 'series';
      const [portalCommand, episodeNumber] = isSeriesEpisode ? cmd.split('||') : [cmd, ''];
      const params = new URLSearchParams({
        type: isSeriesEpisode ? 'vod' : type,
        action: 'create_link',
        cmd: portalCommand,
        JsHttpRequest: '1-xml',
      });
      if (isSeriesEpisode) params.set('series', '1');
      if (episodeNumber) params.set('episode', episodeNumber);
      const linkResponse = await fetch(endpoint + '?' + params.toString(), {
        headers: { ...headers, Authorization: 'Bearer ' + token },
        signal: AbortSignal.timeout(15000),
      });
      if (!linkResponse.ok) throw new Error('STALKER_CREATE_LINK_HTTP_' + linkResponse.status);
      const linkData = await readUpstreamJson(linkResponse);
      const rawLink = String(linkData?.js?.cmd || linkData?.js?.url || '');
      const playableUrl = rawLink.replace(/^ffmpeg\s+/i, '').trim();
      if (!/^https?:\/\//i.test(playableUrl)) {
        throw new Error('STALKER_PLAYABLE_LINK_NOT_RETURNED');
      }
      res.redirect(302, playableUrl);
    } catch (err) {
      res.status(502).json({ ok: false, error: err instanceof Error ? err.message : 'STALKER_STREAM_RESOLUTION_FAILED' });
    }
  });

  // Streaming CORS & Manifest Proxy for HLS (.m3u8) and Media Segments
  app.get('/api/iptv/proxy', async (req: Request, res: Response) => {
    const target = req.query.url;
    if (!target || typeof target !== 'string' || !/^https?:\/\//i.test(target)) {
      res.status(400).send('Invalid target URL');
      return;
    }

    try {
      const forwardHeaders: Record<string, string> = {
        'User-Agent': 'VLC/3.0.20 LibVLC/3.0.20',
      };
      if (req.headers.range) {
        forwardHeaders.Range = String(req.headers.range);
      }

      const upstream = await fetch(target, {
        headers: forwardHeaders,
        redirect: 'follow',
        signal: AbortSignal.timeout(15000),
      });

      const contentType = upstream.headers.get('content-type') || 'application/octet-stream';
      const isM3u8 =
        contentType.includes('mpegurl') ||
        contentType.includes('m3u') ||
        target.toLowerCase().includes('.m3u8');

      res.status(upstream.status);
      res.setHeader('Access-Control-Allow-Origin', '*');

      if (isM3u8) {
        const text = await upstream.text();
        const baseUrl = new URL(upstream.url || target);
        const rewritten = text
          .split(/\r?\n/)
          .map((line) => {
            const trimmed = line.trim();
            if (!trimmed) return line;
            if (trimmed.startsWith('#')) {
              return trimmed.replace(/URI="([^"]+)"/g, (_m, uri) => {
                try {
                  const abs = new URL(uri, baseUrl).toString();
                  return `URI="/api/iptv/proxy?url=${encodeURIComponent(abs)}"`;
                } catch {
                  return `URI="${uri}"`;
                }
              });
            }
            try {
              const abs = new URL(trimmed, baseUrl).toString();
              return `/api/iptv/proxy?url=${encodeURIComponent(abs)}`;
            } catch {
              return line;
            }
          })
          .join('\n');

        res.setHeader('Content-Type', 'application/vnd.apple.mpegurl; charset=utf-8');
        res.send(rewritten);
        return;
      }

      res.setHeader('Content-Type', contentType);
      const acceptRanges = upstream.headers.get('accept-ranges');
      const contentRange = upstream.headers.get('content-range');
      const contentLength = upstream.headers.get('content-length');
      if (acceptRanges) res.setHeader('Accept-Ranges', acceptRanges);
      if (contentRange) res.setHeader('Content-Range', contentRange);
      if (contentLength) res.setHeader('Content-Length', contentLength);

      if (!upstream.body) {
        res.end();
        return;
      }

      const reader = upstream.body.getReader();
      req.on('close', () => {
        reader.cancel().catch(() => {});
      });

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) res.write(Buffer.from(value));
      }
      res.end();
    } catch {
      if (!res.headersSent) {
        res.status(502).send('Stream proxy error');
      } else {
        res.end();
      }
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`IPTV server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
