// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://maplesavings.ca',
  trailingSlash: 'always',
  build: { format: 'directory' },
  // Emit every script as a file (no inline <script>) so the CSP in vercel.json can forbid inline scripts.
  vite: { build: { assetsInlineLimit: 0 } },
});
