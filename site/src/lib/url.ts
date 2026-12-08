/** Interner Pfad inklusive base (Netlify: '/', Vorschau im Unterordner: z. B. '/guel-camii/neu'). */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
export const u = (p: string) => BASE + '/' + p.replace(/^\//, '');
