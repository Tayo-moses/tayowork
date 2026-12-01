import { createFileRoute, redirect } from '@tanstack/react-router'

// The Leafmover case study moved to /leafmover, with a live demo of the dashboard
export const Route = createFileRoute('/work/leafmover')({
  beforeLoad: () => {
    throw redirect({ to: '/leafmover', statusCode: 301 })
  },
})
