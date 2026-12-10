# Passion Dynamik

Site produit pour [Passion Dynamik](https://passiondynamik.vercel.app) — esthétique automobile, formations et expériences client (Québec).

Portfolio **source-available** : le craft UI / architecture est visible ; le moteur propriétaire (analytics, mail, persistance cloud, mutations admin) est stubbé.

## Stack

| Domaine | Choix |
|---------|--------|
| Framework | Next.js 16 (App Router) · React 19 · TypeScript |
| Style | Tailwind CSS 4 · Motion · GSAP |
| Auth UI | Firebase Auth (client) |
| Data (prod) | JSON local + Firestore / Blob (omis ici) |
| Analytics | Helios (SDK stub + ingest omis) |
| Deploy | Vercel |

## Layout

```
src/app/          pages & API routes
src/components/   UI
src/lib/          helpers & stores
src/data/         contenu marketing statique
data/             stores JSON (vides dans ce cut)
vendor/helios-sdk surface client analytics (stub)
docs/             architecture high-level
public/           assets de marque
```

## Licence

Source Available Portfolio — lecture / étude pour évaluation & entrevue uniquement. Pas de redistribution ni usage commercial concurrent. Voir `LICENSE`.
