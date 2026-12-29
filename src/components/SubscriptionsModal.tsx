import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  CheckCircle2,
  Edit3,
  ExternalLink,
  Plus,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { Subscription, SubscriptionType } from '../types/iptv';
import { Translations } from '../i18n/translations';
import { parseSubscriptionText } from '../utils/subscriptionParser';

interface SubscriptionsModalProps {
  t: Translations;
  subscriptions: Subscription[];
  activeSubId: string;
  onSelectSubscription: (id: string) => void;
  onAddOrUpdateSubscription: (sub: Subscription, isEdit: boolean) => Promise<void>;
  onDeleteSubscription: (id: string) => void;
  onRefreshSubscription: (sub: Subscription) => Promise<void>;
  onClose: () => void;
}

export const SubscriptionsModal: React.FC<SubscriptionsModalProps> = ({
  t,
  subscriptions,
  activeSubId,
  onSelectSubscription,
  onAddOrUpdateSubscription,
  onDeleteSubscription,
  onRefreshSubscription,
  onClose,
}) => {
  const [tab, setTab] = useState<'list' | 'form' | 'qr'>('list');
  const [editingId, setEditingId] = useState<string | null>(null);

  const [subType, setSubType] = useState<Exclude<SubscriptionType, 'demo'>>('xtream');
  const [name, setName] = useState('');
  const [serverUrl, setServerUrl] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [macAddress, setMacAddress] = useState('00:1A:79:');
  const [rawM3u, setRawM3u] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [quickText, setQuickText] = useState('');
  const [quickNotice, setQuickNotice] = useState<string | null>(null);
  const [quickError, setQuickError] = useState<string | null>(null);

  // QR Pairing State
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [pairingUrl, setPairingUrl] = useState<string>('');
  const [pairingToken, setPairingToken] = useState<string>('');
  const [remainingSeconds, setRemainingSeconds] = useState<number>(600);
  const [qrSuccessMsg, setQrSuccessMsg] = useState<string | null>(null);
  const [qrErrorMsg, setQrErrorMsg] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setSubType('xtream');
    setName('');
    setServerUrl('');
    setUsername('');
    setPassword('');
    setMacAddress('00:1A:79:');
    setRawM3u('');
    setFormError(null);
    setQuickText('');
    setQuickNotice(null);
    setQuickError(null);
  };

  const applyQuickText = (raw: string) => {
    const parsed = parseSubscriptionText(raw);
    if (!parsed) {
      setQuickError(t.subscriptions.smartFailed);
      setQuickNotice(null);
      return;
    }
    const nextName = name.trim() || parsed.name || parsed.host || `${parsed.type.toUpperCase()} IPTV`;
    if (parsed.type === 'stalker') {
      if (!parsed.server || !parsed.mac) {
        setQuickError(t.subscriptions.smartFailed);
        setQuickNotice(null);
        return;
      }
      setSubType('stalker');
      setName(nextName);
      setServerUrl(parsed.server);
      setMacAddress(parsed.mac);
      setQuickError(null);
      setQuickNotice(t.subscriptions.smartDetectedStalker);
      return;
    }
    if (parsed.type === 'xtream') {
      setSubType('xtream');
      setName(nextName);
      setServerUrl(parsed.server || serverUrl);
      setUsername(parsed.username || username);
      setPassword(parsed.password || password);
      setQuickError(null);
      setQuickNotice(t.subscriptions.smartDetectedXtream);
      return;
    }
    const url = parsed.playlistUrl || parsed.server;
    if (!url) {
      setQuickError(t.subscriptions.smartFailed);
      setQuickNotice(null);
      return;
    }
    setSubType(parsed.type === 'm3u8' ? 'm3u8' : 'm3u');
    setName(nextName);
    setServerUrl(url);
    setQuickError(null);
    setQuickNotice(t.subscriptions.smartDetectedM3u);
  };

  const startEdit = (sub: Subscription) => {
    if (sub.type === 'demo') return;
    setEditingId(sub.id);
    setSubType(sub.type);
    setName(sub.name);
    setServerUrl(sub.m3uUrl || sub.serverUrl);
    setUsername(sub.username || '');
    setPassword(sub.password || '');
    setMacAddress(sub.macAddress || '00:1A:79:');
    setRawM3u(sub.rawM3u || '');
    setFormError(null);
    setTab('form');
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);

    try {
      const id = editingId || `sub_${Date.now()}`;
      const newSub: Subscription = {
        id,
        name: name.trim() || `${subType.toUpperCase()} IPTV`,
        type: subType,
        serverUrl: serverUrl.trim(),
        username: subType === 'xtream' ? username.trim() : undefined,
        password: subType === 'xtream' ? password : undefined,
        macAddress: subType === 'stalker' ? macAddress.trim() : undefined,
        m3uUrl: subType === 'm3u' || subType === 'm3u8' ? serverUrl.trim() : undefined,
        rawM3u: (subType === 'm3u' || subType === 'm3u8') && rawM3u.trim() ? rawM3u.trim() : undefined,
        status: 'checking',
        expiresAt: null,
        daysRemaining: null,
        addedAt: new Date().toISOString(),
      };

      await onAddOrUpdateSubscription(newSub, Boolean(editingId));
      resetForm();
      setTab('list');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'CONNECTION_ERROR';
      if (msg === 'EXPIRED_SUBSCRIPTION') {
        setFormError(t.subscriptions.expiredError);
      } else {
        setFormError(`${t.subscriptions.errorStatus}: ${msg}`);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const createQrSession = async () => {
    setQrErrorMsg(null);
    setQrSuccessMsg(null);
    try {
      const res = await fetch('/api/pairing/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientOrigin: window.location.origin,
          lang: document.documentElement.lang || 'fr',
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.token) {
        throw new Error('PAIRING_INIT_FAILED');
      }
      setPairingToken(json.token);
      setPairingUrl(json.pairingUrl);
      setRemainingSeconds(json.ttlSeconds || 600);
      const dataUrl = await QRCode.toDataURL(json.pairingUrl, {
        width: 240,
        margin: 2,
        color: {
          dark: '#090912',
          light: '#FFFFFF',
        },
      });
      setQrDataUrl(dataUrl);
    } catch {
      setQrErrorMsg(t.subscriptions.errorStatus);
    }
  };

  useEffect(() => {
    if (tab === 'qr' && !pairingToken) {
      createQrSession();
    }
  }, [tab]);

  // Countdown + Polling for Phone Submission
  useEffect(() => {
    if (tab !== 'qr' || !pairingToken) return;

    const countdown = setInterval(() => {
      setRemainingSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);

    const poller = setInterval(async () => {
      try {
        const res = await fetch(`/api/pairing/session/${encodeURIComponent(pairingToken)}?role=tv`);
        if (!res.ok) return;
        const json = await res.json();
        if (json.status === 'claimed' && json.subscription) {
          const payload = json.subscription;
          const incomingSub: Subscription = {
            id: `sub_qr_${Date.now()}`,
            name: payload.name || 'QR Subscription',
            type: payload.type,
            serverUrl: payload.serverUrl,
            username: payload.username,
            password: payload.password,
            macAddress: payload.macAddress,
            m3uUrl: payload.m3uUrl || (payload.type === 'm3u' || payload.type === 'm3u8' ? payload.serverUrl : undefined),
            rawM3u: payload.rawM3u,
            status: 'checking',
            expiresAt: null,
            daysRemaining: null,
            addedAt: new Date().toISOString(),
          };
          setQrSuccessMsg(t.subscriptions.qrReceived);
          setPairingToken('');
          await onAddOrUpdateSubscription(incomingSub, false);
          setTimeout(() => setTab('list'), 1400);
        }
      } catch {
        // ignore transient poll error
      }
    }, 2500);

    return () => {
      clearInterval(countdown);
      clearInterval(poller);
    };
  }, [tab, pairingToken, onAddOrUpdateSubscription, t.subscriptions.qrReceived]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl bg-[#0d0d16] border border-white/15 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <h2 className="font-display text-xl font-bold text-white">{t.subscriptions.title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 px-6 pt-4 border-b border-white/10">
          <button
            type="button"
            onClick={() => setTab('list')}
            className={`pb-3 px-2 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
              tab === 'list'
                ? 'text-white border-violet-500'
                : 'text-slate-400 border-transparent hover:text-white'
            }`}
          >
            {t.subscriptions.mySubscriptions} ({subscriptions.length})
          </button>
          <button
            type="button"
            onClick={() => {
              resetForm();
              setTab('form');
            }}
            className={`pb-3 px-2 text-sm font-medium border-b-2 transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
              tab === 'form'
                ? 'text-white border-emerald-500'
                : 'text-slate-400 border-transparent hover:text-white'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>{t.subscriptions.addManual}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('qr')}
            className={`pb-3 px-2 text-sm font-medium border-b-2 transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
              tab === 'qr'
                ? 'text-white border-sky-400'
                : 'text-slate-400 border-transparent hover:text-white'
            }`}
          >
            <QrCode className="w-4 h-4" />
            <span>{t.subscriptions.pairQr}</span>
          </button>
        </div>

        {/* Tab Body */}
        <div className="p-6 overflow-y-auto rokhou-scroll flex-1">
          {tab === 'list' && (
            <div className="space-y-3">
              {subscriptions.map((sub) => {
                const isActive = sub.id === activeSubId;
                return (
                  <div
                    key={sub.id}
                    className={`rounded-xl p-4 border transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                      isActive
                        ? 'bg-[#12182b] border-sky-400/70'
                        : 'bg-[#131320] border-white/10'
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-base font-semibold text-white truncate">
                          {sub.name}
                        </span>
                        <span className="text-xs font-medium uppercase text-amber-300">
                          · {sub.type}
                        </span>
                        <span
                          className={`text-xs font-medium ${
                            sub.status === 'connected'
                              ? 'text-emerald-400'
                              : sub.status === 'checking'
                                ? 'text-sky-400'
                                : 'text-rose-400'
                          }`}
                        >
                          ·{' '}
                          {sub.status === 'connected'
                            ? t.subscriptions.connected
                            : sub.status === 'checking'
                              ? t.subscriptions.checking
                              : t.subscriptions.errorStatus}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 tabular-nums">
                        {sub.counts && (
                          <span>
                            {sub.counts.live} {t.subscriptions.channelsCount} · {sub.counts.films}{' '}
                            {t.subscriptions.filmsCount} · {sub.counts.series}{' '}
                            {t.subscriptions.seriesCount}
                          </span>
                        )}
                        <span>
                          {t.subscriptions.expires}:{' '}
                          {sub.expiresAt
                            ? `${sub.expiresAt.slice(0, 10)} (${sub.daysRemaining ?? 0} ${t.home.daysLeft})`
                            : t.subscriptions.unlimited}
                        </span>
                      </div>
                      {sub.errorMessage && (
                        <p className="text-xs text-rose-400">{sub.errorMessage}</p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onSelectSubscription(sub.id)}
                        className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                          isActive
                            ? 'bg-emerald-600 text-white'
                            : 'bg-violet-600 hover:bg-violet-500 text-white'
                        }`}
                      >
                        {isActive ? t.subscriptions.active : t.subscriptions.activate}
                      </button>

                      {sub.type !== 'demo' && (
                        <>
                          <button
                            type="button"
                            onClick={() => onRefreshSubscription(sub)}
                            className="p-2 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 cursor-pointer"
                            title={t.subscriptions.refresh}
                          >
                            <RefreshCw className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => startEdit(sub)}
                            className="p-2 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 cursor-pointer"
                            title={t.subscriptions.edit}
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteSubscription(sub.id)}
                            className="p-2 rounded-lg bg-rose-600/20 hover:bg-rose-600/35 text-rose-300 cursor-pointer"
                            title={t.subscriptions.delete}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'form' && (
            <form onSubmit={handleSubmitForm} className="space-y-4 max-w-xl">
              <div className="rounded-xl border border-sky-400/25 bg-sky-500/[0.06] p-3.5 space-y-2">
                <label className="block text-xs font-semibold text-sky-200" htmlFor="farah-quick-sub">
                  {t.subscriptions.smartPasteLabel}
                </label>
                <p className="text-[11px] leading-relaxed text-slate-400">{t.subscriptions.smartPasteHint}</p>
                <textarea
                  id="farah-quick-sub"
                  rows={3}
                  dir="ltr"
                  value={quickText}
                  onChange={(e) => {
                    const value = e.target.value;
                    setQuickText(value);
                    setQuickError(null);
                    setQuickNotice(null);
                    if (value.trim().length >= 8 && parseSubscriptionText(value)) applyQuickText(value);
                  }}
                  placeholder={t.subscriptions.smartPastePlaceholder}
                  className="w-full px-3 py-2 rounded-lg bg-[#141422] border border-white/10 focus:border-sky-400 focus:outline-none text-xs text-white font-mono"
                />
                <button
                  type="button"
                  onClick={() => applyQuickText(quickText)}
                  className="px-3 py-1.5 rounded-lg bg-sky-500/20 border border-sky-400/40 text-[11px] font-semibold text-sky-100 cursor-pointer hover:bg-sky-500/30"
                >
                  {t.subscriptions.smartPasteLabel}
                </button>
                {quickError && <p className="text-[11px] text-rose-300">{quickError}</p>}
                {quickNotice && <p className="text-[11px] text-emerald-300">{quickNotice}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  {t.subscriptions.typeLabel}
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {(['xtream', 'm3u', 'm3u8', 'stalker'] as const).map((proto) => (
                    <button
                      key={proto}
                      type="button"
                      onClick={() => setSubType(proto)}
                      className={`py-2 px-3 rounded-lg text-xs font-semibold uppercase cursor-pointer border ${
                        subType === proto
                          ? 'bg-violet-600 border-violet-400 text-white'
                          : 'bg-[#141422] border-white/10 text-slate-300 hover:text-white'
                      }`}
                    >
                      {proto}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  {t.subscriptions.nameLabel}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Mon Abonnement IPTV"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#141422] border border-white/10 focus:border-sky-400 focus:outline-none text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  {subType === 'm3u' || subType === 'm3u8'
                    ? t.subscriptions.m3uUrlLabel
                    : t.subscriptions.serverUrlLabel}
                </label>
                <input
                  type="url"
                  required={!(subType === 'm3u' || subType === 'm3u8') || !rawM3u.trim()}
                  value={serverUrl}
                  onChange={(e) => setServerUrl(e.target.value)}
                  placeholder="http://server.example.com:8080"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#141422] border border-white/10 focus:border-sky-400 focus:outline-none text-sm text-white"
                />
              </div>

              {subType === 'xtream' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      {t.subscriptions.usernameLabel}
                    </label>
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#141422] border border-white/10 focus:border-sky-400 focus:outline-none text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      {t.subscriptions.passwordLabel}
                    </label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#141422] border border-white/10 focus:border-sky-400 focus:outline-none text-sm text-white"
                    />
                  </div>
                </div>
              )}

              {subType === 'stalker' && (
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    {t.subscriptions.macLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={macAddress}
                    onChange={(e) => setMacAddress(e.target.value)}
                    placeholder="00:1A:79:XX:XX:XX"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#141422] border border-white/10 focus:border-sky-400 focus:outline-none text-sm text-white font-mono"
                  />
                </div>
              )}

              {(subType === 'm3u' || subType === 'm3u8') && (
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    {t.subscriptions.rawM3uLabel}
                  </label>
                  <textarea
                    rows={4}
                    value={rawM3u}
                    onChange={(e) => setRawM3u(e.target.value)}
                    placeholder="#EXTM3U&#10;#EXTINF:-1,Channel Name&#10;https://..."
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#141422] border border-white/10 focus:border-sky-400 focus:outline-none text-xs text-white font-mono"
                  />
                </div>
              )}

              {formError && (
                <div className="rounded-lg bg-rose-500/15 border border-rose-400/40 px-4 py-2.5 text-xs text-rose-200">
                  {formError}
                </div>
              )}

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-emerald-600 hover:from-violet-500 hover:to-emerald-500 text-sm font-semibold text-white cursor-pointer disabled:opacity-50"
                >
                  {submitting
                    ? t.subscriptions.checking
                    : editingId
                      ? t.subscriptions.saveChanges
                      : t.subscriptions.addButton}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => {
                      resetForm();
                      setTab('list');
                    }}
                    className="px-4 py-2.5 rounded-xl bg-white/10 text-sm text-slate-200 cursor-pointer"
                  >
                    {t.subscriptions.cancelEdit}
                  </button>
                )}
              </div>
            </form>
          )}

          {tab === 'qr' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5 flex flex-col items-center justify-center rounded-2xl bg-white p-5">
                {qrDataUrl ? (
                  <img src={qrDataUrl} alt="QR Code FARAH3D Pairing" className="w-52 h-52" />
                ) : (
                  <div className="w-52 h-52 flex items-center justify-center text-slate-500 text-xs">
                    ...
                  </div>
                )}
                <p className="mt-2 text-xs font-semibold text-slate-800 tabular-nums">
                  {t.subscriptions.qrCountdown} : {formatTimer(remainingSeconds)}
                </p>
              </div>

              <div className="md:col-span-7 space-y-4">
                <h3 className="font-display text-lg font-bold text-white">
                  {t.subscriptions.qrTitle}
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {t.subscriptions.qrDesc}
                </p>

                <div className="flex items-start gap-2.5 text-xs text-emerald-300">
                  <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{t.subscriptions.qrSecurityNote}</span>
                </div>

                <p className="text-xs text-slate-400">{t.subscriptions.qrWorkerNote}</p>

                {qrSuccessMsg && (
                  <div className="flex items-center gap-2 rounded-xl bg-emerald-500/20 border border-emerald-400/50 px-4 py-3 text-sm text-emerald-200">
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    <span>{qrSuccessMsg}</span>
                  </div>
                )}

                {qrErrorMsg && (
                  <div className="rounded-xl bg-rose-500/20 border border-rose-400/50 px-4 py-3 text-xs text-rose-200">
                    {qrErrorMsg}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={createQrSession}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium text-white cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>{t.subscriptions.qrRegenerate}</span>
                  </button>

                  {pairingUrl && (
                    <a
                      href={pairingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-600/25 border border-sky-400/50 hover:bg-sky-600/40 text-xs font-medium text-sky-200"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>{t.subscriptions.openPhoneDemo}</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
