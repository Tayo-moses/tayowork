// The in-browser backend: the sample backend's routes behind an axios adapter and a fetch wrapper.
// Import order matters: demo routes first so they answer before the sample backend's catch-alls.
import { AxiosError, AxiosHeaders, CanceledError } from "axios";
import { handle } from "./shim.js";
import "./demo-routes.js";
import "./mock-backend.js";

const BASE = import.meta.env.BASE_URL; // "/leafmover/app/"
const API_HOST = new URL(import.meta.env.VITE_API_BASE_URL).host;
const LATENCY = 120; // ms, so loading states still show briefly

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

// The sample backend gives invite links as "/join/<token>"; under the demo's subpath they need the base in front.
function withBase(value) {
  if (Array.isArray(value)) return value.map(withBase);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, v]) => [key,
      key === "inviteUrl" && typeof v === "string" && v.startsWith("/join/") ? `${BASE}${v.slice(1)}` : withBase(v)]));
  }
  return value;
}

function parseQuery(searchParams) {
  const query = {};
  for (const [rawKey, value] of searchParams.entries()) {
    const key = rawKey.endsWith("[]") ? rawKey.slice(0, -2) : rawKey;
    if (rawKey.endsWith("[]") || key in query) query[key] = [].concat(query[key] ?? [], value);
    else query[key] = value;
  }
  return query;
}

function parseBody(data) {
  if (data == null || data === "") return { body: {} };
  if (typeof FormData !== "undefined" && data instanceof FormData) {
    const body = {};
    for (const [key, value] of data.entries()) body[key] = typeof value === "string" ? value : value.name;
    return { body, formData: data };
  }
  if (data instanceof URLSearchParams) return { body: Object.fromEntries(data) };
  if (typeof data === "string") {
    try { return { body: JSON.parse(data) }; } catch { return { body: data }; }
  }
  return { body: data };
}

const lowerKeys = headers => Object.fromEntries(Object.entries(headers || {}).map(([k, v]) => [k.toLowerCase(), v == null ? "" : String(v)]));

/** Answers a request inside the browser. Returns { status, data (cloned), headers, isJson } or null when it isn't an API call. */
export function respond({ method, url, headers, data }) {
  const parsed = new URL(url, window.location.href);
  const isApi = parsed.host === API_HOST || (parsed.origin === window.location.origin && parsed.pathname.startsWith("/api/"));
  if (!isApi) return null;
  const { body, formData } = parseBody(data);
  const result = handle({
    method, path: parsed.pathname, query: parseQuery(parsed.searchParams), body, formData,
    headers: { origin: `${window.location.origin}${BASE.replace(/\/$/, "")}`, ...lowerKeys(headers) },
  });
  // A JSON round trip, like a real network hop, so the app never holds the sample backend's own objects.
  const cloned = result.isJson ? withBase(JSON.parse(JSON.stringify(result.body ?? null))) : result.body;
  return { status: result.status, data: cloned, headers: { "content-type": "application/json", ...result.headers }, isJson: result.isJson };
}

/** The axios adapter. Installed as axios.defaults.adapter before the app's axios clients are created. */
export async function mockAdapter(config) {
  const headers = config.headers instanceof AxiosHeaders ? config.headers.toJSON() : config.headers;
  const url = buildUrl(config);
  const throwIfAborted = () => { if (config.signal?.aborted) throw new CanceledError(null, config); };
  throwIfAborted();
  await wait(LATENCY);
  throwIfAborted();

  const answer = respond({ method: config.method, url, headers, data: config.data });
  if (!answer) {
    // Not an API call (nothing in this app makes one through axios today): never let it reach the network.
    throw new AxiosError(`Blocked in the demo: ${url}`, AxiosError.ERR_NETWORK, config, null);
  }
  let data = answer.data;
  if (config.responseType === "blob") data = new Blob([answer.isJson ? JSON.stringify(data) : String(data ?? "")], { type: answer.headers["content-type"] });
  else if (config.responseType === "text" && answer.isJson) data = JSON.stringify(data);
  const response = { data, status: answer.status, statusText: String(answer.status), headers: new AxiosHeaders(answer.headers), config, request: {} };
  const validate = config.validateStatus;
  if (!validate || validate(answer.status)) return response;
  throw new AxiosError(`Request failed with status code ${answer.status}`,
    answer.status >= 500 ? AxiosError.ERR_BAD_RESPONSE : AxiosError.ERR_BAD_REQUEST, config, null, response);
}

function buildUrl(config) {
  const base = config.baseURL || "";
  const path = config.url || "";
  const full = /^[a-z][a-z\d+\-.]*:\/\//i.test(path) || !base ? path : `${base.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
  const parsed = new URL(full, window.location.href);
  const params = config.params || {};
  if (params instanceof URLSearchParams) params.forEach((v, k) => parsed.searchParams.append(k, v));
  else Object.entries(params).forEach(([k, v]) => {
    if (v === undefined || v === null) return;
    if (Array.isArray(v)) v.forEach(item => parsed.searchParams.append(`${k}[]`, item));
    else parsed.searchParams.append(k, v instanceof Date ? v.toISOString() : typeof v === "object" ? JSON.stringify(v) : v);
  });
  return parsed.toString();
}

/** window.fetch: API calls are answered here, everything else (fonts, images) goes out as usual. */
export function wrapFetch(realFetch) {
  return async function fetch(input, init = {}) {
    const request = input instanceof Request ? input : null;
    const url = request ? request.url : String(input);
    const method = (init.method || request?.method || "GET").toUpperCase();
    const headers = Object.fromEntries(new Headers(init.headers || request?.headers || {}).entries());
    const probe = new URL(url, window.location.href);
    const isApi = probe.host === API_HOST || (probe.origin === window.location.origin && probe.pathname.startsWith("/api/"));
    if (!isApi) return realFetch(input, init);
    await wait(LATENCY);
    const answer = respond({ method, url, headers, data: init.body ?? (request ? await request.clone().text() : undefined) });
    const text = answer.isJson ? JSON.stringify(answer.data) : String(answer.data ?? "");
    return new Response(text, { status: answer.status, headers: answer.headers });
  };
}

/** Signs a sample merchant in, the way the login page would, and returns { user, tokens }. */
export function sampleLogin(email) {
  const answer = respond({ method: "POST", url: `${import.meta.env.VITE_API_BASE_URL}/api/v1/auth/login`, headers: {}, data: JSON.stringify({ email, password: "demo" }) });
  return answer.data.data;
}
