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

## Phone login setup

The login page uses Firebase Phone Authentication and sends SMS codes to Indian mobile numbers (`+91`).

1. Create a Firebase project and register a web app.
2. In Firebase Console, enable **Authentication → Sign-in method → Phone**.
3. Add each deployed site hostname under **Authentication → Settings → Authorized domains** and allow India in the SMS region policy.
4. Copy the web app configuration into `frontend/.env.local` for local development and add the same variables to your Vercel or Netlify project’s environment variables:

   ```text
   NEXT_PUBLIC_FIREBASE_API_KEY=
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=
   NEXT_PUBLIC_FIREBASE_APP_ID=
   ```

5. Redeploy after setting the production variables.

Firebase creates or signs in the account after the SMS code is verified. Company/driver profiles and role-based permissions are not currently implemented.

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
