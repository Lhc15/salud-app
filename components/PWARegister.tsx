"use client";

import { useEffect } from "react";

export default function PWARegister() {
  useEffect(() => {
    // Registrar service worker (solo funcionará plenamente en contextos seguros: HTTPS o localhost)
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Silencioso: en iOS/HTTP puede fallar y no pasa nada para el MVP.
      });
    }
  }, []);

  return null;
}
