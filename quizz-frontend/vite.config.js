import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In dev, every request to /api/* is forwarded to the Spring Boot backend
// (with the /api prefix removed). This avoids CORS entirely while developing.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
});
