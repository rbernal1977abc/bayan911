# Bayan911 · Batangas — Emergency Operations Platform

Three separate apps, one live Firebase database. No demo data — everything is real.

| File | Who | Device |
|---|---|---|
| `index.html` | **Admin / EOC** — receives all emergencies, dispatches tickets | Desktop |
| `citizen.html` | **Citizens** — self-register, report with GPS | Mobile |
| `responder.html` | **Responders** — receive tickets, stream location | Mobile + tablet |

## 1 · Firebase (free Spark plan)
1. console.firebase.google.com → **Add project**.
2. **Authentication ▸ Sign-in method** → enable **Email/Password**.
3. **Firestore Database** → Create database → production mode → `asia-southeast1`.
4. Firestore **Rules** → paste `firestore.rules` → **Publish**.
5. Project settings ▸ **Your apps** ▸ Web app → copy the config into `assets/config.js`.
6. **Authentication ▸ Settings ▸ Authorized domains** → add `your-app.vercel.app`.

## 2 · Master admin
Open `index.html` → **CREATE MASTER ADMINISTRATOR** → sign in with **admin / admin123**.
Change the password in Setup or Firebase Console after first login.

## 3 · Accounts
- **Citizens** create their own account in `citizen.html` and verify by email link.
- **Operators & responders** are created by the admin in **Accounts ▸ Create staff account**.
  They sign in on the **Admin portal** (`index.html`); responders are auto-routed to `responder.html`.
- Link each responder account to a unit in **Units ▸ Manage ▸ Linked responder account**.

## 4 · The live loop
1. Citizen taps **REPORT** → locks **GPS** and drops a draggable **incident pin** → sends.
2. Admin **Tickets** shows it instantly with both coordinates and accuracy → **Verify**.
3. **Dispatch · CAD** → **Dispatch nearest** → the ticket, with exact coordinates, is pushed to the responder.
4. Responder **JOB** shows distance, compass bearing, ETA, scene map, Google Maps navigation, and a 150 m geofenced arrival check.
5. Responder streams **GPS to admin** continuously while on duty; admin sees units moving on the map.
6. Responder and citizen can message each other; every status change notifies the citizen.
7. **Resolve** clears units and closes the ticket.

## 5 · Deploy
Push to GitHub → Vercel ▸ **Add New Project** → import repo →
Framework **Other**, Build command **empty**, Output directory **empty** → Deploy.
GPS requires HTTPS, which Vercel provides.

## 6 · APK first, iOS later
```bash
npm i -D @capacitor/cli && npm i @capacitor/core @capacitor/geolocation
npx cap init Bayan911 ph.microbiz.bayan911 --web-dir=.
npx cap add android && npx cap open android
# later
npx cap add ios && npx cap open ios