import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // The Portfolio, the "How it was made" page and the Game Sales page.
  build: { rollupOptions: { input: ['index.html', 'made/index.html', 'games/index.html'] } },
});
