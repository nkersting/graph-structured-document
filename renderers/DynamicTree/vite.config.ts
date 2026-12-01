import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { localApi } from "./server/vite-plugin";

// https://vitejs.dev/config/
export default defineConfig(() => ({
  server: {
    // Local only: not reachable from other machines on the network.
    host: "localhost",
    port: 8080,
  },
  define: {
    __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
  },
  plugins: [
    react(),
    localApi(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
