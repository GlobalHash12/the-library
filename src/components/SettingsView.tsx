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
            ar: 'تفضيلات القارئ',
            es: 'Preferencias de Lectura',
            hi: 'पाठक प्राथमिकताएँ',
            fr: 'Préférences de Lecture',
            de: 'Leseeinstellungen',
            pt: 'Preferências de Leitura',
            sw: 'Mapendeleo ya Msomaji',
            ha: 'Zaɓukan Mai Karatu',
            am: 'የአንባቢ ቅንብሮች',
            om: 'Qindaa’ina Dubbisaa',
          })}
        </h1>
        <p className="text-xs text-slate-400">
          {t(language, {
            en: 'Customize your display language, profile name, and local reading storage.',
            ar: 'خصّص لغة العرض واسم الملف الشخصي والتخزين المحلي للقراءة.',
            es: 'Personaliza tu idioma, nombre y almacenamiento local.',
            hi: 'अपनी भाषा, प्रोफ़ाइल नाम और स्थानीय रीडिंग स्टोरेज को अनुकूलित करें।',
            fr: 'Personnalisez votre langue, votre nom et le stockage local.',
            de: 'Passen Sie Anzeigesprache, Profilnamen und lokalen Speicher an.',
            pt: 'Personalize seu idioma, nome e armazenamento local de leitura.',
            sw: 'Badilisha lugha, jina lako na hifadhi ya usomaji kwenye kifaa hiki.',
            ha: 'Keɓance harshenka, suna da ajiyar karatu na wannan na’ura.',
            am: 'ቋንቋዎን፣ ስምዎን እና የመሣሪያ ማከማቻዎን ያስተካክሉ።',
            om: 'Afaan, maqaa fi kuusaa dubbisaa keessan sirreessaa.',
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
            placeholder={t(language, {
              en: 'Reader name',
              ar: 'اسم القارئ',
              es: 'Nombre del lector',
              hi: 'पाठक का नाम',
              fr: 'Nom du lecteur',
              de: 'Lesername',
              pt: 'Nome do leitor',
              sw: 'Jina la msomaji',
              ha: 'Sunan mai karatu',
              am: 'የአንባቢ ስም',
              om: 'Maqaa dubbisaa',
            })}
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5"
          >
            {savedNotice ? <Check className="w-3.5 h-3.5" /> : null}
            <span>
              {savedNotice
                ? t(language, {
                    en: 'Saved',
                    ar: 'تم الحفظ',
                    es: 'Guardado',
                    hi: 'सहेजा गया',
                    fr: 'Enregistré',
                    de: 'Gespeichert',
                    pt: 'Salvo',
                    sw: 'Imehifadhiwa',
                    ha: 'An adana',
                    am: 'ተቀምጧል',
                    om: 'Olkaa’ame',
                  })
                : t(language, {
                    en: 'Save',
                    ar: 'حفظ',
                    es: 'Guardar',
                    hi: 'सहेजें',
                    fr: 'Enregistrer',
                    de: 'Speichern',
                    pt: 'Salvar',
                    sw: 'Hifadhi',
                    ha: 'Adana',
                    am: 'አስቀምጥ',
                    om: 'Olkaa’i',
                  })}
            </span>
          </button>
        </form>
      </section>

      {/* 11-Language Selection */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
          <Globe className="w-4 h-4 text-amber-400" />
          <span>
            {t(language, {
              en: 'Interface & Preferred Book Language',
              ar: 'لغة التطبيق والقراءة المفضلة',
              es: 'Idioma de la Interfaz y Lectura',
              hi: 'ऐप और पसंदीदा पुस्तक भाषा',
              fr: 'Langue de l’Interface et des Livres',
              de: 'Oberflächen- & Buchsprache',
              pt: 'Idioma da Interface e dos Livros',
              sw: 'Lugha ya Programu na Kusoma',
              ha: 'Harshen Manhaja da Karatu',
              am: 'የመተግበሪያ እና የንባብ ቋንቋ',
              om: 'Afaan Appii fi Dubbisaa',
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
                className={`p-3 rounded-xl border text-start transition-colors cursor-pointer flex items-center justify-between gap-2 ${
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
              en: 'The Library Telegram Bot',
              ar: 'بوت تيليجرام The Library',
              es: 'Bot de Telegram The Library',
              hi: 'The Library टेलीग्राम बॉट',
              fr: 'Bot Telegram The Library',
              de: 'The Library Telegram-Bot',
              pt: 'Bot do Telegram The Library',
              sw: 'Boti ya Telegram The Library',
              ha: 'Bot na Telegram The Library',
              am: 'የ The Library ቴሌግራም ቦት',
              om: 'Bootii Telegram The Library',
            })}
          </span>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          {t(language, {
            en: 'Follow our Telegram bot for newly added public domain editions and language translations.',
            ar: 'تابع بوت تيليجرام الخاص بنا للحصول على الإصدارات والترجمات الجديدة.',
            es: 'Sigue nuestro bot de Telegram para enterarte de nuevos libros y traducciones.',
            hi: 'नए जोड़े गए क्लासिक संस्करणों और अनुवादों के लिए हमारे टेलीग्राम बॉट से जुड़ें।',
            fr: 'Rejoignez notre bot Telegram pour suivre les nouvelles publications et traductions.',
            de: 'Folge unserem Telegram-Bot für neue Ausgaben und Übersetzungen.',
            pt: 'Siga nosso bot no Telegram para novas edições e traduções.',
            sw: 'Fuata boti yetu ya Telegram kwa matoleo mapya na tafsiri za lugha.',
            ha: 'Bi bot ɗinmu na Telegram don sababbin littattafai da fassarori.',
            am: 'አዳዲስ መጽሐፍት እና የቋንቋ ትርጉሞች ሲጨመሩ ለማወቅ የቴሌግራም ቦታችንን ይቀላቀሉ።',
            om: 'Kitaabota haaraa fi hiikkaawwan dabalataan argachuuf bootii keenya hordofaa.',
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
              ar: 'مسح تقدم القراءة والإشارات المرجعية',
              es: 'Borrar Progreso y Marcadores',
              hi: 'पठन प्रगति और बुकमार्क हटाएँ',
              fr: 'Effacer Progression et Signets',
              de: 'Lesefortschritt & Lesezeichen löschen',
              pt: 'Limpar Progresso e Marcadores',
              sw: 'Futa Maendeleo na Alamisho',
              ha: 'Share Ci Gaban Karatu da Alamomi',
              am: 'የንባብ ሂደትና ዕልባቶችን አጥፋ',
              om: 'Adeemsa Dubbisaa Haqi',
            })}
          </div>
          <p className="text-xs text-slate-400">
            {t(language, {
              en: 'Resets your local reading history on this browser.',
              ar: 'يعيد تعيين سجل القراءة المحلي على هذا المتصفح.',
              es: 'Restablece tu historial local en este dispositivo.',
              hi: 'इस ब्राउज़र पर आपका स्थानीय पठन इतिहास रीसेट करता है।',
              fr: 'Réinitialise votre historique local sur cet appareil.',
              de: 'Setzt Ihren lokalen Leseverlauf in diesem Browser zurück.',
              pt: 'Redefine seu histórico local de leitura neste navegador.',
              sw: 'Hufuta historia yako ya kusoma kwenye kivinjari hiki.',
              ha: 'Yana sake saita tarihin karatunka a wannan manhaja.',
              am: 'በዚህ መሣሪያ ላይ የተቀመጠውን የንባብ ታሪክ ያጸዳል።',
              om: 'Seenaa dubbisaa meeshaa kana irraa qulqulleessa.',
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
            {t(language, {
              en: 'Reset',
              ar: 'إعادة تعيين',
              es: 'Borrar',
              hi: 'रीसेट',
              fr: 'Effacer',
              de: 'Zurücksetzen',
              pt: 'Limpar',
              sw: 'Futa',
              ha: 'Share',
              am: 'አጥፋ',
              om: 'Haqi',
            })}
          </span>
        </button>
      </section>
    </div>
  );
};
