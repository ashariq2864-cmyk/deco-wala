# Deco Wala — Hyperlocal Event Decoration Marketplace

Full-stack two-sided event decoration booking platform built with **Next.js**, **Node.js/Express**, and **MySQL**.

## Tech Stack
- **Frontend:** Next.js (App Router), React, Tailwind CSS
- **Backend:** Node.js, Express.js, JWT Authentication (`jsonwebtoken`), `bcryptjs`
- **Database:** MySQL (Normalized relational schema with foreign keys and SQL transactions)

## Key Features
- **Role-Based Auth:** Unified Customer (`USER`) and Decorator (`VENDOR`) login & registration using JWT and bcrypt.
- **Live Filtering Catalog:** Filter decoration packages by City (Patna, Kolkata, Kalyani), Occasion, and Max Budget (`₹`).
- **Conflict-Checked Bookings:** Prevents double-booking a decorator on the same date and calculates a 25% advance token + 75% post-setup balance.
- **Decorator Studio & Reviews:** Vendors manage order statuses (`CONFIRMED` -> `IN_PROGRESS` -> `COMPLETED`) and publish packages; customers rate completed setups (1–5 stars).

## Local Setup
1. **Database:** Run `backend/schema.sql` in MySQL (`deco_wala`).
2. **Backend (`backend/`):** Configure `.env` (`DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET`, `PORT=5000`), run `npm install` and `npx nodemon server.js`.
3. **Frontend (`web/`):** Configure `NEXT_PUBLIC_API_URL=http://localhost:5000/api` in `.env.local`, run `npm install` and `npm run dev`.
