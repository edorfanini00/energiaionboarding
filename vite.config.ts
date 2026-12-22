import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// Local preview only: pass /api to a preview API on this machine, when one is named.
const proxy = process.env.ENERGIA_PREVIEW_API ? { '/api': { target: process.env.ENERGIA_PREVIEW_API } } : undefined;

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    },
    dedupe: ['react', 'react-dom']
  },
  optimizeDeps: {
    esbuildOptions: {
      target: 'esnext',
      keepNames: true
    },
    include: ['react', 'react-dom', 'framer-motion', 'lucide-react']
  },
  build: {
    target: 'esnext',
    minify: false,
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          motion: ['framer-motion'],
          icons: ['lucide-react']
        }
      }
    }
  },
  server: {
    port: 5173,
    strictPort: false,
    host: true,
    proxy
  },
  preview: { proxy }
});
