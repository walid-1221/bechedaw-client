# Assignment 10 — Client

Next.js (App Router, JavaScript) + Tailwind CSS v4 + HeroUI v3.

## Run locally

```bash
npm install
copy .env.example .env.local   # Windows; on macOS/Linux: cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. The server must be running too (see `../server`).

## Environment

| Variable | Local value | Production (Vercel) |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:5000/api` | `https://<your-server-domain>/api` |

`NEXT_PUBLIC_*` variables are embedded at build time, so changing this value
on Vercel requires a redeploy to take effect.

## Scripts

- `npm run dev` — development server (Turbopack, default in Next.js 16)
- `npm run build` — production build
- `npm run start` — start the production build
- `npm run lint` — ESLint

## Deploy on Vercel

1. Push this folder as its own GitHub repository.
2. In Vercel: **Add New → Project**, import that repository.
3. Framework preset: **Next.js** (auto-detected), Root Directory: `./`.
4. Add `NEXT_PUBLIC_API_URL` under **Settings → Environment Variables**,
   then deploy (or redeploy after adding it).
5. Give the deployed client domain (e.g. `https://<your-client-domain>.vercel.app`)
   to the server as its `CLIENT_URL`, then redeploy the server.
