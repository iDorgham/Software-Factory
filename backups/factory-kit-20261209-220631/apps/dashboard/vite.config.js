import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const previewCacheHeaders = {
  name: 'dashboard-preview-cache-headers',
  configurePreviewServer(server) {
    server.middlewares.use((request, response, next) => {
      const pathname = (request.url || '').split('?')[0];
      if (pathname.startsWith('/assets/')) {
        response.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      } else if (pathname === '/' || pathname.endsWith('.html')) {
        response.setHeader('Cache-Control', 'no-cache');
      }
      next();
    });
  },
};

export default defineConfig({
  plugins: [react(), previewCacheHeaders],
});
