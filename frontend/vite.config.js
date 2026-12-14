import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// VITE_BASE_PATH is only needed for sub-path hosting (e.g. GitHub Pages: /campuscare/).
// Vercel / Netlify / Render / Cloudflare Pages serve from the domain root, so keep '/'.
export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react(), tailwindcss()],
  server: { port: 5173 },
})
