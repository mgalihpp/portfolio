export type Language = 'en' | 'id';

export const LANGUAGE_COOKIE = 'lang';

export function parseLanguage(value: unknown): Language | null {
  return value === 'en' || value === 'id' ? value : null;
}
