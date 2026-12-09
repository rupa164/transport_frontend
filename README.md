# TruckLink

TruckLink is a Next.js App Router website for connecting freight drivers and companies.

## Requirements

- Node.js 18.18 or newer (Node.js 20 or newer is recommended)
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

For local development, run `npm run dev` from the repository root or `frontend/`; both start the frontend (`localhost:3000`) and backend (`localhost:4000`). The backend accepts `1234` as a development-only default; set `LOGIN_CODE` in the backend environment to change it.

For production, configure `LOGIN_CODE` in the backend deployment and `ADMIN_SESSION_SECRET` in the frontend deployment to private values; the session secret must be at least 32 characters. Set `FRONTEND_ORIGIN` in the backend to the exact public frontend origin. The frontend defaults to the `transport-backend-sigma.vercel.app` backend; set `BACKEND_API_URL` if you use a different backend domain. Redeploy after changing environment variables.

Production login fails closed if `LOGIN_CODE` is missing. This shared access-code login does not implement separate company/driver accounts, role-based permissions, or persistent rate limiting, so use it only where those limitations are acceptable.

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

- Next.js 15.5
- React 18
- JavaScript
# transport_frontend
