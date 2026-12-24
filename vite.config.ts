import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(() => {
    return {
      base: './', // Ensures assets load correctly on GitHub Pages (subpaths & custom domains)
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react()],
      build: {
        rollupOptions: {
          output: {
            manualChunks: {
              firebase: ['firebase/app', 'firebase/auth', 'firebase/firestore'],
              icons: ['lucide-react']
            }
          }
        }
      },
      test: {
        environment: 'jsdom',
        globals: true,
        setupFiles: './tests/setup.ts',
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});

