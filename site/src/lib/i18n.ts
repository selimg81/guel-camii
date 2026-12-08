import de from '../content/de.json';
import tr from '../content/tr.json';

export type Lang = 'de' | 'tr';
export type Content = typeof de;
export const texte: Record<Lang, Content> = { de, tr: tr as Content };
export const homePath = (l: Lang) => (l === 'tr' ? '/tr/' : '/');
