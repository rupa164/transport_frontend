# TruckLink

TruckLink is a Next.js App Router website for connecting freight drivers and companies.

## Requirements

- Node.js 18.17 or newer
- npm

## Getting started

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Login setup

The login page submits a four-digit access code to the backend at `/api/login`. The frontend API route proxies the request to the backend and creates the admin session cookie after a successful response.

For local development, run `npm run dev` from the repository root or `frontend/`; both start the frontend (`localhost:3000`) and backend (`localhost:4000`). The backend accepts `1234` by default; set `LOGIN_CODE` in the backend environment to change it.

For production, the frontend defaults to the `transport-backend-sigma.vercel.app` backend; set `BACKEND_API_URL` only if you use a different backend domain. Set `LOGIN_CODE` in the backend deployment and `ADMIN_SESSION_SECRET` in the frontend deployment to a private value of at least 32 characters. Redeploy after changing environment variables.

This shared access-code login does not implement separate company/driver accounts or role-based permissions.

## Available scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Create and validate a production build |
| `npm run start` | Serve the production build |

## Project structure

```text
app/                  App Router pages and shared global styles
  companies/          Company landing page
  contact/            Contact page
  drivers/            Driver landing page
  features/           Product features page
  login/              Login page
  pricing/            Pricing page
components/           Shared navigation, hero, cards, and form components
public/               Static images and other public assets
```

Static files in `public/` are served from the site root. For example, `public/hero.jpg` is available as `/hero.jpg`.

## Technology

- Next.js 14
- React 18
- JavaScript
# transport_frontend
