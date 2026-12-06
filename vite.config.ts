import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig({
  // Relative asset paths so the single file also runs from file://
  base: './',
  plugins: [react(), viteSingleFile()],
  build: { modulePreload: { polyfill: false }, chunkSizeWarningLimit: 2000 },
  test: { globals: true, include: ['tests/**/*.test.ts'] },
});
