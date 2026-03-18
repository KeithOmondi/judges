import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig(({ mode }) => {
  // ✅ Load env variables
  const env = loadEnv(mode, process.cwd(), "");

  // ✅ Your API base URL (must be defined in .env)
  const API_URL = env.VITE_API_URL || "";
  const API_ORIGIN = API_URL ? new URL(API_URL).origin : "";

  return {
    plugins: [
      react(),
      tailwindcss(),

      VitePWA({
        registerType: "autoUpdate",

        includeAssets: [
          "favicon.ico",
          "apple-touch-icon.png",
          "masked-icon.svg"
        ],

        manifest: {
          name: "HC INFORMATION",
          short_name: "HC",
          description: "High Court Information Portal",

          theme_color: "#000000",
          background_color: "#ffffff",

          display: "standalone",
          start_url: "/",
          scope: "/",
          orientation: "portrait",

          icons: [
            {
              src: "/icons/pwa-192.png",
              sizes: "192x192",
              type: "image/png"
            },
            {
              src: "/icons/pwa-512.png",
              sizes: "512x512",
              type: "image/png"
            },
            {
              src: "/icons/pwa-512.png",
              sizes: "512x512",
              type: "image/png",
              purpose: "any maskable"
            }
          ]
        },

        workbox: {
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: true,

          runtimeCaching: [
            // 🔥 API CACHE (from ENV)
            {
              urlPattern: ({ url }) =>
                url.pathname.startsWith("/api") ||
                (API_ORIGIN && url.origin === API_ORIGIN),

              handler: "NetworkFirst",

              options: {
                cacheName: "api-cache",
                networkTimeoutSeconds: 5,

                expiration: {
                  maxEntries: 50,
                  maxAgeSeconds: 60 * 60 * 24 // 1 day
                },

                cacheableResponse: {
                  statuses: [0, 200]
                }
              }
            },

            // 🖼️ IMAGES CACHE
            {
              urlPattern: ({ request }) => request.destination === "image",
              handler: "CacheFirst",
              options: {
                cacheName: "image-cache",
                expiration: {
                  maxEntries: 100,
                  maxAgeSeconds: 60 * 60 * 24 * 30
                }
              }
            },

            // 📄 STATIC ASSETS
            {
              urlPattern: ({ request }) =>
                request.destination === "script" ||
                request.destination === "style",
              handler: "StaleWhileRevalidate",
              options: {
                cacheName: "static-resources"
              }
            }
          ]
        },

        devOptions: {
          enabled: true
        }
      })
    ]
  };
});