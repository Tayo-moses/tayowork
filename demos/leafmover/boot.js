// Runs before any of the Leafmover app's own modules (the build puts `import` of this file at the top of src/main.jsx).
//  1. localStorage and sessionStorage live in memory: a reload starts the demo fresh, and the demo never shares
//     storage with the portfolio page or with other demos on the same origin (or with a second frame of itself).
//  2. Every API request is answered inside the browser by the sample backend (mock/), through an axios adapter
//     installed before the app creates its axios client, and a fetch wrapper.
//  3. The visitor starts signed in as the Nigerian sample merchant, Ada's Studio, on the dashboard.
import axios from "axios";
import { mockAdapter, sampleLogin, wrapFetch } from "./mock/index.js";

function memoryStorage() {
  const items = new Map();
  const storage = {
    get length() { return items.size; },
    key: i => [...items.keys()][i] ?? null,
    getItem: key => (items.has(String(key)) ? items.get(String(key)) : null),
    setItem: (key, value) => { items.set(String(key), String(value)); },
    removeItem: key => { items.delete(String(key)); },
    clear: () => items.clear(),
  };
  return storage;
}

for (const name of ["localStorage", "sessionStorage"]) {
  try {
    Object.defineProperty(window, name, { value: memoryStorage(), configurable: true, enumerable: true, writable: false });
  } catch {
    // Can't happen in current browsers; the demo still works, it just shares storage.
  }
}

axios.defaults.adapter = mockAdapter;
window.fetch = wrapFetch(window.fetch.bind(window));

// Signed in as the sample merchant (same keys as src/lib/auth.js AUTH_STORAGE_KEYS).
// ?as=<email> starts as someone else, for linking straight to a view: a team member (?as=bisi@example.com has no
// Finance; ?as=femi@example.com has only Finance) or another country's shop (?as=uk@demo.com, us@…, de@…).
const params = new URLSearchParams(window.location.search);
const startAs = params.get("as");
const { user, tokens } = sampleLogin(startAs || "ada@adasstudio.com");
if (startAs !== null) {
  params.delete("as");
  const query = params.toString();
  window.history.replaceState(window.history.state, "", `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`);
}
localStorage.setItem("isAuthenticated", "true");
localStorage.setItem("authToken", tokens.accessToken);
localStorage.setItem("refreshToken", tokens.refreshToken);
localStorage.setItem("tokenExpiresIn", String(tokens.expiresIn));
localStorage.setItem("authUser", JSON.stringify(user));
