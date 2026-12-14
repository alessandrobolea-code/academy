import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

let indirizzoApi = 'http://localhost:3000';
if (process.env.API_URL) {
  indirizzoApi = process.env.API_URL;
}

export default defineConfig({
  plugins: [vue()],
  server: {
    proxy: {
      '/api': indirizzoApi,
    },
  },
});
