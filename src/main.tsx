import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

// ✅ PWA auto registration (Vite)
import { registerSW } from "virtual:pwa-register";

const updateSW = registerSW({
  immediate: true,

  onNeedRefresh() {
    // 🔥 Better UX than console.log
    const confirmUpdate = window.confirm(
      "🚀 A new version is available. Reload to update?"
    );

    if (confirmUpdate) {
      updateSW(true); // force update
    }
  },

  onOfflineReady() {
    console.log("✅ App is ready for offline use");

    // Optional: show toast instead
    // alert("App is ready to work offline!");
  },

  onRegistered(registration) {
    console.log("✅ Service Worker registered:", registration);
  },

  onRegisterError(error) {
    console.error("❌ Service Worker registration failed:", error);
  }
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);