// Vite config for the Leafmover merchant dashboard demo. Run by build.sh with the CELM checkout (a temporary
// worktree) as the working directory and DEMO_SRC pointing at it:
//   DEMO_SRC=/path/to/celm-worktree vite build --configLoader native --config demos/leafmover/vite.config.mjs
// It never reads the app's .env files (envDir is an empty folder here) and sets the only VITE_ values the demo needs.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
if (!process.env.DEMO_SRC || !fs.existsSync(path.join(process.env.DEMO_SRC, "src/main.jsx"))) throw new Error("Set DEMO_SRC to a CELM checkout (see build.sh).");
const root = fs.realpathSync(process.env.DEMO_SRC); // real path: on macOS the temp folder sits behind a /var symlink

const base = "/leafmover/app/";
const outDir = path.resolve(here, "../../public/leafmover/app");
const bootFile = path.join(here, "boot.js");
const HIDE_ASSISTANT = true;

// The only environment the app sees. Anything VITE_* from the shell is dropped.
for (const key of Object.keys(process.env)) if (key.startsWith("VITE_")) delete process.env[key];
Object.assign(process.env, {
  VITE_API_BASE_URL: "https://api.leafmover-demo.invalid", // never resolves; every call is answered in the browser
  VITE_GOOGLE_CLIENT_ID: "demo", // non-empty so the Google buttons use the stub in stubs/
});

// Plugins come from the app's own node_modules, so the demo builds with the app's exact versions.
async function importFromApp(name) {
  const pkgFile = path.join(root, "node_modules", name, "package.json");
  const pkg = JSON.parse(fs.readFileSync(pkgFile, "utf8"));
  const entry = pkg.exports?.["."]?.import || pkg.module || pkg.main;
  return import(pathToFileURL(path.join(path.dirname(pkgFile), entry)).href);
}
const { default: react } = await importFromApp("@vitejs/plugin-react");

// Public files: copy only the ones the source references by absolute path (the Degular fonts in src/index.css),
// into a staging folder inside the temporary worktree that build.sh deletes afterwards.
const publicSrc = path.join(root, "public");
const publicDir = path.join(root, ".demo-public");
const sourceFiles = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
  const full = path.join(dir, entry.name);
  return entry.isDirectory() ? sourceFiles(full) : /\.(css|jsx?|tsx?)$/.test(entry.name) ? [full] : [];
});
const ASSET_EXT = "svg|png|jpe?g|webp|avif|gif|ico|otf|woff2?|ttf|mp4|webm|pdf|json|txt";
const publicRef = new RegExp(`["'\`(]/((?:[\\w.-]+/)*[\\w .-]+\\.(?:${ASSET_EXT}))(?=["'\`)])`, "g");
const isPublicFile = rel => fs.existsSync(path.join(publicSrc, rel)) && fs.statSync(path.join(publicSrc, rel)).isFile();
fs.rmSync(publicDir, { recursive: true, force: true });
fs.mkdirSync(publicDir, { recursive: true });
for (const file of sourceFiles(path.join(root, "src"))) {
  for (const [, rel] of fs.readFileSync(file, "utf8").matchAll(publicRef)) {
    if (!isPublicFile(rel)) continue;
    fs.mkdirSync(path.dirname(path.join(publicDir, rel)), { recursive: true });
    fs.copyFileSync(path.join(publicSrc, rel), path.join(publicDir, rel));
  }
}

/** Source rewrites so the app runs under /leafmover/app/ and boots the in-browser backend first. */
function leafmoverDemo() {
  const srcDir = path.join(root, "src") + path.sep;
  return {
    name: "leafmover-demo",
    enforce: "pre",
    transform(code, id) {
      const file = id.split("?")[0];
      if (!file.startsWith(srcDir)) return null;
      let out = code;
      if (file === path.join(root, "src/main.jsx")) {
        if (!out.includes("<BrowserRouter>")) throw new Error("src/main.jsx: <BrowserRouter> not found; update the demo's vite config.");
        out = `import ${JSON.stringify(bootFile)};\n${out}`
          .replace("<BrowserRouter>", "<BrowserRouter basename={import.meta.env.BASE_URL.replace(/\\/$/, \"\")}>");
      }
      // Full-page navigations to an absolute path ("window.location.href = '/'") stay under the base.
      out = out.replace(/(window\.location(?:\.href)?\s*=\s*)(["'`])\/(?!\/)/g, `$1$2${base}`);
      // Absolute string paths to public files ("/logo.svg") get the base too. CSS url()s are handled by Vite.
      if (/\.(jsx?|tsx?)$/.test(file)) {
        out = out.replace(publicRef, (match, rel) => (isPublicFile(rel) ? `${match[0]}${base}${rel}` : match));
      }
      return out === code ? null : { code: out, map: null };
    },
    transformIndexHtml(html) {
      // The merchant assistant is hidden: its floating button sits over the access toggles in Invite member / Edit
      // access at phone width. Set HIDE_ASSISTANT to false to show it; it then gives a short canned reply
      // (mock/demo-routes.js) and never calls OpenAI.
      const hide = HIDE_ASSISTANT ? "\n    <style>.admin-assistant { display: none !important; }</style>" : "";
      return html.replace("<head>", `<head>\n    <meta name="robots" content="noindex" />${hide}`);
    },
  };
}

export default {
  root,
  base,
  mode: "production",
  envDir: path.join(here, "env"),
  publicDir,
  cacheDir: path.join(root, ".demo-vite-cache"), // not the app's node_modules/.vite
  plugins: [leafmoverDemo(), react()],
  resolve: {
    alias: { "@react-oauth/google": path.join(here, "stubs/react-oauth-google.js") },
    // The overlay files live outside the app; make sure they share the app's single copy of these.
    dedupe: ["axios", "react", "react-dom"],
  },
  build: {
    outDir,
    emptyOutDir: true,
    sourcemap: false,
    reportCompressedSize: false,
    chunkSizeWarningLimit: 2000,
  },
};
