// Stands in for react-router-dom inside the storefront source: the same exports, but the browser router
// lives under the demo's base path, and the demo can reach it to navigate in-app.
import { createBrowserRouter as createRouter } from 'react-router-dom'

export * from 'react-router-dom'

export const DEMO_BASENAME = import.meta.env.BASE_URL.replace(/\/$/, '')

export function createBrowserRouter(routes, opts = {}) {
  const router = createRouter(routes, { basename: DEMO_BASENAME, ...opts })
  window.__demoRouter = router
  return router
}
