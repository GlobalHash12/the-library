import React from 'react';
import { useApp } from '../context/AppContext';
import { BookOpen, BookMarked, Settings } from 'lucide-react';
import { t } from '../utils/localization';

export const BottomNav: React.FC = () => {
  const { currentTab, setCurrentTab, language } = useApp();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-slate-950/95 backdrop-blur-md border-t border-slate-800/90 h-16 px-3">
      <div className="max-w-md mx-auto h-full grid grid-cols-3 items-center gap-1">
        <button
          type="button"
          onClick={() => setCurrentTab('store')}
          className={`min-h-[44px] flex flex-col items-center justify-center rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
            currentTab === 'store'
              ? 'text-amber-400 font-semibold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BookOpen className="w-5 h-5" />
          <span className="text-[11px] mt-1 tracking-tight">
            {t(language, {
              en: 'Catalog',
              am: 'መጽሐፍት',
              om: 'Kuusaa',
              so: 'Buugaag',
              ar: 'المكتبة',
              ha: 'Littattafai',
              sw: 'Vitabu',
              fr: 'Catalogue',
              es: 'Catálogo',
            })}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setCurrentTab('library')}
          className={`min-h-[44px] flex flex-col items-center justify-center rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
            currentTab === 'library'
              ? 'text-amber-400 font-semibold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BookMarked className="w-5 h-5" />
          <span className="text-[11px] mt-1 tracking-tight">
            {t(language, {
              en: 'My Shelf',
              am: 'መደርደሪያዬ',
              om: 'Shelf Koo',
              so: 'Kaydka',
              ar: 'رفّي',
              ha: 'Ajiyata',
              sw: 'Rafu Yangu',
              fr: 'Ma Liste',
              es: 'Mi Estante',
            })}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setCurrentTab('settings')}
          className={`min-h-[44px] flex flex-col items-center justify-center rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
            currentTab === 'settings'
              ? 'text-amber-400 font-semibold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Settings className="w-5 h-5" />
          <span className="text-[11px] mt-1 tracking-tight">
            {t(language, {
              en: 'Settings',
              am: 'ቅንብሮች',
              om: 'Qindaa’ina',
              so: 'Dejinta',
              ar: 'الإعدادات',
              ha: 'Saituna',
              sw: 'Mipangilio',
              fr: 'Paramètres',
              es: 'Ajustes',
            })}
          </span>
        </button>
      </div>
    </nav>
  );
};
