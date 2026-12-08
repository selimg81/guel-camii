import type { Jahr } from './vakit';
const dateien = import.meta.glob<{ default: Jahr }>('../data/vakitler/*.json', { eager: true });
export const jahre: Record<string, Jahr> = Object.fromEntries(
  Object.values(dateien).map((m) => [String(m.default.jahr), m.default]),
);
export const tagDaten = (key: string) => jahre[key.slice(0, 4)]?.tage[key];
export const istBeispiel = (key: string) => jahre[key.slice(0, 4)]?.beispiel ?? true;
