// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://caelestia-kde.github.io',
  base: '/website/',
  devToolbar: { enabled: false },
  vite: {
    plugins: [tailwindcss()],
  },
});
