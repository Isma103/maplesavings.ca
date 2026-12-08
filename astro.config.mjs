// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://maplesavings.ca',
  trailingSlash: 'always',
  // Styles go inside each page instead of 4 to 5 separate files: on a phone's first visit those files held up
  // the first paint (v11, Lighthouse on the local build before and after). The CSP allows inline styles.
  build: { format: 'directory', inlineStylesheets: 'always' },
  // Emit every script as a file (no inline <script>) so the CSP in vercel.json can forbid inline scripts.
  vite: { build: { assetsInlineLimit: 0 } },
});
