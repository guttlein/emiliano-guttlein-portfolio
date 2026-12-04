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
  components/                HeroPortraitReveal, ProjectWall, LensImage, PointerFx, Deferred,
                             CopyEmail, MobileMenu, LanguageSwitch, RepoMeta, Scramble, Todo
  assets/                    Fuente de las OG, portrait-hero.jpg (hero), portrait.jpg (Sobre mí), portrait-og.jpg (OG)
public/projects/             Capturas de las demos y de la app (collage y tarjetas)
  app/[locale]/              Layout raíz, home, 404, OG de la home
  app/[locale]/projects/[slug]/  Caso de estudio + su imagen OG
  app/sitemap.ts, robots.ts
```

Flujo de datos de un proyecto:

```
content/projects.json ──► lib/content.ts ──► projects/[slug]/page.tsx (caso de estudio)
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
8. **Retratos.** `portrait-hero.jpg` (4:5, cara y hombros) va en el hero y `portrait.jpg` en «Sobre mí»; los dos son la foto con el cielo llevado a blanco puro. `next/og` ignora `mix-blend-mode`, así que la OG usa `portrait-og.jpg`, con el papel (#f2efe8) ya multiplicado. Para cambiar la foto: reemplazar los recortes y regenerar `portrait-og.jpg` multiplicándola por #f2efe8 (por ejemplo, con `sharp` y `blend: "multiply"`).
9. **Efectos de la home (dirección D) sin costo de accesibilidad ni SEO.** El HTML del servidor siempre trae el estado final, así que sin JS, con `prefers-reduced-motion` o en pantallas chicas se ve directo.
   - *Hero:* «Emiliano [retrato] Guttlein.» se abre una vez por sesión. Un script en `<head>` pone `html[data-intro="wait"]` (estado cerrado) desde el primer paint, y un script después del `<h1>` lo pasa a `"play"` cuando el retrato está decodificado: en Vercel el primer AVIF se genera on demand y, con un timer fijo, el marco se abría vacío. Al pasar el mouse por el nombre se repite (`.hero-replay`). El nombre accesible va en un `sr-only`.
   - *Collage:* columnas con deriva continua en sentidos opuestos (CSS). El panel usa `overflow: clip`: con `hidden` se volvía contenedor de scroll y congelaba cualquier timeline.
   - *Lupa y spotlight:* un solo listener de `pointermove` (`PointerFx`, menos de 1 KB) setea `--x/--y/--w`; la lupa es un vidrio de 180 px con la captura al doble, y el borde de las tarjetas es un `radial-gradient` en `border-box`. Solo con punteros finos; la lupa se oculta con foco de teclado.
   - *Entrada de tarjetas:* `animation-timeline: view()` con el rango desplazado por índice (los delays en ms no aplican a timelines de scroll).
10. **Analytics y Speed Insights solo en Vercel** (`process.env.VERCEL`): localmente sus scripts devuelven 404 y ensucian la consola y la auditoría.
11. **Performance.** Geist se precarga; Geist Mono no, porque solo se usa en etiquetas chicas. El retrato del hero va con `preload` y AVIF (`images.formats`): en mobile es el LCP. El collage y las capturas de las tarjetas se renderizan recién cuando entran en pantalla (`Deferred`, con `IntersectionObserver`): quedaban dentro del margen de lazy-load de Chrome, se descargaban junto con el retrato y bajaban Performance de 96 a 93. Se probaron `content-visibility` y `experimental.inlineCss`, y se descartaron: el primero no frenaba las descargas (el collage está pegado al borde de la pantalla) y el segundo duplicaba el CSS en el payload RSC (HTML de 18 a 31 KB) sin mejorar el LCP.

## Calidad

- **CI** (`.github/workflows/ci.yml`): lint, typecheck y build en cada PR y en cada push a `main`. El build corre sin token a propósito, para garantizar que el fallback alcanza.
- **Lighthouse mobile** (Lighthouse 12, build de producción local, datos de respaldo, diseño D). La simulación depende de la CPU de la máquina: los 93 salieron de corridas con la CPU un 30% más lenta (`benchmarkIndex` ~1900 contra ~2700).

  | Página | Performance | Accesibilidad | Buenas prácticas | SEO |
  | --- | --- | --- | --- | --- |
  | `/es` | 93–96 | 100 | 100 | 100 |
  | `/en` | 93–96 | 100 | 100 | 100 |
  | `/es/projects/optica-3d` | 93 | 100 | 100 | 100 |
  | `/es/projects/nephalem-codex` | 96–97 | 100 | 100 | 100 |
  | `/en/projects/dos-llaves` | 95–98 | 100 | 100 | 100 |

  CLS 0 en todas. Geist Mono usa `display: "optional"`: con `swap`, su carga tardía corría los títulos de los casos de estudio (CLS 0,2).

- **Teclado:** skip link a `#main`, foco visible (outline rojo) en todos los controles, orden de foco = orden visual, tarjetas de proyecto con un único link principal más los secundarios.

## Agregar un proyecto

1. Obtener el id del repo: `gh api repos/<owner>/<repo> --jq .id`.
2. Agregar la entrada en `content/projects.json` (`slug`, `githubId`, textos `{es,en}`, `stack`, `demo` o `demoTodo`, y un `fallback` con `pushedAt`, `commits` y `languages`).
3. Crear `content/projects/<slug>.es.mdx` y `<slug>.en.mdx`.
4. Si el repo es privado, darle acceso al token de GitHub (Metadata + Contents: read).

## Deploy

Importar el repo en Vercel (framework Next.js, sin configuración extra), cargar `GITHUB_TOKEN` y, si hay dominio propio, `NEXT_PUBLIC_SITE_URL`. Analytics y Speed Insights se activan desde el panel del proyecto en Vercel.
