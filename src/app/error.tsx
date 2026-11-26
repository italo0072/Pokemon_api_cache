'use client'

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <section className="state" role="alert">
      <h1>No se pudo cargar el catálogo</h1>
      <p>Revisá la conexión con PokéAPI y volvé a intentarlo.</p>
      <button onClick={reset}>Reintentar</button>
    </section>
  )
}
