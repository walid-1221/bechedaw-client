# Bechedaw.com — Client (Assignment 10)

Next.js (App Router, JavaScript) + Tailwind CSS v4 + **shadcn/ui**
(Radix-based components in `src/components/ui/`) + **HeroUI v3**
(`@heroui/react` + `@heroui/styles`) + Better Auth (email/password +
optional Google, MongoDB adapter, JWT plugin) + Motion animations.
Public UI uses one light palette (deep-green brand + amber accent on
warm paper neutrals, defined in `src/app/globals.css`) with Fraunces
serif headings and Inter body text (loaded in the root layout).

**Live URL:** `https://<your-live-client-url>` — *placeholder until the
production deployment exists; replace with the real Vercel URL after
deploying (see “Deploy on Vercel” below).*

**Purpose:** Bechedaw.com is a Bangladeshi marketplace where verified
sellers list quality used/new items and buyers discover, purchase and
review them — with admin moderation, secure BDT payments and a
helpful AI assistant throughout.

**Key features:**

- Email + Google authentication with buyer/seller/admin roles and JWT-secured API access
- Marketplace listings with search, category/condition/location/price filters, sorting and pagination (all server-side)
- Admin approval workflow for sellers and listings, plus featuring, categories with images, and moderation tools
- Stripe Checkout (BDT) orders with ship/deliver/cancel/refund lifecycle, reviews, wishlist and notifications
- Buyer/seller/admin dashboards with server-aggregated analytics and Recharts (including the buyer monthly-spending chart)
- Bechedaw Assistant chat widget backed by the server’s Gemini endpoint, recommending real approved listings
- Fully responsive UI built from shadcn/ui + HeroUI components

## UI component libraries

All interactive UI in this project is built from two component
libraries — no raw `<button>` / `<input>` / `<select>` / `<textarea>` /
`<label>` elements in app code:

- **shadcn/ui** (`src/components/ui/`, config in `components.json`,
  `cn()` helper in `src/lib/utils.js`): `Button`, `Input`, `Textarea`,
  `Label`, `Select` (Radix), `Checkbox` (Radix), `Badge`, `Card`,
  `Dialog` (Radix, used by the shared `ConfirmDialog`), and `Skeleton`
  — used across the navbar, footer, home/browse pages, listing
  explorer filters, listing forms/cards/details, the assistant widget,
  and every buyer/seller/admin dashboard page.
- **HeroUI v3** (`@heroui/react`, styles via `@heroui/styles` in
  `globals.css`): the `Button` used for primary form submissions and
  CTAs (login, register, listing create/edit, review submit, checkout,
  profile/settings, become-seller, admin category save). Where a page
  imports both, the shadcn button is aliased (`ShadcnButton`) to avoid
  the name clash.

Deliberate exceptions kept native: the visually-hidden file input in
`ListingForm` (triggered by a styled drop-zone label) and the
account-type radio cards on `/register` (custom peer-checked cards).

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
- **Google sign-in (optional)** — `socialProviders.google` in
  `src/lib/auth.js`, registered only when `GOOGLE_CLIENT_ID` +
  `GOOGLE_CLIENT_SECRET` are set in `.env.local`; the shared
  `GoogleAuthButton` (shadcn `Button` + Google “G”) on `/login` and
  `/register` appears only when
  `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=true`. Setup: at
  [console.cloud.google.com](https://console.cloud.google.com) →
  APIs & Services → Credentials → OAuth 2.0 Client ID (Web), add the
  authorized redirect URI `{BETTER_AUTH_URL}/api/auth/callback/google`
  (e.g. `http://localhost:3000/api/auth/callback/google`), paste the
  credentials into `.env.local`, set the flag to `true`, and restart
  the dev server. Google users are created by the same database hook
  as “buy” sign-ups (`role: user`, `sellerStatus: null`, Google picture
  stored as `profileImage`); they can apply to become sellers later.
  Without credentials, email/password auth is unaffected and the
  button stays hidden.
- Pages: `/register`, `/login`, `/logout`, and
  `/dashboard/user/become-seller` (Become a Seller: submit business
  name/description + NID document image via the ImgBB proxy, see your
  application status — pending / approved / rejected with reason —
  and recent decision notifications). API calls from the browser go
  through `src/lib/api.js`, which attaches a fresh JWT
  (`authClient.token()`) as `Authorization: Bearer …`; public data
  uses `publicFetch` from the same module.

## Public UI

- **Navbar** (`src/components/Navbar.js`) — logo, Home, Browse
  Listings, Categories, About Us, Contact, a search bar (navigates to
  `/browse?search=…`), and Login/Register when signed out. After
  login it shows an avatar dropdown (Dashboard — role-specific:
  `/dashboard/admin`, `/dashboard/seller`, or `/dashboard/user`;
  **My Listings for sellers only**; My Orders; Profile Settings;
  Logout). On mobile/tablet the links collapse into a hamburger menu.
- **Footer** (`src/components/Footer.js`) — logo + description,
  quick links, About/Contact/Terms, contact info, social links
  (including an X logo), newsletter signup UI, and copyright.
- **Home** (`src/app/page.js`) — deep-green hero with real product
  imagery, a working search form (→ `/browse?search=…`), “Start Selling”
  and “Explore Listings”, featured listings from
  `GET /listings?featured=true` with skeleton cards and an empty state,
  a four-step “How It Works”, popular categories (from
  `GET /categories`, sorted by approved-listing count), buyer-review
  **testimonials** (latest reviews from `GET /reviews`), “Why Choose
  Us”, and a seller call-to-action. Sections animate in with Motion
  (`src/components/MotionReveal.js`).
- **Browse** (`/browse`, alias `/listings`; details at
  `/browse/:id`, alias `/listings/:id`) — search, category, condition,
  location and min/max-price filters, sorting (newest, oldest, price
  both ways, most viewed) and pagination are all done by the API via
  `src/components/ListingExplorer.js`. Details show the image gallery,
  price/condition/location/views, seller card, safety tips, related
  listings, and a **Buy Now** button (own/sold/unapproved listings are
  blocked) leading to the checkout page at
  `/dashboard/user/checkout/:listingId` (shipping-address form →
  server creates the order and redirects to Stripe Checkout in BDT —
  use test-mode keys locally, live keys only in production; Stripe
  redirects back through the server callback to the
  order page with `?payment=success|cancelled|failed`). Listing
  details also show the seller's average rating, a **Save to
  Wishlist** button (and heart buttons on every listing card), and a
  reviews section — only the buyer of a delivered order can review,
  once per order (`src/components/ListingReviews.js`).
- **Categories** — `/categories` grid with approved-listing counts,
  and `/categories/:slug` pages browser preset to that category.
- Static pages: `/about`, `/contact` (validated form UI), `/terms`,
  plus `/unauthorized` and a global 404 page (`src/app/not-found.js`).
- **Dashboards** share a responsive layout (`src/components/DashboardShell.js`,
  applied by `src/app/dashboard/layout.js`): a role-specific sidebar
  (mobile drawer) and a sticky header with the page title, a
  notifications bell (unread badge, mark-read), and the user profile
  chip. Pages are role-protected **without bouncing logged-in users
  to /login on refresh** — the shell waits for the session to resolve
  before redirecting (signed-out → `/login?next=…`, wrong role →
  `/unauthorized`), and pending sellers hitting seller pages see a
  status page instead of seller tools.
  - Seller: `/dashboard/seller` (status-count stats),
    `/dashboard/seller/listings/create` (legacy alias
    `/dashboard/seller/create-listing`) and
    `/dashboard/seller/listings/:id/edit` (shared `ListingForm`:
    title, description, category, condition, price, location,
    multiple images uploaded via the ImgBB proxy, max 10),
    `/dashboard/seller/listings` (status + views, edit link, delete
    with a confirmation dialog), `/dashboard/seller/sales` and
    `/dashboard/seller/purchases`.
  - Orders: `/dashboard/user/orders` (buyer orders with status
    filter + pagination; Stripe return banners) and
    `/dashboard/user/orders/:id` (timeline Pending → Confirmed →
    Shipped → Delivered, receipt with transaction/payment details,
    shipping address, seller mark-shipped / buyer mark-delivered /
    buyer cancel-pending actions, all ownership-checked server-side).
    Sellers are notified of new orders and buyers of successful
    payments (header bell).
  - Admin: `/dashboard/admin` (totals + quick links),
    `/dashboard/admin/categories` (create/edit/delete with
    confirmation; delete is blocked by the API while listings exist),
    `/dashboard/admin/listings` (search + status/category/sort
    filters, pagination, approve/reject-with-confirm/feature/remove —
    sellers are notified on approve/reject),
    `/dashboard/admin/seller-applications` (approve/reject with
    optional reason), `/dashboard/admin/sellers` (search/filter
    users, approve/reject pending sellers, promote buyers,
    suspend/reinstate sellers, per-seller profile/listings/sales
    pages), `/dashboard/admin/users` + `/dashboard/admin/users/:id`
    (search, ban/unban with reason, promote, activity stats and
    recent orders), `/dashboard/admin/reviews` (remove reviews),
    `/dashboard/admin/orders` (search + status/buyer/seller filters,
    refunds with confirmation) and `/dashboard/admin/transactions`
    (Stripe payment search/status filters). Shared admin user
    actions live in `src/components/UserActions.js`.
  - User: `/dashboard/user` (incl. wishlist count),
    `/dashboard/user/orders`, `/dashboard/user/wishlist` (saved
    listings with count, remove via the heart),
    `/dashboard/user/reviews` (legacy alias `/dashboard/user/my-reviews`),
    `/dashboard/user/profile` (legacy alias
    `/dashboard/user/profile-settings`; updates the Better Auth user,
    incl. optional ImgBB profile image).
- Feedback uses a small toast system (`src/components/Toasts.js`,
  mounted in the root layout) plus loading skeletons and empty
  states on every dashboard page; destructive/admin actions go
  through `src/components/ConfirmDialog.js`.
- **Dashboard analytics** come from the server aggregation endpoints
  (`/analytics/admin|seller|buyer`) — no statistics are calculated in
  the frontend. The admin dashboard shows user/seller/listing/order
  totals, revenue, and Recharts charts (monthly revenue, listing &
  order trends, popular categories, application approval trends);
  the seller dashboard shows listing counts by status, orders
  received, sales revenue, pending shipments, a monthly-revenue
  chart, and recent orders; the buyer dashboard shows total orders,
  amount spent, a monthly-spending chart, wishlist count, recent
  orders, and recent reviews.
  Charts use responsive Recharts containers
  (`src/components/analytics/Charts.js`) with empty states when a
  series has no data.
- Listing cards are equal-size in every grid (`src/components/ListingCard.js`:
  fixed image ratio, clamped title area, price pinned to the bottom)
  with hover lift/shadow/image-zoom effects. The temporary
  home-page test UI (API URL card / server-me test card) was removed.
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

## npm packages

Explicit dependency list (mirrors `package.json` — install with
`npm install`):

| Package | Purpose |
| --- | --- |
| `next` | React framework (App Router, Turbopack dev/build) |
| `react`, `react-dom` | UI runtime |
| `better-auth` | Auth server (mounted at `/api/auth/*`) + JWT plugin |
| `@better-auth/mongo-adapter` | Better Auth MongoDB adapter (`users` collection) |
| `mongodb` | MongoDB driver used by the auth adapter |
| `@heroui/react`, `@heroui/styles` | HeroUI v3 components (primary form-submit `Button`s) + global styles |
| `@radix-ui/react-dialog`, `@radix-ui/react-label`, `@radix-ui/react-select`, `@radix-ui/react-checkbox`, `@radix-ui/react-slot` | Radix primitives under the shadcn/ui components in `src/components/ui/` |
| `class-variance-authority`, `clsx`, `tailwind-merge` | shadcn/ui variant definitions and the `cn()` class helper (`src/lib/utils.js`) |
| `lucide-react` | Icons |
| `motion` | Animations (fixed assistant widget, reveals) |
| `recharts` | Dashboard charts (admin/seller revenue; buyer monthly spending) |
| `tailwindcss`, `@tailwindcss/turbopack` (dev) | Tailwind CSS v4 styling |
| `eslint`, `eslint-config-next` (dev) | Linting (`npm run lint`) |

## Test logins (placeholders only)

These rows are **placeholders showing the expected accounts to create
locally** — no credentials are stored in this repository. Register each
account on `/register` with a password that follows the policy
(≥ 6 characters, one uppercase + one lowercase), then replace the
placeholder password with your real local value in your own notes —
never commit real passwords or `.env` values.

| Role | Email (placeholder) | Password (placeholder) | Dashboard |
| --- | --- | --- | --- |
| Admin | `admin@example.com` | `<ADMIN_PASSWORD>` | `/dashboard/admin` (promote your local user: set `users.role` to `admin` in MongoDB) |
| Seller | `seller@example.com` | `<SELLER_PASSWORD>` | `/dashboard/seller` (register choosing **Sell** → pending; an admin approves) |
| User (buyer) | `user@example.com` | `<USER_PASSWORD>` | `/dashboard/user` (register choosing **Buy**) |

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
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` (server-only, optional) | Your Google OAuth Web client credentials (empty = Google login disabled) | Same, plus the production redirect URI in Google Cloud Console |
| `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED` | `false` locally until Google credentials are set, then `true` | `true` when Google login is configured |
| `BETTER_AUTH_MONGO_TRANSACTIONS` (optional) | Unset locally | Set `true` only on Atlas replica sets if needed |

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
4. Add `NEXT_PUBLIC_API_URL` and every other variable from the
   **Environment** table above under **Settings → Environment
   Variables**, then deploy (or redeploy after adding them).
5. Give the deployed client domain (e.g. `https://<your-client-domain>.vercel.app`)
   to the server as its `CLIENT_URL`, then redeploy the server.
