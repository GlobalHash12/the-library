import React from 'react';
import { useApp } from '../context/AppContext';
import { BookOpen, Globe, User } from 'lucide-react';
import { Language } from '../types';
import { SUPPORTED_LANGUAGES, t } from '../utils/localization';

export const TelegramHeader: React.FC = () => {
  const { language, setLanguage, setCurrentTab, reader } = useApp();

  return (
    <header className="sticky top-0 z-30 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80 px-4 py-2.5">
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => setCurrentTab('store')}
          className="flex items-center gap-2.5 min-w-0 cursor-pointer text-start shrink-0"
        >
          <span className="w-8 h-8 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
            <BookOpen className="w-4 h-4" />
          </span>
          <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-100 whitespace-nowrap">
            The Library
          </span>
        </button>

        {/* Zone 2: Primary Navigation (Desktop) */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400">
          <button
            type="button"
            onClick={() => setCurrentTab('store')}
            className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t(language, {
              en: 'Catalog',
              ar: 'المكتبة',
              es: 'Catálogo',
              hi: 'कैटलॉग',
              fr: 'Catalogue',
              de: 'Katalog',
              pt: 'Catálogo',
              sw: 'Vitabu',
              ha: 'Littattafai',
              am: 'መጽሐፍት',
              om: 'Kuusaa',
            })}
          </button>
          <button
            type="button"
            onClick={() => setCurrentTab('library')}
            className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t(language, {
              en: 'My Shelf',
              ar: 'رفّي',
              es: 'Mi Estante',
              hi: 'मेरा शेल्फ',
              fr: 'Ma Liste',
              de: 'Mein Regal',
              pt: 'Minha Estante',
              sw: 'Rafu Yangu',
              ha: 'Ajiyata',
              am: 'መደርደሪያዬ',
              om: 'Shelf Koo',
            })}
          </button>
          <button
            type="button"
            onClick={() => setCurrentTab('settings')}
            className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t(language, {
              en: 'Preferences',
              ar: 'الإعدادات',
              es: 'Preferencias',
              hi: 'सेटिंग्स',
              fr: 'Préférences',
              de: 'Einstellungen',
              pt: 'Preferências',
              sw: 'Mipangilio',
              ha: 'Saituna',
              am: 'ቅንብሮች',
              om: 'Qindaa’ina',
            })}
          </button>
        </nav>

        {/* Zone 3: Language Selector & Reader Profile */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="relative flex items-center bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5">
            <Globe className="w-3.5 h-3.5 text-amber-400 me-1.5 shrink-0" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              aria-label="Select language"
              className="bg-transparent text-xs font-semibold text-slate-100 focus:outline-none cursor-pointer pe-1"
            >
              {SUPPORTED_LANGUAGES.map((opt) => (
                <option key={opt.code} value={opt.code} className="bg-slate-900 text-slate-100">
                  {opt.shortLabel} • {opt.nativeName}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setCurrentTab('settings')}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-medium text-slate-200 transition-colors cursor-pointer max-w-[140px] whitespace-nowrap"
          >
            <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{reader.name}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
