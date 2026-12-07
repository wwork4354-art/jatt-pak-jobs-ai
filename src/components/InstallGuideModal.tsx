import React from 'react';
import { Smartphone, X } from 'lucide-react';

interface InstallGuideModalProps {
  open: boolean;
  isIOS: boolean;
  onClose: () => void;
}

export const InstallGuideModal: React.FC<InstallGuideModalProps> = ({ open, isIOS, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Install Jatt Pak Jobs AI App"
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 shadow-xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-700 text-white flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Install Jatt Pak Jobs AI</h3>
              <p className="text-xs text-slate-500">Add to your phone or desktop home screen</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close install guide"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isIOS ? (
          <div className="space-y-2.5 text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-4">
            <p className="font-semibold text-slate-900">On iPhone / iPad (Safari):</p>
            <ol className="list-decimal list-inside space-y-1.5">
              <li>
                Tap the <strong>Share</strong> icon in Safari&apos;s bottom toolbar.
              </li>
              <li>
                Scroll down and tap <strong>Add to Home Screen</strong>.
              </li>
              <li>
                Tap <strong>Add</strong> to launch Jatt Pak Jobs AI like a native app.
              </li>
            </ol>
          </div>
        ) : (
          <div className="space-y-3 text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div>
              <p className="font-semibold text-slate-900">On Android (Chrome):</p>
              <p className="mt-1">
                Open the browser menu (three dots) and tap <strong>Install app</strong> or{' '}
                <strong>Add to Home screen</strong>.
              </p>
            </div>
            <div className="pt-2 border-t border-slate-200">
              <p className="font-semibold text-slate-900">On Desktop (Chrome / Edge):</p>
              <p className="mt-1">
                Click the <strong>Install</strong> icon inside the browser address bar to install
                Jatt Pak Jobs AI offline.
              </p>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[44px] rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
        >
          Got it
        </button>
      </div>
    </div>
  );
};
