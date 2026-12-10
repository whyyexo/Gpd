# Architecture (high-level)

Passion Dynamik is a Next.js App Router product for a Quebec auto-aesthetics
brand: marketing site, account shell, formations / events, quote flow, and an
internal admin desk.

## Layers (portfolio view)

| Layer | Role |
|-------|------|
| `src/app` | Routes, layouts, marketing pages |
| `src/components` | UI composition (home, services, admin shell) |
| `src/lib` | Domain helpers, guards, stores (reads) |
| `src/data` | Static content (services, legal, builder) |
| `data/` | Runtime JSON stores (empty in this cut) |
| `vendor/helios-sdk` | Thin analytics client surface (stubbed) |

## Intentionally omitted

Production persistence (Firestore / Blob), outbound mail, analytics warehouse /
ingest, and admin mutation backends are stubbed (`501 proprietary_omitted`) in
this portfolio distribution. The private product repo remains the source of
truth for those systems.
