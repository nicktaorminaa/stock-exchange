import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
  // Settings for Vitest (npm test). jsdom is a fake browser that runs inside Node.
  test: {
    environment: 'jsdom',
    globals: true, // lets Testing Library clean up the fake page after each test
  },
})
