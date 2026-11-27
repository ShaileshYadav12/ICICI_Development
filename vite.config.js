import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: false,
    proxy: {
      '/s3-api': {
        target: 'https://intellect-s3.s3.ap-south-1.amazonaws.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/s3-api/, '')
      },
      '/instruction-api': {
        target: 'http://127.0.0.1:9194',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/instruction-api/, '')
      },
      '/report-api': {
        target: 'http://127.0.0.1:9193',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/report-api/, '')
      }
    }
  }
});
