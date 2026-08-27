# Atlas Live Maps

An installable Google Maps-inspired navigation app built with Bun, Vite,
React, shadcn/ui, Tailwind CSS, Heroicons and Leaflet.

## Features

- Interactive road, terrain and night map layers
- Place search, quick destinations and click-to-drop pins
- Road routing with ETA, distance and route fallback when offline
- High-accuracy live location tracking
- Speed, heading, altitude and GPS accuracy telemetry
- Start/end navigation recording with route replay
- Local trip history, per-trip stats and JSON export
- Installable PWA with an offline app shell and cached map/navigation data
- Responsive desktop and mobile layouts

## Run locally

    bun install
    bun run dev

Create a production build:

    bun run build

## Map services

Atlas uses OpenStreetMap, OpenTopoMap and CARTO tiles, Nominatim for place
search, and the public OSRM demo service for routing. Production deployments
with significant traffic should use dedicated or self-hosted providers that
match their usage policies.

Trip history and recorded GPS points stay in the browser's local storage until
the user exports or clears them.
