# Assignment 10 — Client

Next.js (App Router, JavaScript) + Tailwind CSS v4 + HeroUI v3 +
Better Auth (email/password, MongoDB adapter, JWT plugin).

## Auth

- Server: `src/lib/auth.js` — Better Auth with the MongoDB adapter
  (`@better-auth/mongo-adapter`) against the same database the Express
  server uses. Mounted at `/api/auth/*` via
  `src/app/api/auth/[...all]/route.js`. The user collection is named
  **`users`** (`user.modelName`), and Better Auth's built-in `image`
  field is stored as **`profileImage`** (`user.fields` mapping; app
  code still uses `image` in signUp/session objects).
- Client: `src/lib/auth-client.js` (`authClient`, `signIn`, `signUp`,
  `signOut`, `useSession`, plus the JWT plugin's `authClient.token()`).
- Pages: `/register`, `/login`, `/logout`, and
  `/dashboard/user/become-seller` (Become a Seller: submit business
  name/description + NID document image via the ImgBB proxy, see your
  application status — pending / approved / rejected with reason —
  and recent decision notifications). The header shows the signed-in
  user, a Become a Seller link, and Logout; the home page shows what
  the Express server returns for `GET /api/me`. API calls from the
  browser go through `src/lib/api.js`, which attaches a fresh JWT
  (`authClient.token()`) as `Authorization: Bearer …`.
- Register collects name, email, password, optional phone and address,
  an optional profile image (uploaded through the server-side
  `POST /api/profile-image` proxy to ImgBB, so `IMGBB_API_KEY` never
  reaches the browser), and a **Buy** / **Sell** choice (sellers also
  get optional business name/description fields). Buy →
  `role: "user"`. Sell → `role: "seller"`, `sellerStatus: "pending"`.
  These fields are `input: false` and are derived in a Better Auth
  database hook from the transient `accountType` value, so clients
  cannot forge them.
- User document fields (collection `users`): `name`, `email`,
  `emailVerified`, `profileImage`, `phone`, `address`, `businessName`,
  `businessDescription`, `wishlist` (string array, starts `[]`),
  `role`, `sellerStatus`, `isBanned`, `banReason`, `banExpires`,
  `createdAt`, `updatedAt`.
- Password policy (enforced on the server in a Better Auth hook, and
  mirrored in the form): at least 6 characters, one uppercase letter,
  one lowercase letter.
- The JWT plugin signs tokens (`authClient.token()` →
  `GET /api/auth/token`) whose public keys are at `GET /api/auth/jwks`.
  The token payload is deliberately minimal (`sub`, `id`, `email`);
  the Express server verifies it via JWKS and loads role/sellerStatus/
  isBanned fresh from MongoDB on every request.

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
| `MONGODB_URI` (server-only) | `mongodb://localhost:27017/assignment10` or Atlas URI | Same Atlas URI as the server |
| `BETTER_AUTH_SECRET` (server-only) | Generate: `openssl rand -base64 32` (a local one is already in `.env.local`) | Same long random value |
| `BETTER_AUTH_URL` (server-only) | `http://localhost:3000` | `https://<your-client-domain>.vercel.app` |
| `IMGBB_API_KEY` (server-only) | Your ImgBB API key | Same key |

`NEXT_PUBLIC_*` variables are embedded at build time, so changing this value
on Vercel requires a redeploy to take effect. `BETTER_AUTH_URL` is also
the JWT issuer/audience: after deploying, set it to the real client
domain in **both** projects and redeploy both (see server README).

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
