import type {
  CatalogPage,
  Detail,
  Evolution,
  EvolutionLink,
  EvolutionResponse,
  ListResponse,
  PokemonResponse,
  SpeciesResponse,
} from './types'

const API = 'https://pokeapi.co/api/v2'
export const PAGE_SIZE = 50
export const artwork = (id: number) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`
export const numberLabel = (id: number) => '#' + String(id).padStart(4, '0')
export const pretty = (name: string) =>
  name.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase())

export class ApiError extends Error {
  constructor(public readonly status: number) {
    super(
      status === 404
        ? 'PokéAPI no encontró este registro.'
        : 'PokéAPI no pudo responder.',
    )
  }
}
async function read<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, {
    signal,
    ...(typeof window === 'undefined' ? { next: { revalidate: 86400 } } : {}),
  })
  if (!response.ok) throw new ApiError(response.status)
  return response.json() as Promise<T>
}
function resourceId(url: string) {
  const id = Number(new URL(url).pathname.split('/').filter(Boolean).pop())
  if (!Number.isSafeInteger(id) || id < 1)
    throw new Error('PokéAPI devolvió un identificador inválido.')
  return id
}
export async function getPage(
  page: number,
  signal?: AbortSignal,
): Promise<CatalogPage> {
  const data = await read<ListResponse>(
    `${API}/pokemon?limit=${PAGE_SIZE}&offset=${(page - 1) * PAGE_SIZE}`,
    signal,
  )
  return {
    count: data.count,
    entries: data.results.map(({ name, url }) => ({
      name,
      id: resourceId(url),
    })),
  }
}
function evolutionNode(node: EvolutionLink): Evolution {
  return {
    name: node.species.name,
    id: resourceId(node.species.url),
    children: node.evolves_to.map(evolutionNode),
  }
}
export async function getDetail(
  id: number,
  signal?: AbortSignal,
): Promise<Detail> {
  const pokemon = await read<PokemonResponse>(`${API}/pokemon/${id}/`, signal)
  // Las formas alternativas pueden tener un ID distinto al de su especie.
  const species = await read<SpeciesResponse>(pokemon.species.url, signal)
  const chain = species.evolution_chain
    ? await read<EvolutionResponse>(species.evolution_chain.url, signal)
    : null
  const views = [
    { label: 'Frente', url: pokemon.sprites.front_default },
    { label: 'Espalda', url: pokemon.sprites.back_default },
    { label: 'Frente variocolor', url: pokemon.sprites.front_shiny },
    { label: 'Espalda variocolor', url: pokemon.sprites.back_shiny },
  ]
  return {
    id: pokemon.id,
    name: pokemon.name,
    height: pokemon.height,
    weight: pokemon.weight,
    artwork:
      pokemon.sprites.other?.['official-artwork']?.front_default ??
      pokemon.sprites.front_default,
    types: pokemon.types.map((t) => t.type.name),
    abilities: pokemon.abilities.map((a) => ({
      name: a.ability.name,
      hidden: a.is_hidden,
    })),
    stats: pokemon.stats.map((s) => ({
      name: s.stat.name,
      value: s.base_stat,
    })),
    sprites: views.filter(
      (v): v is { label: string; url: string } => v.url !== null,
    ),
    evolution: chain ? evolutionNode(chain.chain) : null,
  }
}
