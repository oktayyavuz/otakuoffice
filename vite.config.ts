import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import electron from 'vite-plugin-electron';
import renderer from 'vite-plugin-electron-renderer';

export default defineConfig({
  server: {
    port: 5173,
    strictPort: true,
    host: '127.0.0.1', 
    cors: true,
    hmr: {
      port: 5173,
      host: '127.0.0.1', 
      protocol: 'ws',
      clientPort: 5173,
    },
    
    watch: {
      usePolling: false,
    },
    
    middlewareMode: false,
  },
  plugins: [
    react(),
    electron([
      {
        entry: 'electron/main.ts',
        vite: {
          build: {},
        },
      },
      {
        entry: 'electron/preload.ts',
      },
    ]),
    renderer(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  base: './',
  define: {
    
    ...(process.env.NODE_ENV === 'production' ? {
      'process.env.NODE_ENV': JSON.stringify('production'),
      'process.platform': JSON.stringify(process.platform),
      'process.version': JSON.stringify(process.version),
    } : {}),
    'global': 'globalThis',
  },
  build: {
    outDir: 'dist',
    rollupOptions: {
      output: {
        manualChunks: undefined,
      },
    },
  },
});


