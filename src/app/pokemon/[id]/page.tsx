import { notFound } from 'next/navigation'
import { PokemonDetail } from '@/components/pokemon-detail'

type Params = Promise<{ id: string }>
export async function generateMetadata({ params }: { params: Params }) {
  const { id } = await params
  return { title: `Ficha #${id}` }
}
export default async function DetailPage({
  params,
  searchParams,
}: {
  params: Params
  searchParams: Promise<{ pagina?: string | string[] }>
}) {
  const { id } = await params
  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) notFound()
  const { pagina } = await searchParams
  const back =
    typeof pagina === 'string' && /^[1-9]\d*$/.test(pagina)
      ? `/?pagina=${pagina}`
      : '/'
  return <PokemonDetail id={Number(id)} back={back} />
}
