import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Walking Skeleton: Vite sirve la PWA y hace de proxy /api -> backend,
// así el frontend y la API comparten origen en desarrollo (sin CORS en el navegador).
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    // Vite prebundling breaks MapLibre's worker URL in the dev server.
    exclude: ['maplibre-gl'],
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      // Dentro de la red de Compose el backend es alcanzable por su nombre de servicio.
      '/api': {
        target: 'http://backend:3000',
        changeOrigin: true,
      },
    },
    watch: {
      // Activa polling para que el hot-reload funcione en Docker (WSL/Windows/macOS).
      usePolling: true,
    },
  },
});
