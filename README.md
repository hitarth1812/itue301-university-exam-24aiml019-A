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
