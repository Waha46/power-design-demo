// Builds the component package (what product teams install).
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist/lib',
    emptyOutDir: true,
    lib: { entry: 'src/index.ts', formats: ['es'], fileName: () => 'power-design.js' },
    rollupOptions: { external: ['react', 'react-dom', 'react/jsx-runtime'] }
  }
});
