import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],

  // The HTML is served by ASP.NET, so the page loads scripts from this dev server.
  server: {
    port: 5173,
    cors: true,
    origin: 'http://localhost:5173',
  },
});
