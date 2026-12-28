import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ isSsrBuild, isPreview }) => ({
  appType: isPreview ? 'mpa' : 'spa',
  publicDir: 'scenery',
  build: {
    copyPublicDir: !isSsrBuild,
    ...(isSsrBuild
      ? { rollupOptions: { output: { entryFileNames: 'prerender.mjs' } } }
      : {}),
  },
  plugins: [react(), tailwindcss()],
}))
