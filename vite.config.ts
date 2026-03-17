import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icon/pwa-192.png", "icon/pwa-512.png"], // Helpful for caching
      devOptions: {
        enabled: true,
        type: "module",
      },
      manifest: {
        id: "/",
        name: "High Court Portal",
        short_name: "HC Portal",
        description: "High Court Information Portal",
        theme_color: "#355E3B",
        background_color: "#ffffff",
        display: "standalone",
        start_url: "/",
        orientation: "portrait",
        display_override: ["window-controls-overlay"],
        icons: [
          {
            src: "/icon/pwa-192.png", // Updated path to singular 'icon'
            sizes: "192x192",
            type: "image/png",
            purpose: "any" 
          },
          {
            src: "/icon/pwa-512.png", // Updated path to singular 'icon'
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable" 
          }
        ],
        screenshots: [
          {
            src: "/screenshots/pwa-192.png",
            sizes: "1280x720",
            type: "image/png",
            form_factor: "wide",
            label: "High Court Portal Desktop"
          },
          {
            src: "/screenshots/pwa-512.png",
            sizes: "720x1280",
            type: "image/png",
            form_factor: "narrow",
            label: "High Court Portal Mobile"
          }
        ]
      }
    })
  ],
});