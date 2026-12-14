import { createServerFn } from '@tanstack/react-start';
import { getCookie, getRequestHeader } from '@tanstack/react-start/server';
import { LANGUAGE_COOKIE, parseLanguage, type Language } from '@/lib/language';

/** Resolves the language on the server so SSR markup matches the client. */
export const fetchLanguage = createServerFn({ method: 'GET' }).handler(
  async (): Promise<Language> => {
    const stored = parseLanguage(getCookie(LANGUAGE_COOKIE));
    if (stored) return stored;

    const accepted = getRequestHeader('accept-language') ?? '';
    return /(^|,)\s*id\b/i.test(accepted) ? 'id' : 'en';
  },
);
