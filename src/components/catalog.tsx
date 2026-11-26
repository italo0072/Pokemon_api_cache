'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { catalogQuery, detailQuery } from '@/lib/queries'
import { artwork, numberLabel, PAGE_SIZE, pretty } from '@/lib/pokeapi'
import type { Entry } from '@/lib/types'
import { Art } from './art'

function Card({
  entry,
  page,
  eager,
}: {
  entry: Entry
  page: number
  eager: boolean
}) {
  const client = useQueryClient()
  const router = useRouter()
  const href = `/pokemon/${entry.id}?pagina=${page}`
  function warm() {
    void client.prefetchQuery(detailQuery(entry.id))
    router.prefetch(href)
  }
  return (
    <Link
      className="card"
      href={href}
      prefetch={false}
      onMouseEnter={warm}
      onFocus={warm}
      onTouchStart={warm}
    >
      <div className="specimen">
        <span className="code">{numberLabel(entry.id)}</span>
        <Art src={artwork(entry.id)} alt="" eager={eager} />
      </div>
      <div className="caption">
        <h3>{pretty(entry.name)}</h3>
        <span aria-hidden="true">↗</span>
      </div>
    </Link>
  )
}
export function Catalog({ page }: { page: number }) {
  const query = useQuery(catalogQuery(page))
  const data = query.data
  if (!data)
    return (
      <section className="state" role="status">
        {query.isError ? (
          <>
            <h2>No se pudo cargar el catálogo</h2>
            <button onClick={() => void query.refetch()}>Reintentar</button>
          </>
        ) : (
          'Cargando catálogo…'
        )}
      </section>
    )
  const pages = Math.ceil(data.count / PAGE_SIZE)
  return (
    <>
      <section className="hero">
        <div>
          <h1>
            Pokédex nacional<span>.</span>
          </h1>
          <p>
            Explorá las especies, compará sus estadísticas y descubrí cómo
            evolucionan.
          </p>
        </div>
        <div className="hero-art" aria-hidden="true">
          <Art src={artwork(6)} alt="" eager />
        </div>
      </section>
      <section aria-label="Catálogo">
        <div className="catalog-head">
          <div>
            <h2>Catálogo de Pokémon</h2>
            <p>
              Registros {(page - 1) * PAGE_SIZE + 1}–
              {(page - 1) * PAGE_SIZE + data.entries.length} de{' '}
              {data.count.toLocaleString('es-SV')}
            </p>
          </div>
          <Pager page={page} pages={pages} />
        </div>
        <div className="cards">
          {data.entries.map((entry, i) => (
            <Card key={entry.id} entry={entry} page={page} eager={i < 4} />
          ))}
        </div>
        <div className="bottom">
          <Pager page={page} pages={pages} />
        </div>
      </section>
    </>
  )
}
function Pager({ page, pages }: { page: number; pages: number }) {
  return (
    <nav className="pager" aria-label="Paginación">
      {page > 1 ? (
        <Link aria-label="Página anterior" href={`/?pagina=${page - 1}`}>
          ←
        </Link>
      ) : (
        <span aria-hidden="true">←</span>
      )}
      <strong>
        {page} / {pages}
      </strong>
      {page < pages ? (
        <Link aria-label="Página siguiente" href={`/?pagina=${page + 1}`}>
          →
        </Link>
      ) : (
        <span aria-hidden="true">→</span>
      )}
    </nav>
  )
}
