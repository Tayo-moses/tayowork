import { createFileRoute, redirect } from '@tanstack/react-router'

// The Rivy case study moved to /rivy, with the app, the affiliates page and the brand in motion
export const Route = createFileRoute('/work/rivy')({
  beforeLoad: () => {
    throw redirect({ to: '/rivy', statusCode: 301 })
  },
})
