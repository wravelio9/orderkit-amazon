import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' supaya build bisa langsung dibuka di GitHub Pages (subfolder repo).
export default defineConfig({
  plugins: [react()],
  base: './',
});
