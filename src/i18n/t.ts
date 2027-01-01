import { en, type MessageKey } from './en';

/**
 * Translate a dot-path key from the English message catalogue.
 * Keeps components free of hard-coded strings and ready for future locales.
 */
export function t(key: MessageKey): string {
  const parts = key.split('.');
  let current: unknown = en;

  for (const part of parts) {
    if (typeof current !== 'object' || current === null || !(part in current)) {
      throw new Error(`Unknown message key: ${key}`);
    }
    current = (current as Record<string, unknown>)[part];
  }

  if (typeof current !== 'string') {
    throw new Error(`Message key does not point to a string: ${key}`);
  }
  return current;
}
