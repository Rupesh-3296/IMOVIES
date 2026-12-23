# IMovies — Full-Stack Cinema Ticket Booking
A MERN college project featuring a cinematic, responsive React interface, an Express REST API and persistent MongoDB storage. It provides simulated movie reservations, not real ticket sales. No money is collected.

## Technology
- Frontend: React 19, Vite, Tailwind CSS, React Router, Framer Motion, Lucide React, Axios, Recharts.
- Backend: Node.js, Express 5, Mongoose/MongoDB, bcrypt password hashes, signed JWT authorization, rate-limited authentication.
- Ticketing: server-side fare calculations, five-minute seat holds, conflict-safe booking, simulated payments, jsPDF and QRCode.
- Admin: catalogue, theatres, shows, bookings, dashboard, cancellation and single-use ticket verification.

The dated December 23, 2026 Indian movie catalogue contains 15 films, bundled posters and banners, 14 official trailers and an official teaser for Pyaar. Trailer playback uses YouTube; some devices may require opening the original video. Images and ratings are credited in `server/film-artwork-sources.json` and catalogue metadata. Schedules, pricing, availability and payments are simulated. The catalogue is a fixed snapshot, not a live cinema API. Do not represent this demo as an actual ticket vendor. Film artwork belongs to its respective rightsholders; no redistribution license is claimed. Keep the repository private unless sharing is authorized, and obtain permission or replace the artwork before unrestricted public commercial use.

## Project structure
```text
src/                  React UI and styles
server/               Express API, models/adapters, seed and catalogue
public/               Film posters and backdrops
tests/                API, booking, catalogue and production artifact tests
scripts/build.mjs     Production build
render.yaml           Optional Render Blueprint
.env.example          Example configuration (no actual secrets)
.github/workflows/    CI testing on GitHub
```

## Run locally
Install Node.js 22 (22.12+) and Git. In the project root:
```bash
npm ci
npm run dev
```
Open http://localhost:5173. The development server has an in-memory API and resets when restarted. For local admin login, configure a unique DEMO_ADMIN_PASSWORD in .env, then restart the dev server. Do not expose the local memory backend publicly.

To run the standalone MERN configuration with persistent storage:
1. Run MongoDB locally or create a MongoDB Atlas database.
2. Copy `.env.example` to `.env` and fill in the database URI, a random JWT secret, and a unique admin email/password. Never commit `.env`.
3. Run `npm ci`, `npm run seed`, `npm run build`, then `npm start`.
4. Open http://localhost:8787. Sign in with the configured admin email/password; the admin account is created on first successful login. The MongoDB adapter automatically seeds a new database too, so the seed command is optional.
5. To run the built Express server without MongoDB for local testing, set `DEMO_MEMORY=1` (not allowed with `NODE_ENV=production`).

## 1. Upload source to GitHub
Target: https://github.com/Rupesh-3296/IMOVIES

The ZIP contains the files at the root of the project. Extract it; do not upload the ZIP itself. In Windows PowerShell or Git Bash, clone your existing repo first:
```bash
git clone https://github.com/Rupesh-3296/IMOVIES.git IMOVIES-repo
```
Copy the extracted project's **contents** (including hidden .github, .env.example and .gitignore) into IMOVIES-repo. Review any existing files before replacing them. Then run:
```bash
cd IMOVIES-repo
git status
git add .
git diff --cached --stat
git commit -m "Add IMovies full-stack college project"
git push -u origin HEAD
```
Authenticate with GitHub through Git Credential Manager or GitHub CLI when prompted. Never paste a token into code. If your repo has existing work, do not use a force push; use a separate branch/pull request as appropriate. Do not commit `.env`, `node_modules`, `dist` or any real user records.

GitHub Actions runs the automated tests and production build on pushes and pull requests.

## 2. Database options

**Temporary college demo:** Render currently uses TEMPORARY_SQLITE=1 with a SQLite file on its ephemeral filesystem. Accounts and bookings persist through requests, but may disappear on restart, spin-down or redeployment. MongoDB Atlas remains supported. Adding MONGODB_URI makes the backend use MongoDB rather than SQLite. Do not use real customer data.

### Optional: Create a MongoDB Atlas database
1. Open https://www.mongodb.com/cloud/atlas/register and sign in.
2. Create a new project and a free-tier cluster if available. Select a region suitable for your Render service.
3. Create a database user with read/write access only to the `imovies` database. Use a strong unique password.
4. In Deployments / Database, choose Connect > Drivers > Node.js. Copy the generated URI, URL-encode special password characters and set the database path to `/imovies` (retain query options).
5. Add your own computer's IP if developing locally. For Render, allowlist the service's outbound CIDR ranges from Render's Connect > Outbound tab in Atlas Network Access. Do not allow all internet IPs by default.

## 3. Deploy to Render
Open https://dashboard.render.com and connect the GitHub account containing your repository. Select **New > Web Service** and the IMOVIES repo. This is a full-stack application: do not choose Static Site or GitHub Pages (they cannot run this Express API).

| Setting | Value |
| --- | --- |
| Runtime | Node |
| Branch | Repository default branch |
| Root directory | Empty (repository root) |
| Build command | `npm ci --include=dev && npm run build` |
| Start command | `npm start` |
| Instance | Free, for the college demonstration if available |
| Health check path | `/api/health` |

Set these environment variables in the Render dashboard's Environment section:

| Key | Value |
| --- | --- |
| NODE_VERSION | 22 |
| NODE_ENV | production |
| TEMPORARY_SQLITE | 1 (temporary demo) |
| MONGODB_URI | Optional; set your Atlas URI for persistent MongoDB storage instead |
| JWT_SECRET | Unique random 32+ character secret |
| DEMO_ADMIN_EMAIL | Your chosen administrator email |
| DEMO_ADMIN_PASSWORD | A unique long password (12–72 bytes, letter + number) |

Generate the JWT secret on your own computer using:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```
Store it only in the Render environment. Do not set DEMO_MEMORY or a local PORT. Render provides PORT automatically. The frontend and API are served by the same service and use relative URLs, so CLIENT_ORIGIN is unnecessary.

Alternatively, choose New > Blueprint, connect the repo, and use the included render.yaml. Provide the requested database/admin settings in Render's secure form; the Blueprint generates a JWT secret.

For MongoDB mode, copy Render's outbound CIDRs to Atlas Network Access if not already configured and redeploy. The server will initialize the film catalogue in the configured SQLite or MongoDB database. Wait for a successful deployment and then open the provided `onrender.com` URL. Free instances may sleep when idle and can take time to start; wake the service before presenting it.

## 4. College demonstration checklist
- Register a test account; log in.
- Browse the language filters, search and watch a trailer.
- Choose a theatre/date/time, select available seats, check the fare.
- Simulate failure then success on the demo checkout; no real payment is made.
- Download a PDF ticket and check the booking history.
- Sign out and sign in using your privately configured admin credentials.
- Verify or redeem the ticket using its booking ID/QR token. A second redemption should report already used.
- Demonstrate admin movie/theatre/show management. Avoid changing data used by another presentation.

## Quality assurance
```bash
npm test
npm run build
npm run test:production
```
The 12 domain/API tests exercise auth, validation, seat conflict handling and expiry, payment success/failure/cancellation/idempotency, authorization, admin operations, ticket generation/redeem, search, films, migrations and trailer URL validation. The production-artifact tests cover the compiled Worker against SQLite, the standalone Express app with a local in-memory store and production rejection of insecure memory mode and temporary SQLite persistence. Real Atlas connectivity and actual Render deployment need your account and credentials. Camera access/native QR scanning may differ by browser; manual entry is always supported.

MongoDB stores a versioned aggregate in a Mongoose model with compare-and-swap writes. This is appropriate for a compact academic demonstration, not a high-volume normalized commercial booking database. Convert to indexed collections and transactional per-show inventory before high-volume production. The inherited D1 Worker source is also included for reference/testing, but the independent deployment described here uses Express and MongoDB. The new database is seeded afresh; private ChatGPT Sites accounts and bookings are not exported.

Official references:
- https://render.com/docs/deploy-node-express-app
- https://render.com/docs/free
- https://render.com/docs/outbound-ip-addresses
- https://www.mongodb.com/docs/atlas/security/add-ip-address-to-list/
- https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github
