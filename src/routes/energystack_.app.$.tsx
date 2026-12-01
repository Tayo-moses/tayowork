import { createFileRoute } from '@tanstack/react-router'
import { demoFallback } from '../lib/demo-fallback'

// Deep links inside the live demo get the demo's own index.html
export const Route = createFileRoute('/energystack_/app/$')({
  server: { handlers: { GET: demoFallback('/energystack/app/') } },
})
