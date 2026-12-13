import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In dev, anything starting with /api is forwarded to the Express server,
// so the browser only talks to one origin and we don't need CORS while developing.
export default defineConfig({
  plugins: [react()],
  server: {
    port: process.env.VITE_PORT,
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
});
