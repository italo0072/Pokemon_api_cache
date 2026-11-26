# Atlas Pokémon

Pokédex en español construida con Next.js 16 (App Router), React, TypeScript y TanStack Query v5. El servidor entrega 50 tarjetas por página. Cuando el usuario se detiene en una, el navegador empieza a descargar la ficha completa desde PokéAPI.

## Ejecutar 

Usá Node.js 22 LTS o 24 LTS con npm y una conexión a internet. `package.json`.
version de desarrollo
```bash
npm ci
npm run dev
```

Abrí [localhost:3000](http://localhost:3000). PokéAPI es pública y el proyecto funciona sin claves ni archivo `.env`.

Para revisar los tipos y probar la versión de producción, detené el servidor de desarrollo y ejecutá la siguiente intrucion

```bash
npm run typecheck
npm run build
npm start
```

## Recorrido por la aplicación

| Ruta | Contenido |
| --- | --- |
| `/` | Primera página del catálogo. Cada tarjeta incluye número, nombre e ilustración. |
| `/?pagina=2` | Siguientes 50 registros. El total de páginas se calcula con el conteo real de PokéAPI. |
| `/pokemon/1` | Ficha de Bulbasaur con tipos, seis estadísticas base, habilidades, evoluciones y sprites. |
| `/pokemon/133` | Ficha de Eevee para revisar una cadena con varias ramas. |

Desde una tarjeta, la URL de detalle conserva la página de origen. El enlace **Volver al catálogo** devuelve al mismo grupo de registros. En las fichas, las variantes de sprites disponibles incluyen vista frontal, posterior y variocolor. Las habilidades ocultas tienen una etiqueta propia.

## Transferencia del servidor al navegador

1. El Server Component `src/app/page.tsx` lee la página de la URL y crea un `QueryClient` para esa petición. Ejecuta `fetchQuery(catalogQuery(page))`, que permite enviar un fallo del servidor al límite de errores de la ruta.
2. Una consulta paginada a PokéAPI obtiene los nombres y las URLs de los registros. El ID presente en cada URL permite construir la dirección de la ilustración oficial. Así se evitan 50 consultas individuales para dibujar una página.
3. El servidor ejecuta `dehydrate(client)` y envuelve el catálogo en `HydrationBoundary`. El HTML inicial contiene las tarjetas. Al hidratarse, `useQuery` encuentra la misma clave y los datos frescos que recibió del servidor.
4. En el navegador, `onMouseEnter` ejecuta `prefetchQuery(detailQuery(id))`. El foco del teclado y el inicio de un toque activan el mismo mecanismo. También se precarga la ruta de Next.js al detectar esa intención de navegar.
5. La consulta de detalle lee el Pokémon, sigue su enlace de especie y después el enlace a la cadena evolutiva. Conserva las ramas y reúne los datos necesarios en una ficha. Los archivos de imagen se cargan por separado al mostrarse.
6. La ruta dinámica usa `useQuery(detailQuery(id))` dentro del proveedor compartido. Si la precarga terminó, la ficha se dibuja de inmediato al montar la vista. Si sigue en curso, se comparte la petición activa. Al abrir una URL directamente se muestra el estado de carga y se obtiene la ficha.

## Estrategia de caché

| Ajuste | Valor y motivo |
| --- | --- |
| Claves del catálogo | `['pokemon', 'list', page]`. Cada página conserva sus propios datos. |
| Claves del detalle | `['pokemon', 'detail', id]`. La tarjeta y la ficha usan la misma función y un ID numérico. |
| `staleTime` | `24 * 60 * 60 * 1000` ms. Durante 24 horas los datos se consideran frescos. Superado el plazo, volver a montar la consulta o recuperar el foco puede activar una actualización en segundo plano. |
| `gcTime` del navegador | 48 horas. El plazo empieza cuando una consulta queda sin observadores. Si el usuario regresa a tiempo, puede reutilizar los datos. |
| Cliente del servidor | Se crea por petición. Usa `gcTime: Infinity` para evitar temporizadores de larga duración en el servidor. La instancia queda disponible para la recolección de memoria al finalizar la petición. |
| Caché de Next.js | El `fetch` de la lista en el servidor usa `next.revalidate: 86400` segundos. Las visitas a la misma página pueden aprovechar la respuesta almacenada por Next.js. |
| Duración de la sesión | El cliente de TanStack Query vive en memoria durante la navegación. Recargar por completo o cerrar la pestaña reinicia esa memoria. |
| Recuperación | Ante un fallo temporal, las consultas del navegador permiten un reintento automático. Un 404 no se reintenta automáticamente. Los errores visibles ofrecen reintento manual. |

## Demostrar y algunas pruebas  

Se encontraran en el pdf con capturas de procesos realizados 
[evidencia_pokemon.pdf](evidencia_pokemon.pdf)


## Archivos principales

| Archivo | Responsabilidad |
| --- | --- |
| `src/app/page.tsx` | Paginación en el servidor, obtención de la lista e hidratación. |
| `src/app/pokemon/[id]/page.tsx` | Validación de la ruta dinámica y retorno a la página de origen. |
| `src/components/providers.tsx` | Proveedor y ciclo de vida del cliente de consultas. |
| `src/components/catalog.tsx` | Tarjetas, navegación paginada y precarga por intención. |
| `src/components/pokemon-detail.tsx` | Ficha, estadísticas, sprites y árbol evolutivo. |
| `src/lib/queries.ts` | Claves compartidas y políticas de vigencia, reintento y recolección. |
| `src/lib/pokeapi.ts` y `src/lib/types.ts` | Peticiones, contratos TypeScript de los datos consumidos y transformación a modelos de vista. |

## Fuentes

- [PokéAPI](https://pokeapi.co/) y [repositorio de imágenes de PokéAPI](https://github.com/PokeAPI/sprites).
- [TanStack Query v5 · Renderizado avanzado en el servidor](https://tanstack.com/query/v5/docs/framework/react/guides/advanced-ssr).
- [Next.js · App Router](https://nextjs.org/docs/app).



