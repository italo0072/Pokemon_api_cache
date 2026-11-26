'use client'

import { QueryClientProvider, type QueryClient } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { createQueryClient } from '@/lib/queries'

let browserClient: QueryClient | undefined
export function Providers({ children }: { children: ReactNode }) {
  const client =
    typeof window === 'undefined'
      ? createQueryClient()
      : (browserClient ??= createQueryClient())
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>
}
