import React, { useEffect, useState } from 'react';
import { X, Send, ExternalLink } from 'lucide-react';
import { COMMUNITY_HANDLE, COMMUNITY_PROMO_URL, MONETAG_ZONE_ID } from '../config/adsConfig';
import { ensureMonetagLoaded } from '../services/adService';
import { useApp } from '../context/AppContext';
import { t } from '../utils/localization';

interface FloatingAdBannerProps {
  variant?: 'storefront' | 'reader';
}

export const FloatingAdBanner: React.FC<FloatingAdBannerProps> = ({
  variant = 'storefront',
}) => {
  const { language } = useApp();
  const [dismissed, setDismissed] = useState(false);
  const [monetagReady, setMonetagReady] = useState(false);

  const hasMonetag = Boolean(MONETAG_ZONE_ID.trim());

  useEffect(() => {
    if (!hasMonetag || dismissed) return;
    let mounted = true;
    ensureMonetagLoaded().then((ok) => {
      if (mounted) setMonetagReady(ok);
    });
    return () => {
      mounted = false;
    };
  }, [hasMonetag, dismissed]);

  if (dismissed) return null;

  const handleBannerAction = () => {
    if (hasMonetag && monetagReady) {
      const fn = (window as Record<string, unknown>)[`show_${MONETAG_ZONE_ID.trim()}`];
      if (typeof fn === 'function') {
        try {
          (fn as () => Promise<unknown>)().catch(() => {});
          return;
        } catch {
          // ignore ad invocation error
        }
      }
    }
    const tg = (window as { Telegram?: { WebApp?: { openTelegramLink?: (url: string) => void } } })
      ?.Telegram?.WebApp;
    if (tg?.openTelegramLink) {
      tg.openTelegramLink(COMMUNITY_PROMO_URL);
    } else {
      window.open(COMMUNITY_PROMO_URL, '_blank', 'noopener,noreferrer');
    }
  };

  const positionClass =
    variant === 'reader'
      ? 'mx-auto w-full max-w-3xl px-3 pb-2'
      : 'fixed bottom-[64px] left-0 right-0 z-30 px-3 pointer-events-none';

  return (
    <div className={positionClass}>
      <div
        className={`${
          variant === 'storefront' ? 'max-w-4xl mx-auto pointer-events-auto' : ''
        } flex items-center justify-between gap-2 bg-slate-900/95 backdrop-blur-md border border-slate-800 rounded-xl px-3 py-1.5 shadow-lg`}
      >
        <button
          type="button"
          onClick={handleBannerAction}
          className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer group"
        >
          <span className="w-6 h-6 rounded-lg bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0">
            <Send className="w-3.5 h-3.5" />
          </span>
          <span className="text-xs text-slate-200 truncate group-hover:text-amber-300 transition-colors">
            {hasMonetag
              ? t(language, {
                  en: 'Sponsored · Support free reading in The Library',
                  am: 'ስፖንሰር · በ The Library ነፃ ንባብን ይደግፉ',
                  om: 'Deeggarsa · Dubbisa bilisaa The Library deeggaraa',
                  fr: 'Sponsorisé · Soutenez la lecture gratuite',
                  es: 'Patrocinado · Apoya la lectura gratuita',
                })
              : t(language, {
                  en: `Join ${COMMUNITY_HANDLE} for new free books`,
                  am: `ለአዳዲስ ነፃ መጽሐፍት ${COMMUNITY_HANDLE} ይቀላቀሉ`,
                  om: `Kitaabota haaraaf ${COMMUNITY_HANDLE} hordofaa`,
                  so: `Ku biir ${COMMUNITY_HANDLE} buugaag bilaash ah`,
                  ar: `انضم إلى ${COMMUNITY_HANDLE} لكتب مجانية جديدة`,
                  ha: `Shiga ${COMMUNITY_HANDLE} don sababbin littattafai`,
                  sw: `Jiunge na ${COMMUNITY_HANDLE} kwa vitabu vipya`,
                  fr: `Rejoignez ${COMMUNITY_HANDLE} pour de nouveaux livres`,
                  es: `Únete a ${COMMUNITY_HANDLE} para nuevos libros gratis`,
                })}
          </span>
          <ExternalLink className="w-3 h-3 text-slate-500 shrink-0 hidden sm:block" />
        </button>

        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss banner"
          className="min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
