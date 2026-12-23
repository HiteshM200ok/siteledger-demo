import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Preview hostnames are passed per process so the dev server accepts the proxy.
const allowedHosts = (process.env.DEV_ALLOWED_HOSTS ?? '')
  .split(',')
  .map((host) => host.trim())
  .filter(Boolean);

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: allowedHosts.length > 0 ? allowedHosts : undefined,
  },
  preview: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: allowedHosts.length > 0 ? allowedHosts : undefined,
  },
});
