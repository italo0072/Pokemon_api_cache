'use client'

import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { detailQuery } from '@/lib/queries'
import { ApiError, numberLabel, pretty } from '@/lib/pokeapi'
import type { Evolution } from '@/lib/types'
import { Art } from './art'

const statLabels: Record<string, string> = {
  hp: 'PS',
  attack: 'Ataque',
  defense: 'Defensa',
  'special-attack': 'Ataque especial',
  'special-defense': 'Defensa especial',
  speed: 'Velocidad',
}
const typeLabels: Record<string, string> = {
  normal: 'Normal',
  fighting: 'Lucha',
  flying: 'Volador',
  poison: 'Veneno',
  ground: 'Tierra',
  rock: 'Roca',
  bug: 'Bicho',
  ghost: 'Fantasma',
  steel: 'Acero',
  fire: 'Fuego',
  water: 'Agua',
  grass: 'Planta',
  electric: 'Eléctrico',
  psychic: 'Psíquico',
  ice: 'Hielo',
  dragon: 'Dragón',
  dark: 'Siniestro',
  fairy: 'Hada',
  stellar: 'Astral',
}
function EvolutionTree({
  node,
  id,
  suffix,
}: {
  node: Evolution
  id: number
  suffix: string
}) {
  return (
    <li>
      <Link
        className="evo"
        href={`/pokemon/${node.id}${suffix}`}
        prefetch={false}
        aria-current={node.id === id ? 'page' : undefined}
      >
        <span className="mono">{numberLabel(node.id)}</span> {pretty(node.name)}
      </Link>
      {node.children.length > 0 && (
        <ul>
          {node.children.map((child) => (
            <EvolutionTree
              key={child.id}
              node={child}
              id={id}
              suffix={suffix}
            />
          ))}
        </ul>
      )}
    </li>
  )
}
export function PokemonDetail({ id, back }: { id: number; back: string }) {
  const { data, isError, error, refetch } = useQuery(detailQuery(id))
  return (
    <>
      <Link className="back" href={back}>
        ← Volver al catálogo
      </Link>
      {!data ? (
        <section className="state" role="status">
          {isError ? (
            <>
              <h1>
                {error instanceof ApiError && error.status === 404
                  ? 'Pokémon no encontrado'
                  : 'No se pudo cargar la ficha'}
              </h1>
              <p>
                {error instanceof ApiError && error.status === 404
                  ? 'Revisá el número o elegí otra especie del catálogo.'
                  : 'Revisá tu conexión e intentá de nuevo.'}
              </p>
              <button onClick={() => void refetch()}>Reintentar</button>
            </>
          ) : (
            <h1>Cargando ficha…</h1>
          )}
        </section>
      ) : (
        <>
          <section className="profile">
            <div className="portrait">
              <Art src={data.artwork} alt={pretty(data.name)} eager />
            </div>
            <div className="bio">
              <span className="mono">Pokédex {numberLabel(id)}</span>
              <h1>{pretty(data.name)}</h1>
              <div className="tags" aria-label="Tipos">
                {data.types.map((t) => (
                  <span key={t} className={'type ' + t}>
                    {typeLabels[t] ?? pretty(t)}
                  </span>
                ))}
              </div>
              <dl className="measure">
                <div>
                  <dt>Altura</dt>
                  <dd>{(data.height / 10).toLocaleString('es-SV')} m</dd>
                </div>
                <div>
                  <dt>Peso</dt>
                  <dd>{(data.weight / 10).toLocaleString('es-SV')} kg</dd>
                </div>
              </dl>
            </div>
          </section>
          <div className="panels">
            <section className="panel">
              <h2>Estadísticas base</h2>
              <dl className="stats">
                {data.stats.map((s) => (
                  <div key={s.name}>
                    <dt>{statLabels[s.name] ?? pretty(s.name)}</dt>
                    <dd>
                      <span className="meter" aria-hidden="true">
                        <i
                          style={{
                            width: Math.min(100, (s.value / 255) * 100) + '%',
                          }}
                        />
                      </span>
                      <strong>{s.value}</strong>
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
            <section className="panel">
              <h2>Habilidades</h2>
              <ul className="abilities">
                {data.abilities.map((a) => (
                  <li key={a.name}>
                    {pretty(a.name)}{' '}
                    <small>{a.hidden ? 'Oculta' : 'Normal'}</small>
                  </li>
                ))}
              </ul>
            </section>
            <section className="panel">
              <h2>Cadena evolutiva</h2>
              {data.evolution ? (
                <ul className="tree">
                  <EvolutionTree
                    node={data.evolution}
                    id={id}
                    suffix={back.slice(1)}
                  />
                </ul>
              ) : (
                <p>PokéAPI no registra una cadena para esta especie.</p>
              )}
            </section>
            <section className="panel">
              <h2>Sprites</h2>
              {data.sprites.length ? (
                <div className="sprites">
                  {data.sprites.map((s) => (
                    <figure key={s.label}>
                      <Art
                        src={s.url}
                        alt={s.label + ' de ' + pretty(data.name)}
                      />
                      <figcaption>{s.label}</figcaption>
                    </figure>
                  ))}
                </div>
              ) : (
                <p>Sin sprites disponibles.</p>
              )}
            </section>
          </div>
        </>
      )}
    </>
  )
}
