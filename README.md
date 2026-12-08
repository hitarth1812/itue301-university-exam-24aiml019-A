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
| GET | /hubs | Public | List all hubs |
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
