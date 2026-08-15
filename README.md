# ExpenseMerge

A MERN application that combines **shared group expense splitting** with **personal
finance tracking**, built around role-based access control, Razorpay payments and
subscriptions, and a decoupled client/API architecture.

## Features

### Group expenses
- Create groups, invite members by email, and record shared expenses
- Custom split amounts per member, running balance summary, and group settlement
- Server-side pagination and sorting on the group listing

### Personal finance
- Private per-user expense tracking, independent of any group
- Ten spending categories, backdating, notes, and full edit/delete
- Monthly dashboard: total spent, transaction count, top category, and a
  proportional breakdown by category
- Every query is scoped to the signed-in user, so records are never shared

### Access control
- Three roles: `admin`, `manager`, `viewer`
- Permission map enforced server-side by an `authorize` middleware on each route
- Client mirrors it with `<Can>` and `<ProtectedRoute>` for UI-level gating
- Admins invite team members, who receive a generated temporary password by email

### Payments
- Credit packs purchased through Razorpay Checkout, with HMAC signature
  verification before credits are granted
- Monthly and yearly subscription plans
- Webhook endpoint for subscription lifecycle events, reading the raw request
  body so the signature can be verified

### Auth
- JWT in an httpOnly cookie, with environment-aware `SameSite`/`Secure` handling
- Google Sign-In via OAuth2 / OIDC ID-token verification

## Architecture

The client and API are independent applications with separate dependencies,
Dockerfiles, and CI jobs. They share nothing but the HTTP contract, so either can
be deployed, scaled, or replaced on its own.

```
expense-react-client/     React 19 + Vite + Redux + Bootstrap  ->  static bundle
expense-server/           Express 5 + Mongoose                 ->  REST API
```

The API layers routes -> controllers -> DAO -> Mongoose models, keeping database
access out of the request handlers.

## Running locally

Requires Node 22+ and MongoDB.

```bash
# API
cd expense-server
cp .env.example .env      # fill in the values
npm install
npm start                 # http://localhost:5001

# Client, in a second terminal
cd expense-react-client
cp .env.example .env.development
npm install
npm run dev               # http://localhost:5173
```

### With Docker

```bash
docker compose up --build
```

This starts MongoDB, the API on port 5001, and the client on port 5173. The API
still reads `expense-server/.env`, so create it first.

## Deployment

The two halves deploy separately:

- **Client** — any static host (Vercel, Netlify, S3) or the included nginx image.
  `VITE_*` variables are inlined at build time, so they must be set when building.
- **API** — any container host (Render, Railway, Fly, ECS). Set `NODE_ENV=production`
  so the auth cookie switches to `SameSite=None`, which is required once the client
  is on a different domain. `PORT` is read from the environment.
- Point `CLIENT_URL` at the deployed client origin so CORS allows it.

## API overview

| Area | Base path |
|---|---|
| Auth (login, register, Google SSO, logout) | `/auth` |
| Groups | `/groups` |
| Group expenses | `/expenses` |
| Personal expenses | `/personal-expenses` |
| User management (RBAC) | `/users` |
| Payments and subscriptions | `/payments` |
| Profile | `/profile` |

## Notes

- `RAZORPAY_WEBHOOK_SECRET` is issued by Razorpay when the webhook URL is
  registered in their dashboard. Subscription webhooks reject events until it is set.
- No `.env` file is committed; use the `.env.example` in each folder as the template.
