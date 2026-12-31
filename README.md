# CWP Events

The CodeWithPurpose events site runs on the Next.js App Router and exports to static HTML. The home, events, hackathon, gallery, and community pages have independent, directly reachable routes. The original browser-side event schedule, countdowns, media, and first-visit animation run after the static page loads; without JavaScript, each page still shows its content.

## Development

Use Node.js 22 or newer.

```sh
npm ci
npm run dev
npm run lint
npm run test
npm run typecheck
npm run build
npm run preview
```

The production build is written to `out/`. To preview the site under a sub-path:

```sh
BASE_PATH=/events-cwp/ npm run build
BASE_PATH=/events-cwp/ npm run preview
```

GitHub Actions checks every pull request and every push to `main` (`.github/workflows/pages.yml`): lint, tests, typecheck and build. It does not publish the site. Each page is exported under its own directory, so bookmarks and refreshes do not require routing through the 404 page.

## Public configuration

Copy `.env.example` to `.env.local` if you need overrides. The build accepts the old `VITE_` names as fallbacks, so existing private environment files need not be migrated immediately. These values are embedded in the static site; do not put secrets in them.

- `NEXT_PUBLIC_EVENTS_CSV_URL`: published Google Sheets CSV URL. If omitted, the bundled sample schedule is used. A configured CSV that fails to load displays an error rather than stale sample dates.
- `NEXT_PUBLIC_INTEREST_FORM_URL`: optional public interest form URL.
- `NEXT_PUBLIC_DISCORD_INVITE`: optional invite code override for join links and the member count.
