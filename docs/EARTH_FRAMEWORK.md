# Earth visualization framework

Separate from the existing globe (`lib/world`, `components/world`): this one only **shows pictures and videos that someone supplied**. Page: `/earth` (hidden from search engines until assets exist). Code: `lib/earth/`, `components/earth/`, `app/earth/`.

## Hard rule
Nothing in this project generates images or videos for Earth. The manifest refuses `provenance: "generated"` (and any spelling of ai/generated) by name, refuses remote URLs, `..`, and files outside the allowed folders. Tests: `lib/earth/__tests__/earth.test.ts`.

## What the owner must supply  [đợi bổ sung]
**Nothing was supplied, so `data/earth/assets.manifest.json` is empty and the page says "No Earth picture or video has been supplied yet".** To add content:
1. Put the files in `public/earth/` (png, jpg, jpeg, webp, avif, mp4, webm). Or reuse a file already under `public/assets/`, `public/world/` or `public/themes/`.
2. Add one entry per file to `data/earth/assets.manifest.json`:
```json
{ "id": "blue-marble", "kind": "image", "src": "/earth/blue-marble.webp", "title": "Earth from space",
  "alt": "The Earth seen from space", "provenance": "owner_supplied", "credit": "…", "license": "…",
  "projection": "equirectangular",
  "anchor": { "eraId": "metallurgy", "fromYear": -1200, "toYear": -500, "lat": 40, "lon": 35, "itemId": "…" } }
```
3. `npx jest lib/earth` must pass (it also checks every listed file exists).
Fields: `anchor` is optional; with none, the picture is a general Earth and is used anywhere. The most specific match wins (item 100, era 20, year range 10, place up to 5). `projection: equirectangular` is set only for a flat world map; then news places appear as dots on it. Videos are muted, with controls, no autoplay.
Suggested set: one general Earth image or loop; one flat equirectangular map; optional pictures per era or region. Number and sizes are the owner's call.
