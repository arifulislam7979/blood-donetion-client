# BloodBridge — Blood Donation Platform (Client)

**BloodBridge** is a full-stack blood donation platform that connects blood donors with people who need blood. Donors can register, search for donation requests, respond to requests, and manage their own requests; volunteers coordinate requests; admins manage users, requests, and funding from one dashboard. The app is built with a role-based private dashboard and a public marketing site.

| | |
|---|---|
| **Project name** | BloodBridge |
| **Frontend live URL** | https://blood-donetion-client-omega.vercel.app |
| **Backend live API** | https://blood-donetion-server.vercel.app/api/v1 |
| **Client repository** | https://github.com/arifulislam7979/blood-donetion-client |
| **Server repository** | https://github.com/arifulislam7979/blood-donetion-server |

---

## Purpose

Finding the right blood donor in an emergency is slow and scattered. BloodBridge brings the whole process into one place:

- Donors register with their blood group and location (district + upazila).
- Anyone can browse public donation requests and search active donors by blood group and location.
- Registered users can create donation requests and accept (donate to) a pending request.
- Volunteers help coordinate requests by updating their status.
- Admins manage users (block/unblock, promote to volunteer/admin), manage every donation request, and track total funding.
- Users can contribute funds through Stripe, and the total funding is shown on the admin/volunteer dashboard.

---

## Key Features

### Public

- **Landing page** with responsive navbar, hero section (`Join as Donor` / `Search Donors`), featured capabilities, contact section with form + phone, and themed footer.
- **Registration** with name, email, avatar upload (ImgBB), blood group, district, upazila, password, and confirm password. New users get the default role `donor` and status `active`.
- **Login** with email/password and safe `callbackUrl` redirects (login ↔ register navigation).
- **Public donation requests** showing only `pending` requests in card format with a view button and pagination.
- **Donor search** by blood group, district, and upazila. Results appear only after the user submits the search, with pagination. Cards show `Login to Contact` for guests (linking to `/login`); signed-in members get `Contact Donor`, which opens a secure modal that fetches the donor's email from the authenticated API and offers Copy Email, Send Email (`mailto:`), and Create Donation Request. Public donor search responses never include donor emails.
- **AI Blood Donation Chatbot** (floating widget on public pages) that answers blood donation questions (eligibility, preparation, process, aftercare, compatibility, how to use BloodBridge) and clearly states that users must consult a healthcare professional for personal medical advice.

### Private dashboard (`/dashboard`)

- Sidebar-only dashboard layout (no top navbar), fully responsive with a mobile drawer.
- **Profile** (`/dashboard/profile`): read-only form by default, `Edit` to enable fields, `Save` to persist (name, avatar, blood group, district, upazila); **email is never editable**.
- **Donor dashboard** (`/dashboard`): welcome message, up to 3 most recent own donation requests (section hidden when empty), status actions (done/cancel only while `inprogress`), edit, delete with confirmation, and view details.
- **My Donation Requests** (`/dashboard/my-donation-requests`): all own requests with status filter and pagination.
- **Create Donation Request** (`/dashboard/create-donation-request`): requester name/email (read-only), recipient name, district, upazila, hospital name, full address, blood group, donation date, donation time, and request message. Status defaults to `pending`. Blocked users cannot create requests.
- **Donation request details** (`/donation-requests/[id]`, private): full request information plus a donate modal with read-only donor name/email. Confirming changes status from `pending` to `inprogress`.
- **Admin dashboard** (`/dashboard` for admins/volunteers): 3 stat cards — total users (donors), total funding, total blood donation requests.
- **All Users** (`/dashboard/all-users`, admin only): avatar, email, name, role, status, block/unblock, make volunteer, make admin, status filter, and pagination.
- **All Blood Donation Request** (`/dashboard/all-blood-donation-request`): filtering + pagination. Admin can edit/delete any request and change status; volunteers can view all requests and update status only.
- **Funding** (`/funding`, private): list of all verified funds (name, amount, date) with pagination, plus a `Give Fund` button powered by **Stripe Checkout**.

### Security

- Authentication and session handling with **Better Auth** + the **MongoDB adapter**.
- Better Auth's **JWT plugin** issues short-lived API tokens; Express private APIs verify them with JWKS (`/api/auth/jwks`) via `jose`.
- Client API calls to the Express server send `Authorization: Bearer <jwt>` and the Express API enforces role (`donor`, `volunteer`, `admin`) and status (`active`, `blocked`) rules.
- Blocked accounts are signed out of dashboard actions and rejected by protected APIs.
- All secrets/keys are read from environment variables (see below), and `.env` files are git-ignored.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, React 19, TypeScript)
- **Styling / UI:** Tailwind CSS v4, shadcn/ui components, Lucide icons
- **Auth:** Better Auth + MongoDB adapter + JWT plugin
- **Database driver:** MongoDB Node.js driver (shared Atlas database with the Express API)
- **Payments:** Stripe Checkout
- **AI:** Google Gemini API (through the Express backend `/api/v1/ai/chat`)
- **Image uploads:** ImgBB API

### npm packages used (client)

**Runtime dependencies**

| Package | Purpose |
|---|---|
| `next`, `react`, `react-dom` | Next.js App Router framework |
| `better-auth`, `@better-auth/mongo-adapter` | Authentication, sessions, MongoDB storage, JWT issuing |
| `mongodb` | MongoDB driver for Better Auth and server-side reads/overview routes |
| `shadcn`, `@shadcn/react`, `@base-ui/react` | UI component system and primitives |
| `class-variance-authority`, `cn` | Styling variants and class merging |
| `tailwindcss`, `tw-animate-css` | Utility styling and animations |
| `lucide-react` | Icons |
| `date-fns`, `react-day-picker` | Date formatting and date picker |
| `recharts` | Chart components (available in `components/ui/chart.tsx`) |
| `embla-carousel-react`, `cmdk`, `input-otp`, `react-resizable-panels`, `shiki` | Additional shadcn/ui primitives |

**Dev dependencies:** `typescript`, `@types/node`, `@types/react`, `@types/react-dom`, `eslint`, `eslint-config-next`, `tailwindcss`, `@tailwindcss/turbopack`.

---

## Environment Variables

Create a `.env` file in the project root (never commit it). Values below are examples.

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Yes | Express API base URL, e.g. `http://localhost:5000/api/v1` (production: `https://blood-donetion-server.vercel.app/api/v1`) |
| `BETTER_AUTH_URL` | Yes | Public URL of this Next.js app, e.g. `http://localhost:3000` (production: `https://blood-donetion-client-omega.vercel.app`) |
| `BETTER_AUTH_SECRET` | Yes | Long random secret used by Better Auth |
| `MONGODB_URI` | Yes | MongoDB connection string used by Better Auth and Next server routes |
| `NEXT_PUBLIC_IMGBB_API_KEY` | Yes | ImgBB API key for avatar uploads during registration/profile edit |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Yes | Stripe publishable key for the funding flow |

> The Express API verifies JWTs using this app's public keys. Make sure the API's `CLIENT_URL` points to this app's origin so JWKS can be fetched.

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Add environment variables
#    Create .env with the variables listed above

# 3. Run the development server
npm run dev
```

Open http://localhost:3000.

```bash
# Production build and start
npm run build
npm run start

# Lint
npm run lint
```

> Start the backend API (`blood-donetion-server`) as well so auth, donation requests, funding, and the chatbot work locally.

---

## Project Structure (high level)

```
app/
  (auth)/login, register, account-blocked
  (public)/page.tsx, donation-requests, donation-requests/[id], search-donors, funding
  dashboard/ (overview, profile, my-donation-requests, create-donation-request,
              all-users, all-blood-donation-request, funding)
  api/auth/[...all]          Better Auth handler
  api/dashboard/overview     Private dashboard data route
  api/donation-requests/[id] Private donation request detail route
  api/public/...             Public request/donor proxy helpers
components/
  home/        Hero, Featured, Contact sections
  dashboard/   Sidebar, overview, request tables, dialogs, forms
  shared/      Navbar, Footer, BloodDonationChatbot
  ui/          shadcn/ui components
constants/     locations (district/upazila), dashboard navigation
hooks/         session and list hooks
lib/           auth, auth-client, api-client, donation-requests, users, funding
```

---

## Related Repository

Backend (Express + MongoDB + JWT verification + Stripe + Gemini):  
https://github.com/arifulislam7979/blood-donetion-server
