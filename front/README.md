# AZ Chamber — Website (static front-end)

React + TypeScript + Vite. Every page has its own URL, its own `.tsx` file and its own `.css` file.
No backend yet: forms show a "preview only" message.

## Run locally

```bash
npm install
npm run dev
```
Open http://localhost:5173

## Change the colours

Edit **one file**: `src/styles/theme.css`. Every colour, font and corner radius used on the site is a
variable defined there (for example `--color-primary`, `--color-accent`, `--color-secondary`).
Save the file and the whole site updates.

## Pages and URLs

| URL | File |
|-----|------|
| `/` | `src/pages/Home/Home.tsx` + `Home.css` |
| `/about` | `src/pages/About/About.tsx` + `About.css` |
| `/membership` | `src/pages/Membership/…` |
| `/services` | `src/pages/Services/…` |
| `/business-trade` | `src/pages/Trade/…` |
| `/invest` | `src/pages/Invest/…` |
| `/doing-business` | `src/pages/DoingBusiness/…` |
| `/events` | `src/pages/Events/…` |
| `/insights` | `src/pages/Insights/…` |
| `/partnerships` | `src/pages/Partnerships/…` |
| `/sectors` | `src/pages/Sectors/…` |
| `/resources` | `src/pages/Resources/…` |
| `/contact` | `src/pages/Contact/…` |
| `/member-portal` | `src/pages/MemberPortal/…` |
| `/country-network` | `src/pages/CountryNetwork/…` |
| anything else | `src/pages/NotFound/…` (404) |

To change a URL, edit `src/data/routes.ts` — all menus and links update automatically.
Sections can be linked directly, e.g. `/services#request-a-service`.

## Folder structure

```
src/
  styles/theme.css        ← colours, fonts, shapes (edit this to re-theme)
  styles/base.css         ← reset, typography, buttons
  data/routes.ts          ← URLs and menus
  data/images.ts          ← all photo links
  components/<Name>/      ← Header, Footer, PageLayout, HomeHero, CtaBand, Blocks (each .tsx + .css)
  pages/<Name>/           ← one folder per page (.tsx + .css)
```

## Publishing

Run `npm run build` and upload the `dist/` folder. Because each page has its own URL, the server must send
`index.html` for unknown paths:
- Netlify: `public/_redirects` is already included.
- Vercel: `vercel.json` is already included.
- Apache: add a rewrite rule to `index.html` (see `public/.htaccess`).

## Before launch

- Replace Unsplash photos in `src/data/images.ts` with licensed Azerbaijani photography.
- Fill in "To be announced" items (office, dates, fees) and verify factual content with official sources.
