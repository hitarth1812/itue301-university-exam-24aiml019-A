# SwiftParcel

A parcel booking and tracking app (ITUE301 AWDF practical exam, Set A).
React frontend (`frontend/`) + Express and MongoDB REST API (`backend/`).

## Backend

### Prerequisites
- Node.js and npm
- MongoDB running locally on `127.0.0.1:27017` (start the `mongod` service before running the seed or the server)

### Run steps (PowerShell)
```powershell
cd backend
npm install
copy .env.example .env
node seed.js
npm start
```
The API runs at `http://localhost:5000/api/v1`.

`.env` holds `MONGO_URI`, `JWT_SECRET` and `PORT`. Change `JWT_SECRET` in your own `.env`. The file is git-ignored and never committed.

### Demo accounts (created by `node seed.js`, for testing only)
| Role | Email | Password |
|---|---|---|
| Agent | agent@swiftparcel.com | Agent@123 |
| Customer | customer@swiftparcel.com | Customer@123 |

The seed also creates 3 hubs (Surat, Ahmedabad, Mumbai). Mumbai is not operational. Running the seed again never creates duplicates.

### Endpoints (all under `/api/v1`)
| Method | Path | Access | What it does |
|---|---|---|---|
| POST | /auth/register | Public | Create a customer account (role is always `customer`). 201, or 409 if the email exists |
| POST | /auth/login | Public | Returns `{ token, customer, role }`. The JWT expires in 1 hour |
| GET | /hubs | Public | List all hubs. Cached for 60 s; the `X-Cache` header says `HIT` or `MISS` |
| PATCH | /hubs/:id | Agent | Switch `isOperational` on or off |
| POST | /parcels | Customer | Book a parcel. The server works out the charge and the tracking id |
| GET | /parcels/my | Customer | My parcels, newest first (origin hub name and city included) |
| PATCH | /parcels/:id/cancel | Owner only | Cancel my own parcel. Only works while the status is `booked` |
| PATCH | /parcels/:id/status | Agent | Move a parcel forward one step: booked, in-transit, out-for-delivery, delivered |

Send the token as `Authorization: Bearer <token>`.
Errors are always JSON: `{ "success": false, "message": "..." }`.

### Charge rule
`charge = 50 + 20 x weightKg`, multiplied by 1.5 for `express`, rounded to the nearest rupee. Example: 2 kg express = Rs 135.

### Richardson Maturity Model: Level 2
The API uses separate resources (`/hubs`, `/parcels`), proper HTTP verbs (GET, POST, PATCH) and meaningful status codes (201, 400, 401, 403, 404, 409).
It does not return hypermedia links (HATEOAS), so it does not reach Level 3.

## Data model and business rules

### Schemas
All three models use `{ timestamps: true }` (Mongoose adds `createdAt` and `updatedAt`).

| Model (collection) | Field | Rules |
|---|---|---|
| Customer (`customers`) | name | required, trimmed |
| | email | required, unique, trimmed, lowercase, must look like `a@b.c` |
| | password | required, stored as a bcrypt hash, never returned (`select: false`) |
| | phone | text, optional |
| | role | `customer` / `agent` / `admin`, default `customer` |
| Hub (`hubs`) | name, city | required, trimmed |
| | pincode | required, exactly 6 digits (`/^\d{6}$/`) |
| | isOperational | true / false, default true |
| Parcel (`parcels`) | trackingId | required, unique, made by the server |
| | customerId | required, reference to Customer (taken from the JWT) |
| | originHubId | required, reference to Hub |
| | destinationCity | required, trimmed |
| | weightKg | required, from 0.1 to 30 |
| | serviceType | `standard` / `express`, default `standard` |
| | charge | required, 0 or more, calculated by the server |
| | status | `booked` / `in-transit` / `out-for-delivery` / `delivered` / `cancelled`, default `booked` |

Every `required`, `min`, `max`, `enum` and `match` rule has its own message, so a 400 response lists clear reasons.
Parcel has a compound index `{ customerId: 1, createdAt: -1 }` which makes "my parcels, newest first" fast.

### Booking a parcel (`POST /parcels`)
1. The customer is taken from the token. `customerId`, `charge`, `status` and `trackingId` sent in the body are ignored.
2. The origin hub must exist (else 400 "Origin hub does not exist.") and must be operational (else 400 "Origin hub is not operational right now.").
3. `charge = (50 + 20 x weightKg)`, multiplied by 1.5 for express, rounded to the nearest rupee. Examples: 1 kg standard = 70, 2 kg express = 135.
4. `trackingId = 'SP' + Date.now() + 3 random digits`. The unique index would reject a clash (two bookings in the same millisecond with the same digits). No retry is done, because the chance is very small.

### Status flow
```
booked -> in-transit -> out-for-delivery -> delivered
```
- An agent can move a parcel forward exactly one step. Backward, skipped, same-status, `cancelled` and any change from `delivered` or `cancelled` give 400.
- A customer can cancel only their own parcel, and only while it is `booked` (403 if not the owner, 404 if missing, 400 if not booked).

### Error mapping (global `errorHandler`)
| Problem | Status | Response |
|---|---|---|
| Mongoose `ValidationError` (required, min, max, enum, match) | 400 | `{ success:false, message:"Validation failed", errors:[...] }` |
| Duplicate key, code 11000 (e.g. email already registered) | 409 | `{ success:false, message:"The email \"x\" is already in use." }` |
| `CastError` (bad id such as `/parcels/abc/cancel`) | 400 | `{ success:false, message:"Invalid id" }` |
| Missing, bad or expired token | 401 | `{ success:false, message:"..." }` |
| Wrong role | 403 | `{ success:false, message:"..." }` |
| Anything else | 500 | `{ success:false, message:"Something went wrong on the server." }` (no stack trace) |

## Frontend

### Run steps (PowerShell)
Start MongoDB and the backend first (see the Backend section), then:
```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```
Open http://localhost:5173. Log in with a demo account from the Backend section.

`.env` holds `VITE_API_URL` (default `http://localhost:5000/api/v1`). It is git-ignored.

The backend only allows requests from `http://localhost:5173` (CORS). To try the production build, stop `npm run dev` and run:
```powershell
npm run build
npm run preview -- --port 5173
```
(`npm run preview` alone uses port 4173, which the backend would block.)

### Performance: lazy loading the Agent panel
`AgentPanel` is loaded with `React.lazy` + `Suspense`, so its code is downloaded only when an agent opens `/agent`.
Both numbers are from real `npm run build` runs on the same code. Only the way `AgentPanel` is imported was different.

| Version | Main JS bundle (kB) | gzip (kB) |
|---|---|---|
| Before: static `import AgentPanel` (one bundle) | 267.06 | 84.61 |
| After: `React.lazy` + `Suspense` (main bundle) | 268.64 | 85.25 |

Build output, before (static import):
```
dist/assets/index-DeOytJdm.js   267.06 kB │ gzip: 84.61 kB
```
Build output, after (lazy import), with the separate AgentPanel chunk:
```
dist/assets/AgentPanel-CfrMvTSd.js    0.29 kB │ gzip:  0.22 kB
dist/assets/index-Duoit2aQ.js       268.64 kB │ gzip: 85.25 kB
```

Reading the numbers honestly: the main bundle did not get smaller. It is about 1.6 kB bigger, because Vite adds a small helper to load the chunk on demand, and `AgentPanel` is only a 0.29 kB placeholder for now, so there is almost nothing to move out. The real gain of lazy loading is that the Agent code is no longer part of the first download. It grows as the Agent panel gets more features, and customers never download it.

## Caching and background work (Task 5)

### Caching `GET /hubs` with node-cache
- `backend/cache/cache.js` creates one shared `new NodeCache({ stdTTL: 60 })`. Every saved item expires by itself after 60 seconds.
- `GET /hubs` uses the single key `hubs:all`. A HIT returns the list from memory without asking MongoDB. A MISS reads MongoDB, saves the list and returns it. The response header `X-Cache` says `HIT` or `MISS`. The body is the same either way.
- `PATCH /hubs/:id` runs `cache.del('hubs:all')` only after the hub was saved successfully, so the next GET is a MISS with the new data. A failed PATCH (403, 404, 400, 401) does not clear the cache.
- The server's CORS setting has `exposedHeaders: ['X-Cache']` so a browser can read the header.
- Booking a parcel does not use the cache: it reads the hub from MongoDB, so a stale cache can never let someone book from a hub that was just closed.

### Response times (measured in Postman)
Filled in by the student from Postman. To get a MISS, clear the cache first (restart the server, or `PATCH /hubs/:id` as the agent). Then send `GET /hubs` and read the time at the top right of the response.

| Request | X-Cache | Time (ms) |
|---|---|---|
| 1 | MISS | TO FILL (Postman, measured by student) |
| 2 | MISS | TO FILL (Postman, measured by student) |
| 3 | MISS | TO FILL (Postman, measured by student) |
| Average | MISS | TO FILL |
| 4 | HIT | TO FILL (Postman, measured by student) |
| 5 | HIT | TO FILL (Postman, measured by student) |
| 6 | HIT | TO FILL (Postman, measured by student) |
| Average | HIT | TO FILL |

Interpretation: TO FILL after the Postman numbers are in (one sentence: a HIT is faster because it skips the MongoDB query).

### Response times (measured with curl)
These are separate from the Postman table. They were measured with `curl.exe -w "%{time_total}"` on the same computer, against the local server and MongoDB. For a MISS, an agent `PATCH` cleared the cache just before each request. They are very small because everything is local and there are only 3 hubs.

| Request | X-Cache | Time (ms) |
|---|---|---|
| 1 | MISS | 7.18 |
| 2 | MISS | 4.40 |
| 3 | MISS | 3.97 |
| Average | MISS | 5.18 |
| 4 | HIT | 2.18 |
| 5 | HIT | 2.03 |
| 6 | HIT | 2.27 |
| Average | HIT | 2.16 |

### Event-driven notification (EventEmitter)
- `backend/events/parcelEvents.js` exports one shared `EventEmitter` (a class that extends it).
- After a parcel is saved, `POST /parcels` finds the logged-in customer's email in MongoDB (never from the request body) and sends the `201` response. Right after that it emits `parcel-booked` with `{ trackingId, destinationCity, email }`. `emit()` does not wait for the listener, so the customer is not kept waiting.
- `backend/listeners/notificationListener.js` is loaded once in `server.js`. It logs `[NOTIFY] start`, pretends to send an SMS (2 second delay), then logs `[NOTIFY] done`. The whole listener is inside `try/catch`: an `async` function that throws would otherwise become an unhandled promise rejection and could crash the server. A failure only logs `[NOTIFY] error`.
- There is also an `error` listener on the emitter. If any code ever emits an `error` event and nobody listens, Node throws and stops the server. This line only logs it.
- Example of the server console (the POST line comes first, the `done` line about 2 seconds after `start`):
```
[POST] [/api/v1/parcels] [201] [31ms]
[NOTIFY] start 2026-12-08T09:15:08.026Z trackingId=SP1796721308003601 to=customer@swiftparcel.com
[NOTIFY] done 2026-12-08T09:15:10.034Z trackingId=SP1796721308003601
```

### Scaling analysis: 3 backend instances behind a load balancer
- My `node-cache` lives in each server's own memory, so 3 instances would have 3 different caches. A PATCH handled by instance A deletes the key only on A, while B and C keep sending old hubs for up to 60 seconds, and the HIT rate goes down. I would use a shared cache like Redis (same 60 s TTL, same `DEL` on update) so all instances see one copy.
- My `EventEmitter` only works inside one process: if that instance crashes or restarts during the 2-second job, the notification is lost and nothing retries it. I would put a message queue (RabbitMQ, Kafka, or BullMQ on Redis) between the API and a separate worker, so jobs are saved and retried.
- Both changes make the service stateless: no instance keeps important data in its own memory, so any instance can answer any request and I can add or remove instances freely, because the state lives in shared services (Redis, the queue, MongoDB).
