# Emiliano Guttlein — Portfolio

Sitio de perfil profesional: experiencia, proyectos destacados con casos de estudio, stack y contacto. Bilingüe (ES/EN), estático casi en su totalidad y sin backend propio.

**Stack:** Next.js 16 (App Router, Cache Components) · React 19 · TypeScript strict · Tailwind CSS 4 · MDX · `next/og` · Vercel Analytics + Speed Insights.

## Puesta en marcha

```bash
npm ci
cp .env.example .env.local   # opcional: sin token se usan los datos de respaldo
npm run dev                  # http://localhost:3000 → redirige a /es o /en
```

| Script | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo (Turbopack) |
| `npm run build` / `npm start` | Build y servidor de producción |
| `npm run lint` | ESLint (`eslint-config-next`) |
| `npm run typecheck` | `next typegen && tsc --noEmit` (genera los tipos de rutas antes de chequear) |

### Variables de entorno

| Variable | Requerida | Uso |
| --- | --- | --- |
| `GITHUB_TOKEN` | No | Datos en vivo de los repos destacados (último commit, cantidad de commits, lenguajes). Sin token o si la API falla, se usa `fallback` de `content/projects.json`. |
| `NEXT_PUBLIC_SITE_URL` | No | URL canónica para metadata, OG, sitemap y robots. En Vercel cae a `VERCEL_PROJECT_PRODUCTION_URL`. |

**Token de GitHub (fine-grained, solo lectura):** GitHub → Settings → Developer settings → Fine-grained tokens → *Only select repositories* (los repos de los proyectos destacados) → Repository permissions: **Metadata: read** y **Contents: read** (el conteo de commits lo requiere). Nada de escritura. En Vercel se carga en *Project → Settings → Environment Variables* para Production.

## Arquitectura

```
content/                     Fuente de verdad, editada a mano (sin CMS)
  profile.json               Perfil, experiencia, educación, certificaciones (campos {es,en})
  projects.json              Proyectos destacados + datos de respaldo de GitHub
  skills.json                Stack agrupado, con evidencia (proyecto / empresa / CV)
  projects/<slug>.<locale>.mdx  Casos de estudio
src/
  proxy.ts                   Redirección de / a /es o /en según Accept-Language
  i18n/                      Locales, helper tr() y diccionarios de UI tipados
  lib/content.ts             Carga y normaliza el contenido; formato de fechas y lenguajes
  lib/github.ts              getRepoStats(): API de GitHub con caché de 24 h y fallback
  lib/og.tsx                 Plantilla común de imágenes Open Graph
  components/                Scramble (efecto del hero), RepoMeta, LanguageSwitch, Todo
  assets/                    Fuente de las OG, portrait.jpg (Sobre mí) y portrait-og.jpg (OG de la home)
  app/[locale]/              Layout raíz, home, 404, OG de la home
  app/[locale]/projects/[slug]/  Caso de estudio + su imagen OG
  app/sitemap.ts, robots.ts
```

Flujo de datos de un proyecto:

```
content/projects.json ──► lib/content.ts ──► page.tsx (Server Component)
                                                │
                                                ▼
                         <RepoMeta> ──► getRepoStats(githubId, fallback)
                                          "use cache" · cacheLife 24 h
                                          ├─ OK    → API de GitHub (repo, languages, commits)
                                          └─ error → fallback de projects.json (reintenta en 1 h)
```

## Decisiones técnicas

1. **ISR con Cache Components, no con `export const revalidate`.** El proyecto usa `cacheComponents: true` (default de Next 16), donde `revalidate` por segmento no está permitido. `getRepoStats` es una función con `"use cache"` y `cacheLife({ revalidate: 86_400 })`: las páginas se prerenderizan y los datos de GitHub se regeneran en segundo plano cada 24 h. Si la API falla, el fallback se cachea solo 1 h para reintentar pronto en vez de quedar 24 h con datos viejos.
2. **Repos referenciados por id numérico** (`/repositories/{id}`), no por `owner/nombre`. Los proyectos destacados son privados: así el nombre real del repo nunca aparece en el código, el HTML ni las imágenes. La validación de la respuesta de la API (tipos de `pushed_at`, lenguajes y commits) se hace antes de usarla. La cantidad de commits sale del header `Link` de `?per_page=1` (una sola request).
3. **Contenido en JSON + MDX, sin CMS.** Es un sitio de una persona: editar un JSON versionado es más simple y auditable que un CMS. Los campos traducibles son `{ es, en }` y se resuelven con `tr(value, locale)`. El relevamiento original (`research/`) queda fuera del repo porque contiene datos privados y hallazgos de seguridad.
4. **i18n con segmento `[locale]` + `proxy.ts`.** Rutas `/es/...` y `/en/...` prerenderizadas con `generateStaticParams`. El proxy solo redirige cuando falta el prefijo. Los diccionarios de UI se tipan como `typeof es`, así que a la versión EN no le puede faltar una clave sin que falle el typecheck. `alternates.languages` y el sitemap declaran `hreflang`.
5. **Casos de estudio en MDX** con `@next/mdx` e import dinámico por `slug` y `locale`, prerenderizados con `generateStaticParams`. Estructura fija: problema, qué hace, decisiones, resultado y pendientes. Como `dynamicParams` no existe con Cache Components, la página exporta `ensureStatic = "navigation"`: un slug inexistente espera el render completo y `notFound()` devuelve un 404 real (sin eso, el shell empieza a transmitirse y queda 200 + `noindex`).
6. **"No inventar datos" como regla de producto.** Lo que no surge del CV, LinkedIn o GitHub se muestra en el sitio como TODO visible (componente `<Todo>`, estilo de nota amarilla) en vez de rellenarse.
7. **Imágenes OG dinámicas con `next/og`** para la home y cada proyecto, en ambos idiomas. Tienen `generateStaticParams`, así que se generan en el build. La fuente se lee de `src/assets/`, sin depender de la red. La de la home suma el retrato. El cuadrado rojo se dibuja como un `div` porque el carácter `■` no está en la fuente.
8. **Retrato "impreso" sobre el papel.** `portrait.jpg` es un recorte con el fondo llevado a blanco puro (255). En «Sobre mí», `mix-blend-mode: multiply` va en el `<figure>` y no en el `<img>`: la animación y el sticky crean un contexto de apilamiento, y dentro de él la imagen solo vería transparencia. Así el blanco se vuelve color papel. `next/og` ignora `mix-blend-mode`, así que la OG usa `portrait-og.jpg`, con el papel (#f2efe8) ya aplicado. Para cambiar la foto: reemplazar `portrait.jpg` manteniendo el fondo blanco puro y regenerar `portrait-og.jpg` multiplicándola por #f2efe8 (por ejemplo, con `sharp` y `blend: "multiply"`).
9. **Efecto del hero ("signal scramble") sin costo de accesibilidad ni SEO.** El HTML del servidor ya trae el texto final (sirve sin JS y para buscadores). El efecto es `aria-hidden` y un `sr-only` aporta el nombre accesible; respeta `prefers-reduced-motion`. Las animaciones al hacer scroll usan CSS `animation-timeline: view()` como mejora progresiva, sin JS.
10. **Analytics y Speed Insights solo en Vercel** (`process.env.VERCEL`): localmente sus scripts devuelven 404 y ensucian la consola y la auditoría.
11. **Performance.** Se carga una sola variante de IBM Plex Mono (500) y Plex Sans no se precarga (es texto de cuerpo con `display: swap`). Con eso la home pasó de 94 a 96–97 en Lighthouse mobile. Se probó `experimental.inlineCss` y se descartó: el HTML pasó de 18 a 31 KB (el CSS queda duplicado en el payload RSC) sin mejorar el LCP.

## Calidad

- **CI** (`.github/workflows/ci.yml`): lint, typecheck y build en cada PR y en cada push a `main`. El build corre sin token a propósito, para garantizar que el fallback alcanza.
- **Lighthouse mobile** (build de producción local, datos de respaldo):

  | Página | Performance | Accesibilidad | Buenas prácticas | SEO |
  | --- | --- | --- | --- | --- |
  | `/es` | 96–97 | 100 | 100 | 100 |
  | `/en` | 96 | 100 | 100 | 100 |
  | `/es/projects/optica-3d` | 95–97 | 100 | 100 | 100 |
  | `/es/projects/nephalem-codex` | 97 | 100 | 100 | 100 |
  | `/en/projects/dos-llaves` | 96–97 | 100 | 100 | 100 |

- **Teclado:** skip link a `#main`, foco visible (outline rojo) en todos los controles, orden de foco = orden visual, tarjetas de proyecto con un único link principal más los secundarios.

## Agregar un proyecto

1. Obtener el id del repo: `gh api repos/<owner>/<repo> --jq .id`.
2. Agregar la entrada en `content/projects.json` (`slug`, `githubId`, textos `{es,en}`, `stack`, `demo` o `demoTodo`, y un `fallback` con `pushedAt`, `commits` y `languages`).
3. Crear `content/projects/<slug>.es.mdx` y `<slug>.en.mdx`.
4. Si el repo es privado, darle acceso al token de GitHub (Metadata + Contents: read).

## Deploy

Importar el repo en Vercel (framework Next.js, sin configuración extra), cargar `GITHUB_TOKEN` y, si hay dominio propio, `NEXT_PUBLIC_SITE_URL`. Analytics y Speed Insights se activan desde el panel del proyecto en Vercel.
