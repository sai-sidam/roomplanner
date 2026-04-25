## Interior AI Designer

This app generates room-by-room interior design plans using Gemini.

## Getting Started

1. Install dependencies (already done if you just cloned this repo):

```bash
npm install
```

2. Add your Gemini key in a local env file:

```bash
cp .env.example .env.local
```

Then set:

```bash
GEMINI_API_KEY=your_real_key_here
```

3. Start the development server:

```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000).

## How It Works

- The homepage contains a form for room type, style, goals, budget, and constraints.
- The app sends this data to `POST /api/design`.
- The API route calls Gemini server-side using `GEMINI_API_KEY`.
- The generated design plan is shown in the UI.

## Local Image Redesign CLI (No UI)

Use this when you want a script-driven workflow from terminal.

1. Set env vars:

```bash
cp .env.example .env.local
```

2. Run redesign:

```bash
npm run redesign -- \
  --image "./inputs/living-room.jpg" \
  --roomType "Living Room" \
  --style "Modern Japandi" \
  --budget mid \
  --palette "Warm beige, walnut, olive accents" \
  --profile "./inputs/client-profile.example.json" \
  --refine "Keep everything, change only sofa and rug to improve comfort" \
  --strictness strict_staging \
  --variants 3
```

3. Outputs are written under `runs/run_<timestamp>/`:
- `variant_1.*`, `variant_2.*`, `variant_3.*`
- `report.json` with prompts, metadata, and acceptance scores

### Sprint A additions

- `--profile` lets you inject behavior/lifestyle context from a JSON file.
- `--refine` lets you run delta edits like "change sofa only" while preserving layout.
- `report.json` includes per-variant acceptance scoring:
  - geometry preservation
  - style adherence
  - budget alignment
  - functional fit

### Sprint B/C/D/E additions

- **Sprint B (measurement + layout planning)**
  - `--measurements` adds room dimensions for feasibility-aware planning.
  - `layout-options.json` is generated for multiple layout strategies.
  - `--layout` and `--layoutId` let you steer selection.

- **Sprint C (budget + QA retry)**
  - `boq.json` with category allocations and phased procurement-oriented items.
  - Acceptance scoring now includes `layoutFeasibility`.
  - Variant generation has a retry loop and retains best-scored attempt.

- **Sprint D (execution support + continuity)**
  - `technical-package.json` with lighting/electrical/carpentry intent notes.
  - `--project` maintains a multi-room style bible at `runs/style-bibles/<project>.json`.

- **Sprint E (optional local RAG)**
  - `--catalog` loads local catalog docs for retrieval-augmented prompt context.
  - Top matching docs are injected into prompt context for grounded outputs.

### Full command example

```bash
npm run redesign -- \
  --image "./inputs/living-room.jpg" \
  --roomType "Living Room" \
  --style "Modern Japandi" \
  --budget mid \
  --palette "Warm beige, walnut, olive accents" \
  --profile "./inputs/client-profile.example.json" \
  --measurements "./inputs/room-measurements.example.json" \
  --catalog "./inputs/catalog.example.json" \
  --project "Roopa Villas House" \
  --layout "conversation zone near window and compact work corner" \
  --layoutId "layout_hybrid_work_lounge" \
  --refine "Keep architecture fixed, change only sofa, rug, and lighting accents" \
  --strictness strict_staging \
  --variants 3
```

## Security Notes

- Do not commit `.env.local`.
- If an API key was shared publicly, rotate it in Google AI Studio before using it in production.
