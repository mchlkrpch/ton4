import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { nodePolyfills } from 'vite-plugin-node-polyfills'

export default defineConfig({
  plugins: [
    react(),
    nodePolyfills(),
  ],
  server: {
    host: true,
    port: 5173,
    allowedHosts: ['resume-supper-racoon.ngrok-free.dev', '.ngrok-free.dev'], 
    cors: true,
    headers: {
      'ngrok-skip-browser-warning': 'true'
    },
    // ДОБАВЬТЕ ЭТОТ БЛОК:
    hmr: {
      protocol: 'wss',
      host: 'resume-supper-racoon.ngrok-free.dev',
      clientPort: 443
    }
  }
})