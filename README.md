# Deco Wala — Hyperlocal Event Decoration Marketplace

Full-stack two-sided event decoration booking platform built with **Next.js**, **Node.js/Express**, and **MySQL**.

## Features
- **Role-Based Auth:** Unified Customer (`USER`) and Decorator (`VENDOR`) login & registration using JWT and bcrypt.
- **Live Filtering Catalog:** Filter decoration packages by City (Patna, Kolkata, Kalyani), Occasion, and Max Budget (`₹`).
- **Conflict-Checked Bookings:** Prevents double-booking a decorator on the same date and calculates a 25% advance token + 75% post-setup balance.
- **Decorator Studio & Reviews:** Vendors manage order statuses (`CONFIRMED` -> `IN_PROGRESS` -> `COMPLETED`) and publish packages; customers rate completed setups (1–5 stars).

## Setup
1. **Database:** Run `database/schema.sql` and `database/seed.sql` in MySQL (`decowala_db`).
2. **Backend (`backend/`):** Set `.env` (`DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET`, `PORT=5000`), run `npm install` and `npx nodemon server.js`.
3. **Frontend (`web/`):** Set `NEXT_PUBLIC_API_URL=http://localhost:5000/api` in `.env.local`, run `npm install` and `npm run dev`.
