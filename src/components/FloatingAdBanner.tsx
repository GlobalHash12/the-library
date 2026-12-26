import React, { useState } from 'react';
import { X, Send, ExternalLink } from 'lucide-react';
import { COMMUNITY_HANDLE, COMMUNITY_PROMO_URL } from '../config/adsConfig';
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

  if (dismissed) return null;

  const handleBannerClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const tg = (
      window as { Telegram?: { WebApp?: { openTelegramLink?: (url: string) => void } } }
    )?.Telegram?.WebApp;

    if (tg?.openTelegramLink) {
      e.preventDefault();
      tg.openTelegramLink(COMMUNITY_PROMO_URL);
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
        <a
          href={COMMUNITY_PROMO_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleBannerClick}
          className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer group"
        >
          <span className="w-6 h-6 rounded-lg bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0">
            <Send className="w-3.5 h-3.5" />
          </span>
          <span className="text-xs text-slate-200 truncate group-hover:text-amber-300 transition-colors">
            {t(language, {
              en: `Join ${COMMUNITY_HANDLE} for new free books`,
              ar: `انضم إلى ${COMMUNITY_HANDLE} لكتب مجانية جديدة`,
              es: `Únete a ${COMMUNITY_HANDLE} para nuevos libros gratis`,
              hi: `नई मुफ्त किताबों के लिए ${COMMUNITY_HANDLE} से जुड़ें`,
              fr: `Rejoignez ${COMMUNITY_HANDLE} pour de nouveaux livres`,
              de: `Tritt ${COMMUNITY_HANDLE} für neue Gratis-Bücher bei`,
              pt: `Entre em ${COMMUNITY_HANDLE} para novos livros grátis`,
              sw: `Jiunge na ${COMMUNITY_HANDLE} kwa vitabu vipya`,
              ha: `Shiga ${COMMUNITY_HANDLE} don sababbin littattafai`,
              am: `ለአዳዲስ ነፃ መጽሐፍት ${COMMUNITY_HANDLE} ይቀላቀሉ`,
              om: `Kitaabota haaraaf ${COMMUNITY_HANDLE} hordofaa`,
            })}
          </span>
          <ExternalLink className="w-3 h-3 text-slate-500 shrink-0 hidden sm:block" />
        </a>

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
