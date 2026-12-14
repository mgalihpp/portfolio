import { createContext, useContext, useEffect, useState } from 'react';
import { en, type TranslationKey } from '@/constants/locales/en';
import { id } from '@/constants/locales/id';
import { LANGUAGE_COOKIE, parseLanguage, type Language } from '@/lib/language';

export type { Language };

const ONE_YEAR = 60 * 60 * 24 * 365;

const TRANSLATIONS: Record<Language, Record<TranslationKey, string>> = {
  en,
  id,
};

type LanguageProviderProps = {
  children: React.ReactNode;
  /** Language the server rendered with; the client must start from it to hydrate. */
  initialLanguage: Language;
  storageKey?: string;
};

type LanguageProviderState = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
};

const initialState: LanguageProviderState = {
  language: 'en',
  setLanguage: () => null,
  t: (key) => en[key],
};

const LanguageProviderContext =
  createContext<LanguageProviderState>(initialState);

function persistLanguage(language: Language, storageKey: string) {
  localStorage.setItem(storageKey, language);
  document.cookie = `${LANGUAGE_COOKIE}=${language}; path=/; max-age=${ONE_YEAR}; samesite=lax`;
}

export function LanguageProvider({
  children,
  initialLanguage,
  storageKey = 'vite-ui-language',
  ...props
}: LanguageProviderProps) {
  const [language, setLanguage] = useState<Language>(initialLanguage);

  // Visitors who picked a language before it lived in a cookie only have it in
  // localStorage; carry it over once so later reloads render it on the server.
  useEffect(() => {
    if (document.cookie.includes(`${LANGUAGE_COOKIE}=`)) return;
    const stored = parseLanguage(localStorage.getItem(storageKey));
    if (!stored) return;
    persistLanguage(stored, storageKey);
    setLanguage(stored);
  }, [storageKey]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const value = {
    language,
    setLanguage: (language: Language) => {
      persistLanguage(language, storageKey);
      setLanguage(language);
    },
    t: (key: TranslationKey, params?: Record<string, string | number>) => {
      let text = TRANSLATIONS[language][key] ?? en[key];
      if (params) {
        Object.entries(params).forEach(([k, v]) => {
          text = text.replace(new RegExp(`\\{\\{${k}\\}\\}`, 'g'), String(v));
        });
      }
      return text;
    },
  };

  return (
    <LanguageProviderContext.Provider {...props} value={value}>
      {children}
    </LanguageProviderContext.Provider>
  );
}

export const useLanguage = () => {
  const context = useContext(LanguageProviderContext);

  if (context === undefined)
    throw new Error('useLanguage must be used within a LanguageProvider');

  return context;
};
