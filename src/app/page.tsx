import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { notFound, redirect } from 'next/navigation'
import { Catalog } from '@/components/catalog'
import { catalogQuery, createQueryClient } from '@/lib/queries'
import { PAGE_SIZE } from '@/lib/pokeapi'

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ pagina?: string | string[] }>
}) {
  const { pagina } = await searchParams
  const page = Number(pagina ?? 1)
  if (
    pagina !== undefined &&
    (typeof pagina !== 'string' ||
      !/^[1-9]\d*$/.test(pagina) ||
      !Number.isSafeInteger(page * PAGE_SIZE))
  )
    redirect('/')
  const client = createQueryClient()
  const list = await client.fetchQuery(catalogQuery(page))
  if (page > Math.max(1, Math.ceil(list.count / PAGE_SIZE))) notFound()
  return (
    <HydrationBoundary state={dehydrate(client)}>
      <Catalog page={page} />
    </HydrationBoundary>
  )
}
