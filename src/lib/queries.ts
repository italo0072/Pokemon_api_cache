import { QueryClient, queryOptions } from '@tanstack/react-query'
import { ApiError, getDetail, getPage } from './pokeapi'

const DAY = 24 * 60 * 60 * 1000
export function createQueryClient() {
  const server = typeof window === 'undefined'
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: DAY,
        gcTime: server ? Infinity : 2 * DAY,
        retry: (failures, error) =>
          !server &&
          !(error instanceof ApiError && error.status === 404) &&
          failures < 1,
      },
    },
  })
}
export const catalogQuery = (page: number) =>
  queryOptions({
    queryKey: ['pokemon', 'list', page] as const,
    queryFn: ({ signal }) => getPage(page, signal),
  })
export const detailQuery = (id: number) =>
  queryOptions({
    queryKey: ['pokemon', 'detail', id] as const,
    queryFn: ({ signal }) => getDetail(id, signal),
  })
