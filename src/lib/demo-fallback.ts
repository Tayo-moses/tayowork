/**
 * The live demos (public/leafmover/app, public/copicart/store, public/copicart/business) are
 * single-page apps. Their files are served as static files; any other path under them (a deep
 * link, or a reload on an inner screen) comes here and gets that demo's index.html.
 */
export function demoFallback(base: string) {
  return async ({ request }: { request: Request }) => {
    const url = new URL(request.url)
    const last = url.pathname.split('/').pop() || ''
    // A missing file (or a demo that hasn't been built) is a 404, never a loop back here
    if (/\.[a-z0-9]+$/i.test(last) || request.headers.get('x-demo-fallback')) {
      return new Response('Not found', { status: 404 })
    }
    const res = await fetch(new URL(`${base}index.html`, url.origin), {
      headers: { 'x-demo-fallback': '1' },
    })
    if (!res.ok) return new Response('Not found', { status: 404 })
    return new Response(await res.text(), {
      headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=0, must-revalidate' },
    })
  }
}
