/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `npm run build` genera la versión para GitHub Pages.
// `npm run build:single` genera un solo archivo HTML (útil para vistas previas).
export default defineConfig(({ mode }) => ({
  base: mode === 'single' ? './' : '/genshin-autobattler/',
  plugins: mode === 'single' ? [react(), viteSingleFile()] : [react()],
  build: { outDir: mode === 'single' ? 'dist-single' : 'dist' },
  test: { environment: 'node' },
}));
