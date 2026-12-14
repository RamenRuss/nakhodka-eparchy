import { defineConfig } from 'vite';

// Временные публичные туннели — чтобы показать сайт с телефона вне Wi-Fi.
// Vite блокирует незнакомые Host-заголовки, поэтому для демо разрешаем любые.
// Для обычной работы сайта это не нужно — можно вернуть список доменов.
export default defineConfig({
  // base './' — сайт работает из любой папки хостинга
  base: './',
  server: {
    // host 0.0.0.0 — доступ с телефона и других устройств в той же сети
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    allowedHosts: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
    strictPort: true,
    allowedHosts: true,
  },
});
