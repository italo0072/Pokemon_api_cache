import type { Metadata } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { Providers } from '@/components/providers'
import './globals.css'

export const metadata: Metadata = {
  title: {
    default: 'Atlas Pokémon · Pokédex nacional',
    template: '%s · Atlas Pokémon',
  },
  description:
    'Explorá el catálogo de Pokémon, sus estadísticas y sus líneas evolutivas.',
}
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body>
        <header className="mast">
          <div className="wrap bar">
            <Link className="brand" href="/">
              <span className="ball" aria-hidden="true" />
              Atlas Pokémon
            </Link>
            <nav aria-label="Principal">
              <Link href="/">Catálogo</Link>
              <a href="https://pokeapi.co/" target="_blank" rel="noreferrer">
                PokéAPI ↗
              </a>
            </nav>
          </div>
        </header>
        <main className="wrap">
          <Providers>{children}</Providers>
        </main>
        <footer className="wrap">
          <span>Atlas Pokémon</span>
          <span>Datos e ilustraciones de PokéAPI</span>
        </footer>
      </body>
    </html>
  )
}
