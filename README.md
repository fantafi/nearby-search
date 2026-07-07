# Nearby Amenities Search

Vietnamese MVP web app for finding nearby schools, supermarkets/markets, hospitals, parks, and restaurants from an entered address.

## Setup

```bash
pnpm install
pnpm dev
```

Open the local URL printed by Vite.

## Google Maps API Key

Create `.env.local` and set:

```dotenv
VITE_GOOGLE_MAPS_API_KEY=your_key_here
```

The app still runs without a key. Without a key, it shows sample places around a fixed demo coordinate in Ho Chi Minh City and displays a sample-data notice.

For public deployment, restrict the key by HTTP referrer in Google Cloud Console.

## Scripts

```bash
pnpm test:run
pnpm lint
pnpm build
```

## Cloudflare Pages CI/CD

This repository includes a GitHub Actions workflow at `.github/workflows/cloudflare-pages.yml`.

The workflow runs on pull requests, pushes to `main`, and manual dispatches. Pull requests run install, lint, tests, and build. Pushes to `main` and manual dispatches also deploy the built `dist` directory to Cloudflare Pages.

Create a Cloudflare Pages project named:

```text
nearby-amenities-search
```

If you choose a different Cloudflare Pages project name, update `CLOUDFLARE_PROJECT_NAME` in `.github/workflows/cloudflare-pages.yml`.

Add these GitHub repository secrets:

```text
CLOUDFLARE_ACCOUNT_ID
CLOUDFLARE_API_TOKEN
VITE_GOOGLE_MAPS_API_KEY
```

`CLOUDFLARE_API_TOKEN` should have permission to deploy Cloudflare Pages for the target account. `VITE_GOOGLE_MAPS_API_KEY` is optional for sample-data mode, but should be set for production Google Maps results. For public deployment, restrict the Google Maps key by HTTP referrer in Google Cloud Console.

## Manual QA

- Search with no API key and confirm the sample-data notice appears.
- Confirm the search button sits on the same row as the address input.
- Open Settings and change radius, result count, and enabled amenity groups.
- Search again after changing settings and confirm results update.
- Confirm desktop split view shows the left controls/results column and map side by side.
- Confirm mobile viewport stacks search, map, and results.
- Click `Mở Maps` and `Chỉ đường` links from a result card.
- With a configured key, search a Vietnam address and confirm Google results appear.
