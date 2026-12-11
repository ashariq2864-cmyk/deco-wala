# Deco Wala — Hyperlocal Event Decoration Marketplace

Full-stack marketplace connecting customers with verified local event decorators.

- **Live Web App (Vercel):** https://deco-wala.vercel.app
- **Live REST API (Render):** https://deco-wala-api.onrender.com
- **Admin Moderation Portal:** https://deco-wala.vercel.app/admin

## Tech Stack
- **Frontend:** Next.js (App Router), React, Tailwind CSS
- **Backend:** Node.js, Express.js, JWT Auth, bcryptjs, Razorpay SDK
- **Database:** MySQL (Aiven Cloud)

## Core Modules
1. **Multi-Role Auth:** Customer, Vendor (Decorator), and Admin portals.
2. **Discovery & Packages:** City, occasion category, and budget filtering with verified reviews.
3. **25% Advance Checkout:** Razorpay order creation, HMAC-SHA256 signature verification, and double-booking prevention.
4. **Decorator Studio (/vendor):** Package publishing and booking lifecycle tracking (CONFIRMED -> IN_PROGRESS -> COMPLETED).
5. **Admin Portal (/admin):** Marketplace KPIs, decorator badge verification, and listing moderation.
