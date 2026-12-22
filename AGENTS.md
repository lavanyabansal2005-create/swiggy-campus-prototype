# Swiggy Campus Mode Prototype

This repository is a private student competition prototype for **Swiggy Campus Mode**, a mobile-first web application designed as a native extension of the Swiggy consumer food-commerce experience.

## Design & Product Guidelines

- **Native Swiggy Integration:** Campus Mode must feel like a genuine, natural part of the existing Swiggy app (Food, Bolt, 99 store, EatRight, Reorder, Campus) rather than a separate student portal. Keep typography, spacing, colors, icons, imagery, offers, and interaction states coherent through shared tokens in `src/styles/tokens.css` and `src/styles/campus.css`.
- **Feature Scope:** Stay within the product requirements in `design-references/product-requirements.md` and the architecture documented in `CAMPUS_IMPLEMENTATION_HANDOFF.md`.
- **Core Campus Mechanics:**
  - **Hostel Pool-In:** The normal delivery fee is ₹20. Delivery is free only when a pool reaches 3/3, with no extra discount. If the pool closes short, the student chooses the normal fee or a free cancellation. Keep this rule consistent across discovery cards, pool banners, menu sheets, and checkout.
  - **Student Rewards & Referrals:** Verified student pass, points ledger, and referral flow.
  - **Campus Instamart & Study Cafe Booking:** Quick essentials and off-peak cafe table booking (table sizes 2, 3, 4, 6; clean time slots).
- **Realistic Copy:** Avoid internal demo jargon ("simulation", "sample only", "not real") inside the phone UI. Presenter controls live outside the mobile phone frame.
- **Imagery:** Use local, legally usable assets in `public/assets/` and record provenance in `design-references/asset-register.md`.

## Safety, Privacy & Simulated Data

- **Simulated Transactions Only:** All menus, hostel pools, rewards, bookings, and orders run on deterministic local fixtures (`src/data/campusFixtures.ts` and `server/mcp.mjs`). Never place real orders, initiate real payments, or store real personal information.
- **Private Competition Repo:** Keep competition materials private. Do not commit `.env` files, credentials, deployment tokens, or private reference screenshots (`design-references/incoming/` and `design-references/screenshot-review/` are gitignored).
- **MCP Configuration:** Use `.agents/mcp_config.example.json` as a safe template. Local fixture tools (`campus-fixtures`) run via stdio with zero external credentials.

## Verification & Quality Bar

- Before merging changes, run:
  - `npm run typecheck`
  - `npm test`
  - `npm run build`
  - `npm run verify:mcp`
- For UI/UX changes, verify in a real browser across 360px, 390px, and 430px viewports (and reduced motion / keyboard navigation) using `npm run test:browser`.
- Portable Campus skills and specialist agent definitions are available in `.agents/skills/`, `.agents/agents/`, and `.codex/agents/`.
