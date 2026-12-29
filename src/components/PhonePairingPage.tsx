import React, { useEffect, useState } from 'react';
import { CheckCircle2, Lock, Send } from 'lucide-react';
import { AppLanguage, SubscriptionType } from '../types/iptv';
import { FarahLogo } from './FarahLogo';
import { parseSubscriptionText } from '../utils/subscriptionParser';

const COPY: Record<
  AppLanguage,
  {
    checking: string;
    expiredTitle: string;
    expiredDesc: string;
    sentTitle: string;
    sentDesc: string;
    headerDesc: string;
    namePh: string;
    m3uPh: string;
    serverPh: string;
    userPh: string;
    passPh: string;
    macPh: string;
    rawM3uPh: string;
    sending: string;
    sendBtn: string;
  }
> = {
  fr: {
    checking: 'Vérification de la session QR...',
    expiredTitle: 'Code QR expiré ou déjà utilisé',
    expiredDesc: 'Veuillez générer un nouveau QR Code sur votre téléviseur FARAH3D.',
    sentTitle: 'Abonnement envoyé au téléviseur !',
    sentDesc: 'Votre téléviseur FARAH3D ajoute automatiquement cet abonnement. Ce lien à usage unique est maintenant fermé.',
    headerDesc: 'Envoyer un abonnement vers TV',
    namePh: 'Nom de l’abonnement (ex: Salon TV)',
    m3uPh: 'https://.../playlist.m3u8',
    serverPh: 'http://server.example.com:8080',
    userPh: 'Nom d’utilisateur',
    passPh: 'Mot de passe',
    macPh: 'Adresse MAC (00:1A:79:XX:XX:XX)',
    rawM3uPh: 'Ou coller le contenu #EXTM3U ici',
    sending: 'Envoi...',
    sendBtn: 'Envoyer au téléviseur',
  },
  ar: {
    checking: 'جاري التحقق من جلسة رمز QR...',
    expiredTitle: 'رمز QR منتهي الصلاحية أو مستخدم من قبل',
    expiredDesc: 'يرجى توليد رمز QR جديد من شاشة التلفاز في تطبيق FARAH3D.',
    sentTitle: 'تم إرسال الاشتراك إلى التلفاز بنجاح!',
    sentDesc: 'يقوم التلفاز الآن بإضافة الاشتراك تلقائياً. تم إغلاق هذا الرابط ذي الاستخدام الواحد.',
    headerDesc: 'إرسال اشتراك IPTV إلى التلفاز',
    namePh: 'اسم الاشتراك (مثلاً: اشتراك الصالة)',
    m3uPh: 'رابط M3U / M3U8',
    serverPh: 'رابط السيرفر (http://...)',
    userPh: 'اسم المستخدم',
    passPh: 'كلمة المرور',
    macPh: 'عنوان MAC (00:1A:79:XX:XX:XX)',
    rawM3uPh: 'أو الصق محتوى #EXTM3U هنا',
    sending: 'جاري الإرسال...',
    sendBtn: 'إرسال إلى التلفاز',
  },
  en: {
    checking: 'Verifying QR pairing session...',
    expiredTitle: 'QR Code expired or already used',
    expiredDesc: 'Please generate a new QR Code on your FARAH3D TV screen.',
    sentTitle: 'Subscription sent to TV!',
    sentDesc: 'Your FARAH3D TV is automatically adding this subscription. This single-use link is now closed.',
    headerDesc: 'Send IPTV Subscription to TV',
    namePh: 'Subscription Name (e.g. Living Room)',
    m3uPh: 'https://.../playlist.m3u8',
    serverPh: 'http://server.example.com:8080',
    userPh: 'Username',
    passPh: 'Password',
    macPh: 'MAC Address (00:1A:79:XX:XX:XX)',
    rawM3uPh: 'Or paste #EXTM3U content here',
    sending: 'Sending...',
    sendBtn: 'Send to TV',
  },
};

export const PhonePairingPage: React.FC = () => {
  const params = new URLSearchParams(window.location.search);
  const token = params.get('token') || '';
  const initialLangParam = params.get('lang');
  const [lang, setLang] = useState<AppLanguage>(
    initialLangParam === 'ar' || initialLangParam === 'en' ? initialLangParam : 'fr'
  );

  const [sessionValid, setSessionValid] = useState<'loading' | 'valid' | 'invalid'>('loading');
  const [remaining, setRemaining] = useState<number>(600);
  const [type, setType] = useState<Exclude<SubscriptionType, 'demo'>>('xtream');
  const [name, setName] = useState('');
  const [serverUrl, setServerUrl] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [macAddress, setMacAddress] = useState('00:1A:79:');
  const [rawM3u, setRawM3u] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [smartText, setSmartText] = useState('');
  const [smartMessage, setSmartMessage] = useState<string | null>(null);

  const applySmart = (raw: string, explicit: boolean): boolean => {
    if (!raw.trim()) {
      if (explicit) setSmartMessage('Collez d’abord un lien ou le message de votre fournisseur.');
      return false;
    }
    const parsed = parseSubscriptionText(raw, true);
    if (!parsed) {
      if (explicit) setSmartMessage('Aucun abonnement reconnu dans ce texte. Vérifiez le lien ou les informations.');
      return false;
    }
    const fallbackName =
      parsed.name ||
      (parsed.server || '').replace(/^https?:\/\//i, '').split('/')[0].split(':')[0] ||
      'TV Subscription';
    if (parsed.type === 'xtream') {
      setType('xtream');
      if (!name.trim()) setName(parsed.name || fallbackName);
      setServerUrl(parsed.server);
      setUsername(parsed.username);
      setPassword(parsed.password);
      if (!parsed.server || !parsed.username || !parsed.password) {
        setSmartMessage('Informations Xtream incomplètes : vérifiez l’adresse, le nom d’utilisateur et le mot de passe.');
        return false;
      }
      setError(null);
      setSmartMessage('Abonnement Xtream détecté : champs remplis. Vérifiez puis envoyez.');
      return true;
    }
    if (parsed.type === 'stalker') {
      setType('stalker');
      if (!name.trim()) setName(parsed.name || fallbackName);
      setServerUrl(parsed.server);
      setMacAddress(parsed.mac);
      if (!parsed.server || !parsed.mac) {
        setSmartMessage('Portail Stalker détecté : ajoutez l’adresse MAC indiquée dans votre message d’abonnement.');
        return false;
      }
      setError(null);
      setSmartMessage('Portail Stalker détecté : adresse et MAC remplies. Vérifiez puis envoyez.');
      return true;
    }
    if (parsed.type === 'm3u' || parsed.type === 'm3u8') {
      const url = parsed.playlistUrl || parsed.server;
      setType(parsed.type === 'm3u8' ? 'm3u8' : 'm3u');
      if (!name.trim()) setName(parsed.name || fallbackName);
      setServerUrl(url);
      if (!url) {
        setSmartMessage('Lien de playlist invalide.');
        return false;
      }
      setError(null);
      setSmartMessage((parsed.type === 'm3u8' ? 'Playlist M3U8' : 'Playlist M3U') + ' détectée : champ rempli. Vérifiez puis envoyez.');
      return true;
    }
    if (explicit) setSmartMessage('Aucun abonnement reconnu dans ce texte. Vérifiez le lien ou les informations.');
    return false;
  };

  const c = COPY[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    if (!token) {
      setSessionValid('invalid');
      return;
    }
    fetch(`/api/pairing/session/${encodeURIComponent(token)}?role=phone`)
      .then((r) => r.json())
      .then((data) => {
        if (data.valid && data.status === 'pending') {
          setSessionValid('valid');
          setRemaining(data.remainingSeconds || 600);
        } else {
          setSessionValid('invalid');
        }
      })
      .catch(() => setSessionValid('invalid'));
  }, [token]);

  useEffect(() => {
    if (sessionValid !== 'valid' || submitted) return;
    const t = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          setSessionValid('invalid');
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [sessionValid, submitted]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/pairing/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          subscription: {
            name: name.trim() || `${type.toUpperCase()} TV`,
            type,
            serverUrl: serverUrl.trim(),
            username: type === 'xtream' ? username.trim() : undefined,
            password: type === 'xtream' ? password : undefined,
            macAddress: type === 'stalker' ? macAddress.trim() : undefined,
            m3uUrl: type === 'm3u' || type === 'm3u8' ? serverUrl.trim() : undefined,
            rawM3u: (type === 'm3u' || type === 'm3u8') && rawM3u.trim() ? rawM3u.trim() : undefined,
            rawText: smartText.trim() || serverUrl.trim(),
          },
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error || 'SUBMIT_FAILED');
      }
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07070c] text-white flex flex-col items-center justify-center p-5">
      <div className="w-full max-w-md rounded-2xl bg-[#10101a] border border-white/15 p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between gap-2">
          <FarahLogo size="sm" />
          <div className="flex items-center gap-1.5">
            {(['fr', 'ar', 'en'] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                className={`px-2 py-1 rounded text-[11px] font-semibold uppercase cursor-pointer ${
                  lang === l ? 'bg-violet-600 text-white' : 'bg-white/10 text-slate-300'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-emerald-400">
          <Lock className="w-3.5 h-3.5" />
          <span>HTTPS · Add-Only</span>
        </div>

        {sessionValid === 'loading' && (
          <p className="text-sm text-slate-300 text-center py-6">{c.checking}</p>
        )}

        {sessionValid === 'invalid' && (
          <div className="rounded-xl bg-rose-500/15 border border-rose-400/40 p-4 text-center space-y-2">
            <p className="text-sm font-semibold text-rose-200">{c.expiredTitle}</p>
            <p className="text-xs text-slate-300">{c.expiredDesc}</p>
          </div>
        )}

        {sessionValid === 'valid' && submitted && (
          <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/40 p-5 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
            <p className="text-base font-semibold text-white">{c.sentTitle}</p>
            <p className="text-xs text-slate-300">{c.sentDesc}</p>
          </div>
        )}

        {sessionValid === 'valid' && !submitted && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="rounded-xl border border-white/15 bg-black/30 p-3 space-y-2">
              <p className="text-xs font-semibold text-white">Lire un abonnement (détection automatique)</p>
              <p className="text-[11px] leading-relaxed text-slate-400">
                Collez n’importe quel lien ou message : M3U / M3U8, Xtream (get.php, player_api.php, xtream://), Stalker + MAC, JSON ou QR.
              </p>
              <textarea
                id="pair-smart-text"
                rows={3}
                value={smartText}
                onChange={(e) => {
                  const value = e.target.value;
                  setSmartText(value);
                  setSmartMessage(null);
                  if (value.trim().length >= 12) applySmart(value, false);
                }}
                placeholder="http://host:8080/get.php?username=...&password=... ou le message du fournisseur"
                className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-xs text-white font-mono focus:border-sky-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => applySmart(smartText, true)}
                className="w-full py-2 rounded-lg bg-white/10 border border-white/15 text-xs font-semibold text-white hover:bg-white/15"
              >
                Analyser et remplir
              </button>
              {smartMessage && <p className="text-[11px] text-amber-300">{smartMessage}</p>}
            </div>
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>{c.headerDesc}</span>
              <span className="tabular-nums text-amber-300">
                {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {(['xtream', 'm3u', 'm3u8', 'stalker'] as const).map((proto) => (
                <button
                  key={proto}
                  type="button"
                  onClick={() => setType(proto)}
                  className={`py-2 rounded-lg text-xs font-semibold uppercase border cursor-pointer ${
                    type === proto
                      ? 'bg-violet-600 border-violet-400 text-white'
                      : 'bg-black/40 border-white/10 text-slate-300'
                  }`}
                >
                  {proto}
                </button>
              ))}
            </div>

            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={c.namePh}
              className="w-full px-3.5 py-3 rounded-xl bg-black/40 border border-white/15 text-sm text-white focus:border-sky-400 focus:outline-none"
            />

            <input
              type="url"
              required={!(type === 'm3u' || type === 'm3u8') || !rawM3u.trim()}
              value={serverUrl}
              onChange={(e) => {
                const value = e.target.value;
                const pastedBlock = value.length - serverUrl.length > 20 || value.includes('\n');
                if (pastedBlock) {
                  setSmartText(value);
                  applySmart(value, false);
                } else {
                  setServerUrl(value);
                }
              }}
              placeholder={type === 'm3u' || type === 'm3u8' ? c.m3uPh : c.serverPh}
              className="w-full px-3.5 py-3 rounded-xl bg-black/40 border border-white/15 text-sm text-white focus:border-sky-400 focus:outline-none"
            />

            {type === 'xtream' && (
              <>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={c.userPh}
                  className="w-full px-3.5 py-3 rounded-xl bg-black/40 border border-white/15 text-sm text-white focus:border-sky-400 focus:outline-none"
                />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={c.passPh}
                  className="w-full px-3.5 py-3 rounded-xl bg-black/40 border border-white/15 text-sm text-white focus:border-sky-400 focus:outline-none"
                />
              </>
            )}

            {type === 'stalker' && (
              <input
                type="text"
                required
                value={macAddress}
                onChange={(e) => setMacAddress(e.target.value)}
                placeholder={c.macPh}
                className="w-full px-3.5 py-3 rounded-xl bg-black/40 border border-white/15 text-sm text-white font-mono focus:border-sky-400 focus:outline-none"
              />
            )}

            {(type === 'm3u' || type === 'm3u8') && (
              <textarea
                rows={3}
                value={rawM3u}
                onChange={(e) => setRawM3u(e.target.value)}
                placeholder={c.rawM3uPh}
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/15 text-xs text-white font-mono focus:border-sky-400 focus:outline-none"
              />
            )}

            {error && <p className="text-xs text-rose-400">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-emerald-600 text-sm font-semibold text-white cursor-pointer disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? c.sending : c.sendBtn}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
