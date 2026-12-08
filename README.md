English | [简体中文](README.zh-CN.md)

# richardzuikov.com

Personal portfolio website of Richard Zuikov (Embedded Systems & Hardware Developer). A React single-page application featuring a Three.js WebGL2 interactive stage, German/English (`de`/`en`) localization, and light/dark themes.

## Pages & Routes

| Route | Content |
|---|---|
| `/` | Interactive 3D stage (`Stage`) with menu slabs, featured Arcana project cards, and WebGL2 bonfire contact section (graceful non-WebGL / reduced-motion fallback) |
| `/quick` | Quick Read: long-scroll single-page portfolio (`about`, `direction`, `work`, `stack`, `career`, `contact`) |
| `/about` | Full-screen About view |
| `/work` | Full-screen Work view |
| `/stack` | Full-screen Tech Stack view |
| `/career` | Full-screen Career & Certifications view |
| `/lab` | Full projects archive |
| `/impressum` | Legal notice / privacy (also served at `/datenschutz` and `/legal`) |

Redirects:
- `/contact` redirects to `/#bonfire`.
- `/works`, `/portfolio`, and `/dev` redirect to `/lab`.
- Any unmatched route renders the `NotFound` (404) page.

## Stack

From [`package.json`](package.json):

- React 18, React Router 6
- Vite 5 (`@vitejs/plugin-react`)
- Three.js (`three` — procedural WebGL2 stage & bonfire scene)
- Tailwind CSS 3 + Sass (`src/css/style.scss`, `src/css/tokens.css`)
- `@fontsource/anton` & `@fontsource/cinzel` (self-hosted fonts)
- `framer-motion` (menu animations, lazy-loaded), `lucide-react` (icons)
- `clsx` + `tailwind-merge` (`cn()` in `src/lib/utils.js`)

## Development

```sh
npm i
npm run dev      # http://localhost:5173
```

Other scripts:
- `npm run build` — production build output in `dist/`
- `npm run preview` — preview the production build locally
- `npm test` — run unit and script smoke tests (`node --test`)
- `npm run portraits` — run [`scripts/portraits.sh`](scripts/portraits.sh) to convert local raw photos in [`src/assets/portraits/raw/`](src/assets/portraits/raw/README.md) into transparent `1400px` and `700px` WebP cutouts (requires `rembg` and ImageMagick `magick`)

## Deployment

Deployed on Vercel from this repository (`vercel.json` configures SPA rewrites, security headers, and immutable caching for `/assets/*`). Vercel runs `npm run build` and serves `dist/`.
`.npmrc` sets `legacy-peer-deps=true`, which `npm` installs rely on.

## Structure

```text
public/               static files (CV PDF, favicon, OG image, robots.txt, sitemap.xml, bonfire PBR textures)
scripts/
  portraits.sh        local portrait background-removal & WebP export pipeline
src/
  main.jsx            entry point
  App.jsx             router, lazy routes, and wipe transition shell
  pages/              route views (Stage, Quick, About, Work, Stack, Career, Lab, Impressum, NotFound)
  components/         Layout, Header, MenuOverlay, Footer, atlus/, home/, stage/
  three/              Three.js utilities and procedural bonfire scene modules
  data/               featured projects, portrait manifest, stack levels
  hooks/              language, theme, reduced-motion, scroll-spy, reveal, contact-email, wipe-location
  lib/                translations (DE/EN), route/section configs, noise textures, cn() helper
  css/                global SCSS and design tokens
  assets/             images and portrait WebP assets
tests/                unit and script smoke tests (Node.js built-in test runner)
```
