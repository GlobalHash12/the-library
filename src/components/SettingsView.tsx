import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { SUPPORTED_LANGUAGES, t } from '../utils/localization';
import { COMMUNITY_HANDLE, COMMUNITY_PROMO_URL } from '../config/adsConfig';
import { Globe, Send, Trash2, User, Check } from 'lucide-react';

export const SettingsView: React.FC = () => {
  const {
    language,
    setLanguage,
    reader,
    updateReaderName,
    clearReadingData,
  } = useApp();

  const [nameInput, setNameInput] = useState(reader.name);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    updateReaderName(nameInput);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="space-y-6 pb-28 max-w-2xl mx-auto">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-bold text-slate-50">
          {t(language, {
            en: 'Reader Preferences',
            am: 'የአንባቢ ቅንብሮች',
            om: 'Qindaa’ina Dubbisaa',
            so: 'Dookhyada Akhriska',
            ar: 'تفضيلات القارئ',
            ha: 'Zaɓukan Mai Karatu',
            sw: 'Mapendeleo ya Msomaji',
            fr: 'Préférences de Lecture',
            es: 'Preferencias de Lectura',
          })}
        </h1>
        <p className="text-xs text-slate-400">
          {t(language, {
            en: 'Customize your display language, profile name, and local reading storage.',
            am: 'ቋንቋዎን፣ ስምዎን እና የመሣሪያ ማከማቻዎን ያስተካክሉ።',
            om: 'Afaan, maqaa fi kuusaa dubbisaa keessan sirreessaa.',
            fr: 'Personnalisez votre langue, votre nom et le stockage local.',
            es: 'Personaliza tu idioma, nombre y almacenamiento local.',
          })}
        </p>
      </div>

      {/* Reader Profile */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-amber-500 text-slate-950 font-bold text-lg flex items-center justify-center shrink-0">
            <User className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-slate-100 truncate">{reader.name}</div>
            {reader.telegramUsername && (
              <div className="text-xs font-mono text-slate-400 truncate">
                {reader.telegramUsername}
              </div>
            )}
          </div>
        </div>

        <form onSubmit={handleSaveName} className="flex gap-2">
          <input
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Reader name"
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5"
          >
            {savedNotice ? <Check className="w-3.5 h-3.5" /> : null}
            <span>
              {savedNotice
                ? t(language, { en: 'Saved', am: 'ተቀምጧል', om: 'Olkaa’ame', fr: 'Enregistré', es: 'Guardado' })
                : t(language, { en: 'Save', am: 'አስቀምጥ', om: 'Olkaa’i', fr: 'Enregistrer', es: 'Guardar' })}
            </span>
          </button>
        </form>
      </section>

      {/* 9-Language Selection */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
          <Globe className="w-4 h-4 text-amber-400" />
          <span>
            {t(language, {
              en: 'Interface & Preferred Book Language',
              am: 'የመተግበሪያ እና የንባብ ቋንቋ',
              om: 'Afaan Appii fi Dubbisaa',
              so: 'Luqadda Barnaamijka iyo Akhriska',
              ar: 'لغة التطبيق والقراءة المفضلة',
              ha: 'Harshen Manhaja da Karatu',
              sw: 'Lugha ya Programu na Kusoma',
              fr: 'Langue de l’Interface et des Livres',
              es: 'Idioma de la Interfaz y Lectura',
            })}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {SUPPORTED_LANGUAGES.map((opt) => {
            const active = language === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => setLanguage(opt.code)}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                  active
                    ? 'bg-amber-500/15 border-amber-500 text-amber-300'
                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <span className="text-xs font-semibold truncate">{opt.nativeName}</span>
                <span className="text-[10px] font-mono opacity-75 shrink-0">{opt.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Community Channel */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
          <Send className="w-4 h-4 text-amber-400" />
          <span>
            {t(language, {
              en: 'The Library Telegram Channel',
              am: 'የ The Library ቴሌግራም ቻናል',
              om: 'Chaanaalii Telegram The Library',
              fr: 'Chaîne Telegram The Library',
              es: 'Canal de Telegram The Library',
            })}
          </span>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          {t(language, {
            en: 'Follow our Telegram channel for newly added public domain editions and language translations.',
            am: 'አዳዲስ መጽሐፍት እና የቋንቋ ትርጉሞች ሲጨመሩ ለማወቅ የቴሌግራም ቻናላችንን ይቀላቀሉ።',
            om: 'Kitaabota haaraa fi hiikkaawwan dabalataan argachuuf chaanaalii keenya hordofaa.',
            fr: 'Rejoignez notre chaîne Telegram pour suivre les nouvelles publications et traductions.',
            es: 'Sigue nuestro canal de Telegram para enterarte de nuevos libros y traducciones.',
          })}
        </p>
        <a
          href={COMMUNITY_PROMO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 hover:border-amber-500/50 text-xs font-mono text-amber-400 transition-colors"
        >
          <span>{COMMUNITY_HANDLE}</span>
        </a>
      </section>

      {/* Local Data Reset */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between gap-4">
        <div className="space-y-0.5">
          <div className="text-sm font-semibold text-slate-100">
            {t(language, {
              en: 'Clear Reading Progress & Bookmarks',
              am: 'የንባብ ሂደትና ዕልባቶችን አጥፋ',
              om: 'Adeemsa Dubbisaa Haqi',
              fr: 'Effacer Progression et Signets',
              es: 'Borrar Progreso y Marcadores',
            })}
          </div>
          <p className="text-xs text-slate-400">
            {t(language, {
              en: 'Resets your local reading history on this browser.',
              am: 'በዚህ መሣሪያ ላይ የተቀመጠውን የንባብ ታሪክ ያጸዳል።',
              om: 'Seenaa dubbisaa meeshaa kana irraa qulqulleessa.',
              fr: 'Réinitialise votre historique local sur cet appareil.',
              es: 'Restablece tu historial local en este dispositivo.',
            })}
          </p>
        </div>
        <button
          type="button"
          onClick={clearReadingData}
          className="px-3.5 py-2 rounded-xl bg-slate-950 hover:bg-rose-950/50 border border-slate-800 hover:border-rose-500/40 text-xs font-semibold text-rose-400 cursor-pointer shrink-0 inline-flex items-center gap-1.5"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>
            {t(language, { en: 'Reset', am: 'አጥፋ', om: 'Haqi', fr: 'Effacer', es: 'Borrar' })}
          </span>
        </button>
      </section>
    </div>
  );
};
