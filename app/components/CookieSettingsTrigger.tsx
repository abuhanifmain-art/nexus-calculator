'use client';

import React from 'react';
import { useRouter } from '@/i18n/routing';

const LABELS: Record<string, string> = {
  en: 'Cookie Settings',
  es: 'Preferencias de Cookies',
  fr: 'Préférences de Cookies',
  de: 'Cookie-Einstellungen',
};

interface GoogleFcApi {
  showRevocationMessage?: () => void;
  callbackQueue?: Array<() => void>;
}

export function CookieSettingsTrigger({ locale }: { locale: string }) {
  const router = useRouter();
  const label = LABELS[locale] || LABELS.en;

  const handleOpenConsent = () => {
    if (typeof window === 'undefined') return;
    const w = window as unknown as { googlefc?: GoogleFcApi };
    // Prefer Google AdSense's official IAB TCF v2.2 Privacy & Messaging (Funding Choices) dialog
    if (w.googlefc && typeof w.googlefc.showRevocationMessage === 'function') {
      try {
        w.googlefc.showRevocationMessage();
        return;
      } catch {
        // Fall through to fallback
      }
    }
    if (w.googlefc && Array.isArray(w.googlefc.callbackQueue)) {
      w.googlefc.callbackQueue.push(() => {
        if (typeof w.googlefc?.showRevocationMessage === 'function') {
          w.googlefc.showRevocationMessage();
        }
      });
    }
    window.dispatchEvent(new CustomEvent('nexus:open-cookie-settings'));
    // If neither Google CMP nor custom banner is active in this region, open the privacy policy
    if (!w.googlefc) {
      router.push('/privacy-policy');
    }
  };

  return (
    <button
      type="button"
      onClick={handleOpenConsent}
      className="text-slate-600 dark:text-slate-400 hover:text-[#518231] dark:hover:text-white transition-colors p-2 cursor-pointer"
    >
      {label}
    </button>
  );
}
