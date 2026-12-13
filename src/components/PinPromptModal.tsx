import React, { useState } from 'react';
import { Lock, X } from 'lucide-react';
import { Translations } from '../i18n/translations';

interface PinPromptModalProps {
  t: Translations;
  expectedPin: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export const PinPromptModal: React.FC<PinPromptModalProps> = ({
  t,
  expectedPin,
  onSuccess,
  onCancel,
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === expectedPin) {
      setError(false);
      onSuccess();
    } else {
      setError(true);
      setPin('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm rounded-2xl bg-[#10101a] border border-white/15 p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <Lock className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-semibold text-white">{t.pinModal.title}</h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-slate-300">{t.pinModal.subtitle}</p>
        <p className="mt-1 text-xs text-slate-400">{t.pinModal.defaultHint}</p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            autoFocus
            value={pin}
            onChange={(e) => {
              setError(false);
              setPin(e.target.value.replace(/\D/g, '').slice(0, 4));
            }}
            placeholder="••••"
            className="w-full text-center tracking-[0.6em] text-2xl font-semibold tabular-nums py-3 rounded-xl bg-black/50 border border-white/15 focus:border-violet-400 focus:outline-none text-white"
          />

          {error && (
            <p className="text-xs font-medium text-rose-400 text-center">
              {t.pinModal.incorrect}
            </p>
          )}

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-medium text-slate-200 cursor-pointer"
            >
              {t.pinModal.cancel}
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 px-4 rounded-xl bg-violet-600 hover:bg-violet-500 text-sm font-medium text-white cursor-pointer"
            >
              {t.pinModal.confirm}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
