import { createFileRoute } from '@tanstack/react-router'
import { demoFallback } from '../lib/demo-fallback'

// Deep links inside the live demo get the demo's own index.html
export const Route = createFileRoute('/copicart_/store/$')({
  server: { handlers: { GET: demoFallback('/copicart/store/') } },
})
