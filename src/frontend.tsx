/**
 * This file is the entry point for the React app, it sets up the root
 * element and renders the App component to the DOM.
 *
 * It is included in `src/index.html`.
 */

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";

const elem = document.getElementById("root")!;
const app = (
  <StrictMode
    data-dessn-type="div"
    data-dessn-id="src/frontend.tsx:14:2"
    data-dessn-component-name="StrictMode"
    data-dessn-simple-class="true"
  >
    <App
      data-dessn-type="component"
      data-dessn-id="src/frontend.tsx:20:4"
      data-dessn-component-name="App"
      data-dessn-simple-class="true"
      data-dessn-source="src/App.tsx"
    />
  </StrictMode>
);

if (import.meta.hot) {
  // With hot module reloading, `import.meta.hot.data` is persisted.
  const root = (import.meta.hot.data.root ??= createRoot(elem));
  root.render(app);
} else {
  // The hot module reloading API is not available in production.
  createRoot(elem).render(app);
}
