import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
import { fileURLToPath } from "node:url";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "NearCare",
        short_name: "NearCare",
        description: "Find nearby medicines and keep emergency numbers available offline.",
        start_url: "/",
        scope: "/",
        display: "standalone",
        theme_color: "#0f766e",
        background_color: "#f0fdfa",
        icons: [
          { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
        ],
      },
      workbox: {
        directoryIndex: null,
        navigateFallback: null,
        globPatterns: ["**/*.{html,js,css,png,svg,webmanifest}"],
        runtimeCaching: [{
          urlPattern: ({ request }) => request.mode === "navigate",
          handler: "NetworkOnly",
          options: {
            precacheFallback: { fallbackURL: "/offline.html" },
          },
        }],
      },
    }),
  ],
  build: {
    rollupOptions: {
      input: {
        app: fileURLToPath(new URL("./index.html", import.meta.url)),
        offline: fileURLToPath(new URL("./offline.html", import.meta.url)),
      },
    },
  },
});
