/** Campos de PokéAPI que consume la aplicación. Las URLs opcionales pueden ser null. */
export interface Resource {
  name: string
  url: string
}
export interface ListResponse {
  count: number
  next: string | null
  previous: string | null
  results: Resource[]
}
export interface PokemonResponse {
  id: number
  name: string
  height: number
  weight: number
  species: Resource
  types: { slot: number; type: Resource }[]
  abilities: { slot: number; is_hidden: boolean; ability: Resource }[]
  stats: { base_stat: number; effort: number; stat: Resource }[]
  sprites: {
    front_default: string | null
    back_default: string | null
    front_shiny: string | null
    back_shiny: string | null
    other?: { 'official-artwork'?: { front_default: string | null } }
  }
}
export interface SpeciesResponse {
  evolution_chain: { url: string } | null
}
export interface EvolutionLink {
  species: Resource
  evolves_to: EvolutionLink[]
}
export interface EvolutionResponse {
  chain: EvolutionLink
}

export interface Entry {
  id: number
  name: string
}
export interface CatalogPage {
  count: number
  entries: Entry[]
}
export interface Evolution extends Entry {
  children: Evolution[]
}
export interface Detail extends Entry {
  height: number
  weight: number
  artwork: string | null
  types: string[]
  abilities: { name: string; hidden: boolean }[]
  stats: { name: string; value: number }[]
  sprites: { label: string; url: string }[]
  evolution: Evolution | null
}
