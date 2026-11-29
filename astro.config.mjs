// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'http://localhost:4321',
  devToolbar: { enabled: false },
  vite: {
    plugins: [tailwindcss()],
  },
});
