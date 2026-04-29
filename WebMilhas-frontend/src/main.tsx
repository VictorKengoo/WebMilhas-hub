import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// PWA: atualiza o app quando houver nova versão (service worker)
if ("serviceWorker" in navigator && import.meta.env.PROD) {
  import("virtual:pwa-register").then(({ registerSW }) => {
    registerSW({ immediate: true });
  });
}

createRoot(document.getElementById("root")!).render(<App />);
