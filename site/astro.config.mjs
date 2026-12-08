// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://guelcamii.de',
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
