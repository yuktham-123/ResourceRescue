# ResourceRescue Backend

Express + MongoDB API designed for the ResourceRescue React/Vite frontend.

## Setup (Windows PowerShell)

1. Open a terminal in the `backend` folder.
2. Install packages:
   ```powershell
   npm install
   ```
3. Create `.env` by copying `.env.example` and set `MONGO_URI` and a private `JWT_SECRET`.
4. Start MongoDB locally or create a MongoDB Atlas database and paste its connection string into `MONGO_URI`.
5. Run:
   ```powershell
   npm run dev
   ```
6. Check `http://https://resourcerescue-o8dz.onrender.com/api/health`.

## API routes

- `POST /api/auth/register` — `{ fullName, email, password }`
- `POST /api/auth/login` — `{ email, password }`
- `GET /api/auth/me` — Bearer token required
- `GET /api/resources?search=&category=&status=` — public
- `GET /api/resources/:id` — public
- `POST /api/resources` — Bearer token required; `{ title, category, quantity, location, description, image? }`
- `PATCH /api/resources/:id` and `DELETE /api/resources/:id` — owner or admin
- `POST /api/requests` — Bearer token required; `{ resourceId, notes }`
- `GET /api/requests` — own requests and requests for own listings
- `PATCH /api/requests/:id/status` — owner or admin; `{ status: "Approved" | "Declined" | "Completed" }`
- `GET /api/transactions` — Bearer token required
- `GET /api/dashboard/stats` — Bearer token required
- `GET /api/dashboard/impact` — public aggregate metrics
- `GET /api/dashboard/admin` — admin only

## Important integration note

This is the API backend. The current frontend pages still import mock data and their form submit handlers currently prevent submission or show alerts. They must be connected to these endpoints in a separate frontend integration step. MongoDB ObjectId strings are used for resource IDs, so update the current `parseInt(id)` lookup in `ResourceDetails.jsx` when wiring it to the API.

For safety, registration always creates a normal `user`; do not accept a `role` from public registration. Promote an administrator manually in MongoDB after creating that account.
