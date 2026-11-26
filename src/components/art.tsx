'use client'

import { useState } from 'react'

export function Art({
  src,
  alt,
  eager = false,
}: {
  src: string | null
  alt: string
  eager?: boolean
}) {
  const [failed, setFailed] = useState<string | null>(null)
  if (!src || failed === src)
    return (
      <span className="missing" role="img" aria-label={alt}>
        Sin imagen
      </span>
    )
  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      width={240}
      height={240}
      onError={() => setFailed(src)}
    />
  )
}
