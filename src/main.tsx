import React from "react";
import { createRoot } from "react-dom/client";
import { inject } from "@vercel/analytics";

import "./i18n";
import "./index.css";
import App from "./App";

inject();

const container = document.getElementById("root") as HTMLElement;
const root = createRoot(container);

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
