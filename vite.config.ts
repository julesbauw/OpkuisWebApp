import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // GitHub Pages serveert de app onder /<repo-naam>/
  base: '/OpkuisWebApp/',
  plugins: [react(), tailwindcss()],
})
