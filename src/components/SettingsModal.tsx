import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  Image as ImageIcon,
  Languages,
  Play,
  RefreshCw,
  Shield,
  Sliders,
  Trash2,
  X,
} from 'lucide-react';
import { AppLanguage, AppSettings } from '../types/iptv';
import { Translations } from '../i18n/translations';
import { CINEMA_WALLPAPERS } from '../data/starterCatalog';
import { clearCachePreservingSubscriptions } from '../utils/iptvStorage';

interface SettingsModalProps {
  t: Translations;
  settings: AppSettings;
  appVersion: string;
  onUpdateSettings: (next: AppSettings) => void;
  onOpenSubscriptions: () => void;
  onReplayIntro: () => void;
  onVersionInstalled: (newVer: string) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  t,
  settings,
  appVersion,
  onUpdateSettings,
  onOpenSubscriptions,
  onReplayIntro,
  onVersionInstalled,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'general' | 'player' | 'parental' | 'wallpapers' | 'updates'>('general');
  const [currentPinInput, setCurrentPinInput] = useState('');
  const [newPinInput, setNewPinInput] = useState('');
  const [pinMsg, setPinMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const [updateCheckStatus, setUpdateCheckStatus] = useState<'idle' | 'checking' | 'available' | 'latest' | 'installing' | 'done'>('idle');
  const [latestVersionInfo, setLatestVersionInfo] = useState<{
    latestVersion: string;
    notification: string;
    notes: string;
  } | null>(null);
  const [cacheMsg, setCacheMsg] = useState<string | null>(null);

  const handlePinChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentPinInput !== settings.parentalControl.pinHash || !/^\d{4}$/.test(newPinInput)) {
      setPinMsg({ ok: false, text: t.settings.pinInvalid });
      return;
    }
    onUpdateSettings({
      ...settings,
      parentalControl: {
        ...settings.parentalControl,
        pinHash: newPinInput,
      },
    });
    setCurrentPinInput('');
    setNewPinInput('');
    setPinMsg({ ok: true, text: t.settings.pinSaved });
  };

  const handleCheckUpdates = async () => {
    setUpdateCheckStatus('checking');
    try {
      const res = await fetch('/api/version');
      const json = await res.json();
      if (json.latestVersion && json.latestVersion !== appVersion) {
        const notes = json.releaseNotes?.[settings.language] || json.releaseNotes?.fr || '';
        setLatestVersionInfo({
          latestVersion: json.latestVersion,
          notification: json.notification || t.settings.updateAvailable,
          notes,
        });
        setUpdateCheckStatus('available');
      } else {
        setUpdateCheckStatus('latest');
      }
    } catch {
      setUpdateCheckStatus('latest');
    }
  };

  const handleDownloadAndInstall = () => {
    setUpdateCheckStatus('installing');
    setTimeout(() => {
      if (latestVersionInfo?.latestVersion) {
        onVersionInstalled(latestVersionInfo.latestVersion);
      }
      setUpdateCheckStatus('done');
    }, 1500);
  };

  const tabs = [
    { id: 'general' as const, label: t.settings.tabs.general, icon: Languages },
    { id: 'player' as const, label: t.settings.tabs.player, icon: Sliders },
    { id: 'parental' as const, label: t.settings.tabs.parental, icon: Shield },
    { id: 'wallpapers' as const, label: t.settings.tabs.wallpapers, icon: ImageIcon },
    { id: 'updates' as const, label: t.settings.tabs.updates, icon: RefreshCw },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl bg-[#0d0d16] border border-white/15 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <h2 className="font-display text-xl font-bold text-white">{t.settings.title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col md:flex-row flex-1 min-h-0">
          {/* Sidebar Tabs */}
          <aside className="md:w-56 border-b md:border-b-0 md:border-r border-white/10 p-3 flex md:flex-col gap-1.5 overflow-x-auto shrink-0">
            {tabs.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-violet-600 text-white'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </aside>

          {/* Content */}
          <div className="flex-1 p-6 overflow-y-auto rokhou-scroll space-y-6">
            {activeTab === 'general' && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    {t.settings.languageLabel}
                  </label>
                  <div className="grid grid-cols-3 gap-3 max-w-md">
                    {(
                      [
                        { id: 'fr', label: 'Français' },
                        { id: 'ar', label: 'العربية (RTL)' },
                        { id: 'en', label: 'English' },
                      ] as Array<{ id: AppLanguage; label: string }>
                    ).map((lang) => (
                      <button
                        key={lang.id}
                        type="button"
                        onClick={() => onUpdateSettings({ ...settings, language: lang.id })}
                        className={`py-2.5 px-3 rounded-xl text-xs font-semibold border cursor-pointer ${
                          settings.language === lang.id
                            ? 'bg-emerald-600 border-emerald-400 text-white'
                            : 'bg-[#141422] border-white/10 text-slate-300 hover:text-white'
                        }`}
                      >
                        {lang.label}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex items-center justify-between gap-4 py-3 border-t border-white/10 cursor-pointer">
                  <span className="text-sm text-slate-200">{t.settings.introToggle}</span>
                  <input
                    type="checkbox"
                    checked={settings.showIntroOnStart}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, showIntroOnStart: e.target.checked })
                    }
                    className="w-4 h-4 accent-violet-500"
                  />
                </label>

                <label className="flex items-center justify-between gap-4 py-3 border-t border-white/10 cursor-pointer">
                  <span className="text-sm text-slate-200">{t.settings.tvRemoteToggle}</span>
                  <input
                    type="checkbox"
                    checked={settings.tvRemoteMode}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, tvRemoteMode: e.target.checked })
                    }
                    className="w-4 h-4 accent-violet-500"
                  />
                </label>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenSubscriptions();
                    }}
                    className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white cursor-pointer"
                  >
                    {t.home.manageSubs}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onReplayIntro();
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium text-white cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>{t.settings.replayIntro}</span>
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'player' && (
              <div className="space-y-5">
                <label className="flex items-center justify-between gap-4 py-2 cursor-pointer">
                  <span className="text-sm text-slate-200">{t.settings.proxyToggle}</span>
                  <input
                    type="checkbox"
                    checked={settings.useCorsProxy}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, useCorsProxy: e.target.checked })
                    }
                    className="w-4 h-4 accent-emerald-500"
                  />
                </label>

                <label className="flex items-center justify-between gap-4 py-2 border-t border-white/10 cursor-pointer">
                  <span className="text-sm text-slate-200">{t.settings.autoNextToggle}</span>
                  <input
                    type="checkbox"
                    checked={settings.autoPlayNextEpisode}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, autoPlayNextEpisode: e.target.checked })
                    }
                    className="w-4 h-4 accent-emerald-500"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-white/10">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5">
                      {t.settings.quality}
                    </label>
                    <select
                      value={settings.defaultQuality}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          defaultQuality: e.target.value as AppSettings['defaultQuality'],
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-[#141422] border border-white/10 text-xs text-white"
                    >
                      <option value="auto">Auto</option>
                      <option value="1080p">1080p Full HD</option>
                      <option value="720p">720p HD</option>
                      <option value="480p">480p SD</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5">
                      {t.settings.audioLang}
                    </label>
                    <select
                      value={settings.preferredAudioLang}
                      onChange={(e) =>
                        onUpdateSettings({ ...settings, preferredAudioLang: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-[#141422] border border-white/10 text-xs text-white"
                    >
                      <option value="fr">Français</option>
                      <option value="ar">العربية</option>
                      <option value="en">English</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5">
                      {t.settings.subtitleLang}
                    </label>
                    <select
                      value={settings.preferredSubtitleLang}
                      onChange={(e) =>
                        onUpdateSettings({ ...settings, preferredSubtitleLang: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-[#141422] border border-white/10 text-xs text-white"
                    >
                      <option value="off">{t.player.off}</option>
                      <option value="fr">Français</option>
                      <option value="ar">العربية</option>
                      <option value="en">English</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'parental' && (
              <div className="space-y-5">
                <label className="flex items-center justify-between gap-4 py-2 cursor-pointer">
                  <span className="text-sm text-slate-200">{t.settings.parentalEnable}</span>
                  <input
                    type="checkbox"
                    checked={settings.parentalControl.enabled}
                    onChange={(e) =>
                      onUpdateSettings({
                        ...settings,
                        parentalControl: {
                          ...settings.parentalControl,
                          enabled: e.target.checked,
                        },
                      })
                    }
                    className="w-4 h-4 accent-violet-500"
                  />
                </label>

                <label className="flex items-center justify-between gap-4 py-2 border-t border-white/10 cursor-pointer">
                  <span className="text-sm text-slate-200">{t.settings.blockAdult}</span>
                  <input
                    type="checkbox"
                    checked={settings.parentalControl.blockAdultChannels}
                    onChange={(e) =>
                      onUpdateSettings({
                        ...settings,
                        parentalControl: {
                          ...settings.parentalControl,
                          blockAdultChannels: e.target.checked,
                        },
                      })
                    }
                    className="w-4 h-4 accent-violet-500"
                  />
                </label>

                <label className="flex items-center justify-between gap-4 py-2 border-t border-white/10 cursor-pointer">
                  <span className="text-sm text-slate-200">{t.settings.lockSettings}</span>
                  <input
                    type="checkbox"
                    checked={settings.parentalControl.lockSettings}
                    onChange={(e) =>
                      onUpdateSettings({
                        ...settings,
                        parentalControl: {
                          ...settings.parentalControl,
                          lockSettings: e.target.checked,
                        },
                      })
                    }
                    className="w-4 h-4 accent-violet-500"
                  />
                </label>

                <label className="flex items-center justify-between gap-4 py-2 border-t border-white/10 cursor-pointer">
                  <span className="text-sm text-slate-200">{t.settings.lockKidsExit}</span>
                  <input
                    type="checkbox"
                    checked={settings.parentalControl.lockKidsExit}
                    onChange={(e) =>
                      onUpdateSettings({
                        ...settings,
                        parentalControl: {
                          ...settings.parentalControl,
                          lockKidsExit: e.target.checked,
                        },
                      })
                    }
                    className="w-4 h-4 accent-violet-500"
                  />
                </label>

                <form onSubmit={handlePinChange} className="pt-4 border-t border-white/10 space-y-3 max-w-sm">
                  <h3 className="text-sm font-semibold text-white">{t.settings.changePin}</h3>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={currentPinInput}
                    onChange={(e) => setCurrentPinInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder={t.settings.currentPin}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#141422] border border-white/10 text-sm text-white"
                  />
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={newPinInput}
                    onChange={(e) => setNewPinInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder={t.settings.newPin}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#141422] border border-white/10 text-sm text-white"
                  />
                  {pinMsg && (
                    <p className={`text-xs ${pinMsg.ok ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {pinMsg.text}
                    </p>
                  )}
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white cursor-pointer"
                  >
                    {t.settings.changePin}
                  </button>
                </form>
              </div>
            )}

            {activeTab === 'wallpapers' && (
              <div className="space-y-5">
                <label className="flex items-center justify-between gap-4 py-2 cursor-pointer">
                  <span className="text-sm text-slate-200">{t.settings.wallpaperRotate}</span>
                  <input
                    type="checkbox"
                    checked={settings.autoRotateWallpaper}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, autoRotateWallpaper: e.target.checked })
                    }
                    className="w-4 h-4 accent-emerald-500"
                  />
                </label>

                <div className="space-y-3 pt-2 border-t border-white/10">
                  <p className="text-sm font-medium text-white">{t.settings.wallpaperSelect}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {CINEMA_WALLPAPERS.map((wp, idx) => {
                      const selected = settings.selectedWallpaperIndex === idx;
                      return (
                        <button
                          key={wp.id}
                          type="button"
                          onClick={() =>
                            onUpdateSettings({ ...settings, selectedWallpaperIndex: idx })
                          }
                          className={`group relative aspect-video rounded-xl overflow-hidden border text-left cursor-pointer ${
                            selected
                              ? 'border-sky-400 ring-2 ring-sky-400/50'
                              : 'border-white/10 hover:border-white/30'
                          }`}
                        >
                          <img
                            src={wp.url}
                            alt={wp.label}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                          <span className="absolute bottom-2 left-3 right-3 text-xs font-medium text-white truncate">
                            {wp.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'updates' && (
              <div className="space-y-6">
                <div className="rounded-xl bg-[#141422] border border-white/10 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400">{t.settings.appVersion}</span>
                    <span className="text-sm font-semibold text-white tabular-nums">
                      FARAH3D v{appVersion}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleCheckUpdates}
                      disabled={updateCheckStatus === 'checking' || updateCheckStatus === 'installing'}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>{t.settings.checkUpdates}</span>
                    </button>
                  </div>

                  {updateCheckStatus === 'available' && latestVersionInfo && (
                    <div className="mt-3 rounded-xl bg-amber-500/10 border border-amber-400/40 p-4 space-y-2">
                      <p className="text-sm font-semibold text-amber-300">
                        {latestVersionInfo.notification} (v{latestVersionInfo.latestVersion})
                      </p>
                      <p className="text-xs text-slate-300">{latestVersionInfo.notes}</p>
                      <button
                        type="button"
                        onClick={handleDownloadAndInstall}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{t.settings.downloadInstall}</span>
                      </button>
                    </div>
                  )}

                  {updateCheckStatus === 'installing' && (
                    <p className="text-xs text-sky-300">{t.settings.installing}</p>
                  )}

                  {updateCheckStatus === 'done' && (
                    <div className="flex items-center gap-2 text-xs text-emerald-400">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{t.settings.updateInstalled}</span>
                    </div>
                  )}

                  {updateCheckStatus === 'latest' && (
                    <p className="text-xs text-emerald-400">{t.settings.upToDate}</p>
                  )}
                </div>

                {/* Device Info */}
                <div className="rounded-xl bg-[#141422] border border-white/10 p-4 space-y-2">
                  <h3 className="text-sm font-semibold text-white">{t.settings.deviceInfo}</h3>
                  <p className="text-xs text-slate-400">
                    Platform: {typeof navigator !== 'undefined' ? navigator.platform : 'Smart Web'} ·
                    Viewport: {typeof window !== 'undefined' ? `${window.innerWidth}×${window.innerHeight}` : ''}
                  </p>
                </div>

                {/* Clear Cache without deleting subscriptions */}
                <div className="pt-2 border-t border-white/10 space-y-2">
                  <button
                    type="button"
                    onClick={() => {
                      clearCachePreservingSubscriptions();
                      setCacheMsg(t.settings.cacheCleared);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium text-white cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4 text-amber-300" />
                    <span>{t.settings.clearCache}</span>
                  </button>
                  {cacheMsg && <p className="text-xs text-emerald-400">{cacheMsg}</p>}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
