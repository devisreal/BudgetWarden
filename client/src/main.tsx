import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Toaster } from "sonner";

import App from "./App";
import "./assets/fonts/typography.css";
import "./index.css";

// This is where the app starts. React takes over the <div id="root"> in
// index.html and shows <App /> inside it. The "!" after getElementById tells
// TypeScript "this element definitely exists". <Toaster /> shows popup messages.
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Toaster
      closeButton
      richColors
      toastOptions={{
        style: {
          fontFamily: "var(--font-sans)",
          fontSize: ".9rem",
        },
      }}
    />
    <App />
  </StrictMode>,
);
