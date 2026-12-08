// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://guelcamii.de',
  // Für eine Vorschau in einem Unterordner (z. B. GitHub Pages): BASE_PATH=/guel-camii/neu npm run build
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'ignore',
  build: {
    // Strenge CSP: keine Inline-Styles/-Skripte im HTML.
    inlineStylesheets: 'never',
    format: 'directory',
  },
  vite: {
    build: { assetsInlineLimit: 0 },
  },
  devToolbar: { enabled: false },
});
