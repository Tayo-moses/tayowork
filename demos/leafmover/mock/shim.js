// A tiny Express look-alike that runs in the browser. The sample backend (mock-backend.js) registers its routes on it
// exactly as it would on Express, and the axios adapter / fetch wrapper in index.js hand every request to `handle`.
// Only what the sample backend uses is implemented: app.get/post/put/patch/delete/all/use, path params (":id"),
// wildcards ("*splat"), arrays of paths, next(), req.params/query/body/headers/method/path,
// res.status/json/send/setHeader/type. Handlers run synchronously, so `handle` can also be called before the app boots.

const stack = [];

const escape = s => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&");

// "/api/v1/products/:id" -> { re, keys }. `prefix` matches the path and anything under it (for app.use).
function compile(path, prefix) {
  const keys = [];
  const body = path.split("/").map(segment => {
    if (segment.startsWith(":")) { keys.push(segment.slice(1)); return "([^/]+)"; }
    if (segment.startsWith("*")) { keys.push(segment.slice(1) || "0"); return "(.*)"; }
    return escape(segment);
  }).join("/");
  const re = prefix ? new RegExp(`^${body === "/" ? "" : body}(?=/|$)`) : new RegExp(`^${body}/?$`);
  return { re, keys };
}

function register(method, paths, handlers, prefix) {
  const list = Array.isArray(paths) ? paths : [paths];
  list.forEach(path => stack.push({ method, ...compile(path, prefix), handlers: handlers.flat() }));
}

function use(...args) {
  const path = typeof args[0] === "string" || Array.isArray(args[0]) ? args.shift() : "/";
  register("USE", path, args, true);
}

const passThrough = () => (_req, _res, next) => next();

// A stand-in for Node's Buffer, just enough for `Buffer.isBuffer(req.body) ? req.body.toString("latin1") : ""`.
class RawBody {
  constructor(text) { this.text = text; }
  toString() { return this.text; }
}
export const Buffer = { isBuffer: value => value instanceof RawBody };

// FormData -> the multipart text the sample backend's verification route reads with a regex.
function formDataToMultipart(form) {
  const boundary = "----leafmoverdemo";
  let out = "";
  for (const [name, value] of form.entries()) {
    out += `--${boundary}\r\n`;
    if (typeof value === "string") out += `Content-Disposition: form-data; name="${name}"\r\n\r\n${value}\r\n`;
    else out += `Content-Disposition: form-data; name="${name}"; filename="${value.name || "file"}"\r\nContent-Type: ${value.type || "application/octet-stream"}\r\n\r\n(file)\r\n`;
  }
  return `${out}--${boundary}--\r\n`;
}

export const express = Object.assign(() => app, {
  json: passThrough,
  urlencoded: passThrough,
  // express.raw for multipart: hand the route the multipart text instead of parsed fields.
  raw: () => (req, _res, next) => { if (req.formData) req.body = new RawBody(formDataToMultipart(req.formData)); next(); },
});
export const cors = passThrough;

export const app = {
  use,
  get: (path, ...h) => register("GET", path, h),
  post: (path, ...h) => register("POST", path, h),
  put: (path, ...h) => register("PUT", path, h),
  patch: (path, ...h) => register("PATCH", path, h),
  delete: (path, ...h) => register("DELETE", path, h),
  all: (path, ...h) => register("ALL", path, h),
  listen: () => {},
};

/**
 * Runs one request through the registered middleware and routes, synchronously.
 * request: { method, path, query, body, headers, formData }
 * returns: { status, body, headers, isJson }
 */
export function handle(request) {
  const method = String(request.method || "GET").toUpperCase();
  const path = request.path;
  const result = { status: 200, body: undefined, headers: {}, isJson: false, done: false };

  const res = {
    statusCode: 200,
    get headersSent() { return result.done; },
    status(code) { result.status = code; this.statusCode = code; return this; },
    setHeader(name, value) { result.headers[String(name).toLowerCase()] = value; return this; },
    set(name, value) { return this.setHeader(name, value); },
    type(value) { result.headers["content-type"] = value.includes("/") ? value : `text/${value}`; return this; },
    json(body) { result.body = body; result.isJson = true; result.done = true; return this; },
    send(body) {
      if (body !== null && typeof body === "object") return this.json(body);
      result.body = body; result.done = true; return this;
    },
    end(body) { return this.send(body ?? ""); },
  };

  const req = {
    method, path, url: path, originalUrl: path,
    query: request.query || {},
    body: request.body,
    headers: request.headers || {},
    params: {},
    formData: request.formData || null,
    get: name => req.headers[String(name).toLowerCase()],
  };

  let i = 0;
  const next = error => {
    if (error) throw error;
    while (i < stack.length && !result.done) {
      const layer = stack[i++];
      if (layer.method !== "USE" && layer.method !== "ALL" && layer.method !== method) continue;
      const match = layer.re.exec(path);
      if (!match) continue;
      req.params = Object.fromEntries(layer.keys.map((key, k) => [key, decodeURIComponent(match[k + 1] || "")]));
      // Run this layer's handlers in order; a handler moves on by calling next.
      let h = 0;
      const step = err => {
        if (err) throw err;
        if (result.done) return;
        if (h < layer.handlers.length) layer.handlers[h++](req, res, step);
        else next();
      };
      step();
      return;
    }
  };
  next();

  if (!result.done) return { status: 404, body: { success: false, message: `No sample route for ${method} ${path}` }, headers: {}, isJson: true };
  return result;
}
