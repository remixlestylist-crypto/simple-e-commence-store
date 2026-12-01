import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const hotelRoot = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        home: resolve(hotelRoot, 'index.html'),
        hotels: resolve(hotelRoot, 'pages/hotels.html'),
        details: resolve(hotelRoot, 'pages/hotel-details.html'),
        booking: resolve(hotelRoot, 'pages/booking.html'),
        contact: resolve(hotelRoot, 'pages/contact.html'),
      },
    },
  },
});
