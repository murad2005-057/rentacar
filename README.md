# Roam — Rent a car

A responsive React and Vite car-rental frontend with a 50-car Azerbaijan catalog, Azerbaijani, Turkish, and English UI, light and dark themes, car details, and multi-admin management.

## Development

```sh
npm install
npm run dev
```

Run `npm run build` to create the production bundle and `npm run lint` to check the source.

## Car data and admin

The initial 50-car fleet is served from `public/db.json`. The app loads it directly with `fetch('/db.json')`; no database server is needed. Admin accounts, sessions, and car changes are stored in the browser's `localStorage`, so they persist on that browser but are not shared across visitors or devices. This client-side demo does not provide production-grade server authentication.

Open admin login or registration by selecting the Roam logo. The default account is `admin@rentacar.az` / `admin123` and manages the seeded fleet. Registered admins can only manage cars assigned to their own account in this browser.

The root `vercel.json` rewrite supports client-side routes such as `/car/default-01` on refresh.
