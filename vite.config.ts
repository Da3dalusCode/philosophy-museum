import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
  base: '/philosophy-museum/',
  // Local benchmark profiles contain locked files and build snapshots.
  // Only index.html is an application entry point.
  server: {watch: {ignored: ['**/artifacts/**']}},
  optimizeDeps: {entries: ['index.html']},
  plugins: [react()]
});
