import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const base =
  process.env.GITHUB_PAGES === 'true' ? '/DubLab_A/' : '/';

export default defineConfig({
  base,
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
  },
});
