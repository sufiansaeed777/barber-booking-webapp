import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import { fileURLToPath, URL } from 'node:url';   // ★ needed for alias path

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)), // ★ @ → src/
    },
  },
  server: {
    proxy: {
      '/api': 'http://localhost:5002',            // keep your API proxy
    },
  },
  build: {
    target: 'es2015', // Support older browsers including Safari
    cssTarget: 'safari12', // Ensure CSS compatibility with Safari 12+
  },
});
