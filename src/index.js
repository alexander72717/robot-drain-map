import React from "react";

import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";
import reportWebVitals from "./reportWebVitals";

// 🔧 Agrega este bloque aquí (justo después de los imports)
if (!window.customElements.get("model-viewer")) {
  import("@google/model-viewer");
}

// Luego el resto igual
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

reportWebVitals();
