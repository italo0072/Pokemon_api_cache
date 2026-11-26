import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="state">
      <span className="mono">404</span>
      <h1>Página no encontrada</h1>
      <p>Esta dirección está fuera del catálogo.</p>
      <Link href="/">Volver al catálogo →</Link>
    </section>
  )
}
