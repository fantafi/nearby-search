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

## Manual QA

- Search with no API key and confirm the sample-data notice appears.
- Confirm the search button sits on the same row as the address input.
- Open Settings and change radius, result count, and enabled amenity groups.
- Search again after changing settings and confirm results update.
- Confirm desktop split view shows the left controls/results column and map side by side.
- Confirm mobile viewport stacks search, map, and results.
- Click `Mở Maps` and `Chỉ đường` links from a result card.
- With a configured key, search a Vietnam address and confirm Google results appear.
