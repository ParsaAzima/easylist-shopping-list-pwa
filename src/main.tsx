import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

/* Register the offline service worker (production only) */
if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then((registration) => {
        registration.addEventListener("updatefound", () => {
          const worker = registration.installing;
          if (!worker) return;
          worker.addEventListener("statechange", () => {
            if (worker.state === "installed" && navigator.serviceWorker.controller) {
              // A new version is ready — reload to pick it up
              if (window.confirm("نسخه جدید ایزی‌لیست آماده است. برای به‌روزرسانی، برنامه دوباره بارگذاری می‌شود.")) {
                window.location.reload();
              }
            }
          });
        });
      })
      .catch(() => {
        /* Service worker unavailable — app still works online */
      });
  });
}
