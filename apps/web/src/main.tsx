import "@fontsource-variable/caveat";
import { init } from "@plausible-analytics/tracker";
import "engine";
// After the engine, so our CSS comes after MapLibre's and overrides it.
import "./index.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.tsx";
import { currentRoute, goHome } from "./lib/router.ts";

// Privacy-friendly analytics by Plausible
init({
  domain: "mapboard.bruceroettgers.eu",
  endpoint: "https://p-proxy.bruceroettgers.eu/api/event",
  outboundLinks: true,
});

// Open a board before the first render, unless the link is to one.
if (currentRoute().kind === "none") goHome(true);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
