// Routes the sample backend doesn't have, added for the portfolio demo. They are registered before the sample
// backend's own routes, so they answer first. Nothing here leaves the browser.
import { app, handle } from "./shim.js";

const ok = (res, data, extra = {}) => res.json({ success: true, data, ...extra });

// ---------- Merchant assistant: a short canned reply instead of OpenAI ----------
app.get("/api/assistant/status", (_req, res) => res.json({ ready: true }));
app.post("/api/assistant/chat", (_req, res) => res.json({
  message: "This is a demo copy of Leafmover, so I can't answer here. In the real app I can draft a product, update your business details or tell you how your sales are going.",
}));

// ---------- Sign-up and onboarding (Register → Verify email → About you → Your shop → Location → Welcome) ----------
// What the visitor typed along the way. On the last step the sample shop for their country becomes "their" shop:
// their name, email and business name are written into the sample merchant through its own routes.
let signup = {};
const SESSION = "mock-session";

app.post("/api/v1/registration/start", (req, _res, next) => { signup = { email: String(req.body?.email || "").trim() }; next(); });
app.post("/api/v1/registration/google", (_req, res) => { signup = { email: "" }; ok(res, { sessionToken: SESSION }); });
app.post("/api/v1/registration/verify-email", (_req, res) => ok(res, { verified: true, sessionToken: SESSION }));
app.patch("/api/v1/registration/personal-info", (req, res) => {
  const { firstName = "", lastName = "" } = req.body || {};
  Object.assign(signup, { firstName: String(firstName).trim(), lastName: String(lastName).trim() });
  ok(res, { sessionToken: SESSION });
});
app.patch("/api/v1/registration/shop-details", (req, res) => {
  const { businessName = "", businessDescription = "", customShopUrl = "" } = req.body || {};
  Object.assign(signup, { businessName: String(businessName).trim(), businessDescription: String(businessDescription).trim(), shopUrl: customShopUrl });
  ok(res, { sessionToken: SESSION });
});
app.patch("/api/v1/registration/location", (req, res) => {
  const location = req.body || {};
  const code = ["NG", "US", "GB", "DE"].includes(location.countryCode) ? location.countryCode : "NG";
  const tokens = { accessToken: `mock-${code}`, refreshToken: `mock-refresh-${code}`, expiresIn: 86400 };
  const headers = { authorization: `Bearer ${tokens.accessToken}` };
  const fullName = [signup.firstName, signup.lastName].filter(Boolean).join(" ");
  const profile = Object.fromEntries(Object.entries({
    firstName: signup.firstName, lastName: signup.lastName, name: fullName, fullName, email: signup.email,
    businessName: signup.businessName, shopUrl: signup.shopUrl,
  }).filter(([, value]) => value));
  const user = handle({ method: "PATCH", path: "/api/v1/auth/me", headers, body: profile }).body?.data;
  const business = Object.fromEntries(Object.entries({
    businessName: signup.businessName, businessDescription: signup.businessDescription, shopUrl: signup.shopUrl,
  }).filter(([, value]) => value));
  if (Object.keys(business).length) handle({ method: "PUT", path: "/api/v1/settings/business", headers, body: business });
  signup = {};
  ok(res, { user, tokens });
});

// ---------- Team access: a member's product counts only cover the products they can open ----------
// (The sample backend filters the product list for members but counts every product in the shop.)
app.get("/api/v1/products/statistics", (req, res, next) => {
  if (!String(req.headers.authorization || "").includes("~")) return next(); // the owner: sample backend's own figures
  const query = { limit: "1000", ...(req.query.type ? { type: req.query.type } : {}) };
  const list = handle({ method: "GET", path: "/api/v1/products", headers: req.headers, query }).body?.data || [];
  const count = status => list.filter(p => String(p.status).toLowerCase() === status).length;
  ok(res, { totalCount: list.length, activeCount: count("published"), publishedCount: count("published"), draftCount: count("draft") });
});

// ---------- Uploads: show the visitor's own file (a blob: URL that lives only in this tab) ----------
const fileIn = req => {
  if (!req.formData) return null;
  for (const [, value] of req.formData.entries()) if (typeof value !== "string") return value;
  return null;
};
const blobUrl = file => URL.createObjectURL(file);

app.post("/api/v1/products/upload-file", (req, res, next) => {
  const file = fileIn(req);
  if (!file) return next();
  const url = blobUrl(file);
  ok(res, { url, fileUrl: url, fileName: file.name, name: file.name, size: file.size, mimeType: file.type });
});
app.post("/api/v1/website-templates/assets", (req, res, next) => {
  const file = fileIn(req);
  if (!file) return next();
  ok(res, { url: blobUrl(file), publicId: `asset-${Date.now()}` });
});
app.post("/api/v1/auth/avatar", (req, res, next) => {
  const file = fileIn(req);
  if (!file) return next();
  const url = blobUrl(file);
  ok(res, { avatarUrl: url, avatar: url });
});
app.post("/api/v1/auth/avatar-base64", (req, res) => ok(res, { avatarUrl: req.body?.base64Data || "", avatar: req.body?.base64Data || "" }));
