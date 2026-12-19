# Bayan911 · Batangas — Emergency Operations Platform

**One self-contained `index.html`. No asset folder, no build step, no dependencies.**
That is why it loads: nothing external can 404 or truncate.

| URL | Interface | Device |
|---|---|---|
| `index.html` | **Admin / EOC console** | Desktop |
| `citizen.html` → `index.html#citizen` | **Citizen app** | Mobile |
| `responder.html` → `index.html#responder` | **Responder app** | Mobile + tablet |

Each interface renders its own chrome — no admin navigation appears on the citizen or responder apps.

## Upload
Drop these six files into your GitHub repo root. Nothing else is required.

## Deploy
Vercel ▸ Add New ▸ Project ▸ import repo ▸ Framework **Other** ▸ Build command **empty** ▸
Output directory **empty** ▸ Deploy. GPS requires HTTPS, which Vercel provides.

## Sign in
**Master admin — `admin` / `admin123`.** Available immediately in local mode.

## Go live on Firebase (free Spark plan)
1. console.firebase.google.com → **Add project**.
2. **Authentication ▸ Sign-in method** → enable **Email/Password**.
3. **Firestore Database** → Create database → production mode → `asia-southeast1`.
4. Firestore **Rules** → paste `firestore.rules` → **Publish**.
5. Project settings ▸ Your apps ▸ **Web app** → copy the config.
6. In the app, click the **LOCAL LIVE** chip (top bar) → paste config → **CONNECT & RELOAD**.
7. Sign-in screen → **CREATE MASTER IN FIREBASE** (once).
8. **Authentication ▸ Settings ▸ Authorized domains** → add your `*.vercel.app` domain.

Until then the app runs in **local live mode** — fully functional, syncing across tabs on the
same device, with an on-screen activation code instead of a real email.

## Accounts
- **Operators & responders** — created by the admin in **Accounts ▸ Create staff account**.
  They sign in on the Admin portal; responders are routed to the Responder app automatically.
- **Citizens** — self-register in the Citizen app. Firebase mode emails a verification link.
- Link each responder to a unit: **Units ▸ Manage ▸ Linked responder account**.

## The live loop
1. Citizen locks **GPS** and drops a draggable **incident pin** — both are sent, so you can
   report an incident from a safe place.
2. Admin **Tickets** shows both coordinates and accuracy → **Verify**.
3. **Dispatch · CAD** → **Dispatch nearest** → the ticket and its exact coordinates are pushed
   to the responder.
4. Responder **JOB**: live distance, compass bearing, ETA, scene map, Google Maps navigation,
   copy coordinates, and a 150 m geofenced arrival check.
5. Responder streams **GPS to admin** while on duty; units move live on the admin map.
6. Citizen and responder message each other; every status change notifies the citizen.
7. **Resolve** clears units and closes the ticket.

No demo records are seeded. **Setup ▸ Diagnostics ▸ Send test ticket** writes one real ticket
through the same pipeline so you can verify the flow, then delete it from Tickets.

## APK first, iOS later
```bash
npm i -D @capacitor/cli && npm i @capacitor/core @capacitor/geolocation
npx cap init Bayan911 ph.microbiz.bayan911 --web-dir=.
npx cap add android && npx cap open android
# later
npx cap add ios && npx cap open ios
