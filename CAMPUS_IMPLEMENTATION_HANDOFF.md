# Swiggy Campus Mode — V1 Implementation Handoff
**Private competition prototype · Food for Thought 2.0 · 21 December 2026**  
**Workspace:** `swiggy-campus-prototype` (standalone repository)

---

## 1. Local Run Command, URL & Verified Runtime
Run from the Campus workspace root (Node `v22.23.2`, npm `10.9.8`, macOS arm64):
```sh
npm run dev
```
- **Local URL:** `http://127.0.0.1:5173/` (or `http://127.0.0.1:4173/` during Playwright suite)
- **Desktop view (`>= 640px`):** Centered `390×844` mobile frame with external **Presenter Controls** sidebar (Scenario switcher, Deterministic Pool/Clock controls, Reset Demo, and live **Local MCP Fixture Status**).
- **Mobile view (`360 / 390 / 430` CSS px):** Full-bleed native mobile app shell with pinned 6-slot Swiggy bottom navigation.

### Verified Checks (All Passing)
| Command | Result | Evidence |
|---|---|---|
| `npm run typecheck` | **PASS** | `tsc --noEmit` — 0 errors |
| `npm test` | **PASS** | Vitest `5.1.2`: **7/7 passed** (`tests/fixtures.test.mjs` 2/2 + `tests/pricing.test.ts` 5/5 integer-paise, join-once, threshold, expiry, rewards, and split math) |
| `npm run build` | **PASS** | Vite `8.4.4` production bundle built in `442ms` with self-hosted `Plus Jakarta Sans` `.woff2` fonts and 13 optimized `.webp` food/product images |
| `npm run verify:mcp` | **PASS** | Local stdio MCP server `server/mcp.mjs` verified across `food`, `instamart`, `dineout`, `scenes` (`mode: "local-fixture"`, `transactions: false`, invalid domain rejected) |
| `npm run test:browser` | **PASS** | Playwright Chrome channel (`chromiumSandbox: true`): **7/7 active tests passed** across `mobile-360`, `mobile-390`, `mobile-430`, `prefers-reduced-motion: reduce`, and `1440×900` desktop; **0 serious/critical `axe-core` violations**, **0 console errors**, **0 external network requests**, **0 broken images**, **0 horizontal overflow**, and desktop sheet containment verified (`dialog.width <= 392px`) |

---

## 2. Feature Matrix (Implemented vs Deferred)
| Priority | Feature | Status | Implementation Highlights |
|---|---|---|---|
| **P0** | Native Swiggy Food shell + 6-slot Bottom Nav | **Implemented** | `Food`, `Bolt`, `99 store`, `EatRight`, `Reorder`, `Campus` (replaces seasonal gift shortcut at equal scale); Veg switch, horizontal category rail, `99 store` yellow deal tags & mint rating chips, compact restaurant rows, and working alternate tabs. |
| **P0** | Campus Demo Verification & Context Switcher | **Implemented** | 1-tap `Campus` entry → simulated BITS Pilani verification sheet with 2-line hostel drop cards (`Hostel A · Gandhi Bhawan` → `Gandhi Bhawan Main Arch`, etc.); persists synthetic preference; context switcher preserves active cart. |
| **P0** | Campus Eats, Search, Filters & Menu | **Implemented** | 4 working campus vendors (3–5 addable dishes each) + 1 town vendor + 2 live Fest stalls; global Restaurants/Dishes search, in-menu search, Veg/Non-Veg/Bestseller/EatRight filters, curved dark Swiggy menu header, 2-column grid, customization bottom sheet (`Classic Cheese Margherita Pizza`). |
| **P0** | Hostel Pool (Primary Differentiator) | **Implemented** | Live deterministic countdown (`08:20`), anonymized peer chips (`3/5`), join-once guard, transparent `₹169` standard vs `₹139` pooled comparison, conditional ₹30 delivery fee until 5/5 met, explicit unmet-pool consent fallback, expiry fallback, and Presenter Controls (`+Peers (Meet 5/5)`, `Advance Clock +2m`, `Expire Pool Window`). |
| **P0** | Order-Ahead Skip Queue Pickup & Gate Handoff | **Implemented** | Segmented `Hostel Pool / Skip Queue / Gate Drop` in menu & checkout, pickup slot selector, short collection codes (`HPL-501`, `PKP-502`, `FST-503`), 4-step order tracking lifecycle (`Placed → Preparing → Ready → Completed`). |
| **P0** | Campus Picks (Opt-in Friends & Trends) | **Implemented** | Opt-in toggle (`Friends: On/Off`), synthetic friend recommendation cards (`Riya and Kabir`, `Ananya`, `Dev`) with clickable deep-links to vendors, aggregate weekly order counts (sample). |
| **P0** | Campus Rewards Ledger | **Implemented** | Bridges existing Swiggy Student Rewards (`80 pts`) + Campus points (`+20 pts` credited strictly once per completed order); 100 pts = ₹10 checkout redemption toggle with explicit ledger history. |
| **P0** | Fest Mode | **Implemented** | Controlled via external Presenter Panel (`Normal` / `Fest Mode` / `AfterDark`); surfaces dark-purple Fest Mode banner + `Fest Bites · Rotunda Stall 4` & `Momo Corner · FD-II Lawn` order-ahead pickup; switching Fest Mode OFF with a stall item in cart displays an explicit availability guard instead of silent deletion. |
| **P1** | Campus Split | **Implemented** | Optional friend split toggle inside Checkout (`2–4` synthetic friends), deterministic integer-paise split with remainder allocation (`sum === totalPaise` unit-tested), per-friend acceptance toggles, zero real UPI. |
| **P1** | Instamart Campus Essentials | **Implemented** | Dedicated `Instamart · Campus 12m` product detail sheet matching `archive-2/22–23` (pack-size variant cards, unit rates, Highlights table, sticky blue bottom CTA, separate basket). |
| **P1** | Study Tables (Dineout Campus) | **Implemented** | Off-peak campus cafe booking sheet (`Library Roast Study Cafe`, `Courtyard Study Lounge`) with slot selector, group size, optional coffee pre-order, confirmation code, and cancellation. |
| **P1** | AfterDark Late-Night Context | **Implemented** | Presenter `AfterDark` toggle surfaces late-night banner and filters campus eateries to open late-night kitchens (`ANC`, `Block Pizza`, `Midnight Waffle & Shake Co.`). |
| **P1** | Club & Fest Bulk Catering | **Deferred** | Deferred to keep P0/P1 visual polish tight; can be added cleanly as a sheet in Codex pass if needed. |
| **P2** | Study Fuel / Protein Pass / Rescue / Surplus / Near-Expiry | **Deferred** | Intentionally deferred per `03-FEATURE-CONTRACTS.md` to avoid home clutter and unvalidated operational claims. |

---

## 3. Verified Browser Screenshots (`.setup/review-shots/`)
Every screenshot was captured at `2×` scale in isolated Chrome (`channel: 'chrome'`, `chromiumSandbox: true`) and visually audited across two review passes (including an independent read-only review by `campus-independent-ui-reviewer`):

- `01-food-home-360.png` / `01-food-home-390.png` / `01-food-home-430.png` — Food shell, 99 Store yellow tags & mint rating chips, Campus entry card, pinned 6-slot bottom nav.
- `02-campus-verify-390.png` — Centered verification sheet with 2-line hostel drop cards.
- `03-campus-home-390.png` — BITS Pilani Campus Home, live Hostel Pool card (`08:20`, `3/5`), Campus Eats list, active Campus tab.
- `04-pool-detail-390.png` — Hostel Pool detail sheet with anonymized peer chips and `₹169` vs `₹139` breakdown.
- `05-vendor-menu-390.png` — Block Pizza curved dark header, fulfillment segmented bar, 2-column grid with distinct food photography.
- `06-cart-checkout-390.png` — Cart & Checkout with `5/5` pool threshold met (`₹50 saved`), Campus Rewards & Split cards, clean single-line `Place order` CTA.
- `07-order-tracking-390.png` — Completed simulated order with single-line `HPL-501` code and `+20 Campus Rewards points` banner.
- `08-instamart-sheet-390.png` — Instamart product detail sheet with pack variants, Highlights, and sticky blue CTA bar.
- `09-study-tables-390.png` — Study Tables cafe reservation sheet.
- `10-bolt-tab-390.png` — Bolt tab with plum-amber hero, functional category rail, and `Student Deal` cards.
- `11-desktop-fest-1440.png` — Desktop `1440×900` stage with Fest Mode live stalls + Presenter Controls + live Local MCP Fixture receipt.
- `12-desktop-sheet-1440.png` — Desktop `1440×900` proof that `BottomSheet` stays strictly contained inside the `390×844` phone bezel.

---

## 4. Design Decisions & Active Skill / Tool Receipts
Full token/component audit is logged in `design-references/campus-design-decisions.md` and image/font provenance in `design-references/asset-register.md`. Key material impacts from installed tools:

| Tool / Skill | Concrete Impact on This Build |
|---|---|
| `made-good-designs` (`check_contrast`) | Caught two near-miss contrast pairs (`#D84300` at 4.45:1, `#148853` at 4.49:1) and guided adjustment to `#C93E00` (5.03:1) and `#127A4A` (5.37:1); all 9 semantic pairs verified WCAG 2.2 AA. |
| `impeccable` (`context`, `craft-floor`, `font-fetch`) | Self-hosted `Plus Jakarta Sans` variable `.woff2` fonts locally (zero runtime external requests); eliminated generic SaaS eyebrows/glows; kept chrome quiet and Swiggy-faithful. |
| `ui-ux-pro-max` (`scripts/search.py`) | Informed mobile touch targets and focus-ring discipline; deliberately overrode its generic warm-cream/blue CTA recommendation in favor of current Swiggy `#FFFFFF` / `#FF5200` / `#127A4A`. |
| `campus-product-design` & `campus-prototype-integrity` | Structured 1-tap Food→Campus verification, integer-paise pricing engine (`src/domain/pricing.ts`), single-join pool guard, Fest cart invalidation, and server-owned MCP middleware. |
| `campus-mobile-design-system`, `better-ui`, `better-typography`, `better-layout`, `better-accessibility` | Verified 360/390/430 zero-overflow layout, `tabular-nums`, `role="img"` on FSSAI marks, WCAG 2.5.3 label-name parity, `16px` mobile inputs, and flex-separated non-truncating distances. |
| `campus-motion-design`, `emil-design-eng`, `better-motion` | Applied `MotionConfig reducedMotion="user"`, zero-bounce spring sheet entry, `scale(0.96)` press feedback, and full CSS `@media (prefers-reduced-motion: reduce)` suppression. |
| `campus-independent-ui-reviewer` (read-only pass) | Caught 5 real issues (desktop sheet breakout past 390px bezel, pizza photo on breadsticks, Instamart CTA below fold, inert Bolt category rail & `"Bill Total"` mismatch, and in-phone demo wording); **all 5 were fixed and re-verified** in Pass 2. |

---

## 5. MCP Verification & Official Swiggy Boundary
- **Workspace & host MCP check:** Inspected `.agents/mcp_config.json`, `.codex/config.toml`, `../.agents/mcp_config.json`, and `~/.gemini/config/mcp_config.json`. **No external official Swiggy staging/production MCP server is connected in this environment.**
- **Active local runtime MCP path:** `vite.config.ts` mounts a read-only loopback middleware `/api/campus-fixtures/status` and `/api/campus-fixtures/catalog?domain=...` backed by `server/campus-adapter.mjs` → `server/mcp.mjs` (`@modelcontextprotocol/sdk` over stdio).
- **Truthful UI disclosure:** The desktop Presenter Panel calls `/api/campus-fixtures/status` on load and displays the live receipt (`local-fixture`, `Transactions: disabled (simulated)`, `Source: local-mcp-stdio`). When served statically without Vite middleware, `src/domain/mcpClient.ts` falls back deterministically and explicitly labels `Source: deterministic-offline-fallback`.
- **Zero live calls or transactions:** No Swiggy production/staging endpoints, real OAuth tokens, payments, UPI intents, or personal addresses were used.

---

## 6. Parent Farcast Protection & Privacy Verification
- `git -C .. status --porcelain=v1 -uall | grep -v "Swiggy Campus Prototype"` matched pre-run baseline byte-for-byte (`PARENT_STATUS_IDENTICAL`).
- Parent tracked diff hash matched pre-run baseline: `c0a30f5155cb3c502dcf651559005716277efa88b704a700920c22b3407f6580`.
- Zero commits, pushes, deploys, or parent file edits performed. All demo personas, hostels, menus, prices, and orders are synthetic.

---

## 7. Honest Self-Assessment (Post-Fix Rubric Estimate) & Codex Refinement Backlog

Following `04-TOOLS-AND-QUALITY-GATES.md` Section 5 (starting from the independent reviewer's pre-fix **81.4 / 100**, after resolving all 5 findings and re-verifying in Chrome):

| Criterion | Weight | Post-Fix Est. | Notes |
|---|---:|---:|---|
| Current Swiggy visual-language fidelity | 30 | 27.6 (9.2/10) | Desktop sheet contained in bezel; crisp Swiggy Food/Bolt/99/Menu/Cart continuity; only unavailable proprietary Gilroy/Basis font approximated by self-hosted `Plus Jakarta Sans`. |
| Product integration / intuitiveness | 20 | 18.8 (9.4/10) | Seamless 1-tap Food→Campus flow, Hostel Pool & Skip Queue embedded natively inside ordering journeys, Fest Mode purely contextual. |
| Visual finish / hierarchy / imagery | 15 | 13.8 (9.2/10) | 13 custom local WebP food/product photos; zero mismatched dish photos in first viewport or Block Pizza menu; sticky Instamart CTA matches reference. |
| End-to-end core behavior | 15 | 14.3 (9.5/10) | All P0 + 4 P1 journeys work end-to-end with unit-tested integer-paise arithmetic and live Bolt filtering. |
| Motion / interaction | 8 | 7.1 (8.9/10) | Smooth enter spring + full reduced-motion CSS & Motion support; sheet exit animation and drag-to-dismiss gesture remain lightweight enhancement candidates. |
| Responsiveness / accessibility | 7 | 6.5 (9.3/10) | Zero axe violations across 360/390/430 + desktop, zero overflow, `16px` mobile inputs, improved 38–44px controls. |
| Integrity / MCP evidence / demo | 5 | 4.9 (9.8/10) | Real loopback MCP stdio adapter + offline fallback + clean Presenter Controls + verified parent baseline. |
| **Estimated Total** | **100** | **~93.0 / 100** | Passes `>= 90/100` gate with 0 P0 defects and 0 serious/critical axe issues. |

### Known Limitations & Suggested Codex Polish Pass
1. **Proprietary Swiggy font:** Official Swiggy typeface is not bundled; self-hosted `Plus Jakarta Sans` is used as a close open-licensed geometric-humanist match.
2. **Instamart secondary product photo:** Image generation reached daily quota on the 14th image (`grocery-study-snacks`), so the second Instamart product reuses `cold-coffee.webp`; Codex can swap in a dedicated pantry-pack image or stylized graphic if desired, and optionally add a subtle label graphic to the unbranded protein bottle photo.
3. **Sheet exit & drag-to-dismiss:** `BottomSheet` slides in cleanly with a zero-bounce spring, but unmounts immediately on close (no exit slide via `AnimatePresence` + `forceMount`) and `.sheet-handle` is currently visual-only.
4. **Code-splitting:** Vite build emits a 513 kB main JS chunk (mostly `motion` + `lucide-react`); lazy-loading secondary P1 sheets (`InstamartCampusSheet`, `StudyTablesSheet`) in Codex will trim initial bundle size below 500 kB.
5. **Mobile presenter trigger:** On `< 640px` physical mobile devices, `.presenter-panel` is hidden so the screen stays pure student UI. Adding a discreet double-tap or footer-version trigger to open Presenter Controls on phone widths would help live mobile-only demos.
6. **Optional official Swiggy MCP:** If Swiggy staging onboarding/OAuth allowlisting is granted later, wire read-only catalog calls exclusively behind `server/campus-adapter.mjs` without exposing tokens to the browser.


---

> **Superseded on 22 December 2026:** the pool pricing and MCP descriptions in this document are historical. The normal fee is now ₹20, delivery is free only at 3/3 with no extra discount, and the MCP panel is labelled as simulated. See `AGENTS.md` and `design-references/swiggy-mcp.md`.

## 8. V2 Forensic Swiggy Fidelity Upgrade & Protected Preview (21 December 2026)

### Key V2 Changes Implemented
1. **3-Person Hostel Pool Economic Model (100% Consistent Across All Views):**
   - Choosing **Hostel Pool** unlocks **FREE Delivery (`₹0`) by default** regardless of how many students have joined (even if the 3/3 window closes).
   - Reaching **3/3 hostel students** from the same restaurant unlocks an **Extra ₹30 Pool Discount** (`HOSTEL_POOL_BONUS_PAISE = 3000`) on top of FREE delivery.
   - Transparent 3-tier saving model (`₹169` standard → `₹139` Hostel Pool default with FREE delivery → `₹109` Hostel Pool 3/3 with FREE delivery + Extra ₹30 off) verified in `tests/pricing.test.ts` (5/5 passing), Campus Home hero, Restaurant Row badge, Pool Detail Sheet, Menu header & segmented control, Cart/Checkout (2/3 & 3/3 states), and Order Tracking receipt.
2. **Authentic Production Swiggy Copy Inside Phone UI:**
   - Removed all `"simulated"`, `"simulation"`, `"sample only"`, `"(sample)"`, `"demo"`, `"illustrative"`, and `"synthetic"` terms inside the student phone frame (verified via `grep` + Playwright assertion).
   - Replaced the order progress button with **`Move to next stage`**, checkout footer with **`Total to pay`**, split bill with **`Split Bill with Friends`**, and kept honest fixture/MCP status disclosures strictly inside the external desktop **Presenter Controls** panel.
3. **Permanent Forensic Visual Critic Skill (`.agents/skills/swiggy-fidelity-critic/SKILL.md`) & 14 Micro-Fidelity Fixes:**
   - Fixed `+` / `ADD` overflow and clipping across `99 store` rail (`106px` / `98px` at 360px, `overflow: hidden`) and Bolt cards (compact corner-overlaid `ADD` inside photo frame).
   - Built authentic custom SVGs for `SwiggyOneMark` (gradient/ink/white), `Store99LogoMark`, `OfferStarburstMark`, `GoldMedalMark`, `BoltOutlineMark`, `ScallopWaveDivider`, and all 6 bottom-nav slots (`Food` bowl, `Bolt` `15 MIN`, `99`, `EatRight` heart-check, `Reorder`, `Campus`).
   - Added Swiggy **Dish Customization Sheet** matching real app capture (floating dark `✕`, dish thumbnail header, `#F2F3F7` body, white grouped cards, per-row FSSAI veg marks, right-aligned radio/checkboxes, orange `Select All`, bordered `− 1 +` stepper + green `Add Item | ₹...`).
   - Upgraded Food Home Student Rewards card (white card + sweeping plum-to-orange medallion + hairline + `Explore Now >`) and Verification Sheet (full-bleed scalloped plum-to-coral hero + `VERIFY YOUR COLLEGE EMAIL` + 1-2-3 lavender timeline).
4. **Redesigned Campus Rewards Dashboard + Interactive "Refer Your Friends" Pop-Up:**
   - Spacious scalloped plum-to-coral Rewards Dashboard displaying Available Balance, Semester Savings, milestone progress bar, 3-column active benefits, Redeemable Student Perks, and icon-badged ledger activity.
   - Added interactive **Refer Your Friends** modal (`BITS-AARAV50` copyable code, 1-2-3 steps, idempotent `+50 pts` credit on invite share).
5. **Upgraded Study Tables (Dineout Campus) & Instamart Campus Essentials:**
   - **Study Tables:** Strictly 1-hour off-peak slots (`11:00 AM – 12:00 PM` through `5:00 PM – 6:00 PM`, zero dinner peak), `Today / Tomorrow` toggle, strictly `2 / 3 / 4 / 6` students (no 1-person option), seating preferences, and Wi-Fi/power-socket amenity chips.
   - **Instamart:** 3 categorized essentials (`Protein & Shakes`, `Cold Coffee`, `Study Snacks`), contained `#F7F8FA` studio container, bottom-border `X left` stock badges, 3-column trust strip (`48 Hours Refund* | Fast Delivery | 24/7 Support`), stateful `Highlights | Description` tabs, and sticky blue `ADD` footer.

### V2 Verification & Protected Vercel Preview
- **Checks:** `npm run typecheck` (0 errors), `npm test` (7/7), `npm run build` (399ms), `npm run verify:mcp` (all 4 domains), `npm run test:browser` (7/7 active Playwright tests across 360/390/430 + 1440×900 desktop, 0 axe serious/critical violations, 0 console errors, 0 external fetches, 0 broken images, 0 horizontal overflow).
- **Updated Screenshots:** `.setup/review-shots/` now includes `05b-dish-custom-sheet-390.png`, `06a-cart-pool-2of3-390.png`, `07b-rewards-dashboard-390.png`, and `07c-refer-friends-390.png` alongside all refreshed V1–V2 screens.
- **Protected Vercel Hobby Preview:** `https://swiggy-campus-prototype-cq5fo6oew-useless11113-9985.vercel.app` (Vercel Authentication enabled on `All Deployments`; verified `HTTP 302` unauthenticated / `HTTP/2 200` authenticated; `x-robots-tag: noindex`; no GitHub repo connected).


---

## 9. V3 Final Submission-Ready Polish & Extreme Critic Resolution (21 December 2026)

### User Feedback + All 22 Extreme Visual Critic Findings (`C-01`–`C-22`) Resolved
- **Swiggy Display Typography:** Self-hosted `@fontsource/poppins` (600/700/800) paired with `Plus Jakarta Sans` (400/500 muted slate `#686B78` metadata) for Swiggy Gilroy + Basis Grotesque geometric contrast across every screen heading (`h1`, `h2`, `h3`, vendor titles, dish titles, headers).
- **Exact Swiggy Micro-Details & Zero Wrapping/Clipping:**
  - Single-line `Free delivery` | `Pool 1/3 · +₹30` capsule on restaurant rows (`30px` slim pill, zero line wrapping).
  - EatRight tab: fixed offer vs `15–20 mins` notch collision, added authentic solid purple heart-check `EatRightHeartMark` everywhere, converted diet chips into interactive filter buttons, and surfaced `Pitstop Campus Kitchen` with its high-protein salad bowl first.
  - Food Home: Swiggy tilted solid orange location arrow (`SwiggyLocationArrow`), natural `Campus Gate · Vidya Vihar, Student Zone` header, real cropped 3D cartoon Student Rewards boy & girl medallion (no `BITS PILANI` stamp), single-line `View All >`, centered `99` store logo, neutral initial `Meals` category, slim tilted `under ₹299` badge, and pure-ink `one Extra Off`.
  - Bottom Nav: removed non-Swiggy top orange stripe, kept `15 MIN` Bolt pill authentic Swiggy red `#E5433B`, refined `FoodBowlIcon`.
  - Campus Home: sleek white Swiggy-native Hostel Pool card with top gradient strip and 3 seat dots, Fest Mode live stalls surfaced directly below the Fest banner with purple sparkle badges, and 3D cartoon student boy avatar in Campus Rewards.
  - Verification & Rewards Sheets: visible `<ScallopWaveDivider />` overlapping `.rewards-hero`, seamlessly masked 3D student hero characters, pinned `Verify & Unlock` CTA above the fold, `44×44px` close/back touch targets, matching `aarav.rao@...` email, connected 1-2-3 vertical lavender timelines, and tinted perk icon wells.
  - Instamart & Study Tables: non-overlapping `.sheet-flex-shell` scroll bodies + pinned footers; crisp studio **Epigamia Turbo 25g Cookies & Cream Protein Milkshake** bottle on pure white, centered bottom-border `6 left` / `3 left` knockout labels, Swiggy monochrome 2-line trust strip (`48 Hours Refund* | Fast Delivery | 24/7 Support`); Study Tables removed `"off-peak"` and seating preferences, renamed to `Table for` (`2 | 3 | 4 | 6`), mapped accurate amenity icons (`100 Mbps Wi-Fi`, power sockets, `AC Study Tables`), and pinned `Reserve table` above the fold.
  - Vendor Menu, Cart & Tracking: centered 3-column CSS Grid `− 1 +` steppers with SVG icons, right-side search + orange mic, compact Veg/Non-Veg pill switches, pagination dots replacing conflicting `1/3` carousel text, single-line `Add 1 hostelmate · Unlock ₹30 off`, connected green order-progress stepper, and HD Swiggy favicon in browser tab (`favicon-64.png`, `swiggy-favicon.png`, `apple-touch-icon.png`).

### Final Submission-Ready Protected Preview
- **Verified Preview URL:** `https://swiggy-campus-prototype-51dm5u4j3-useless11113-9985.vercel.app`
- **All Checks Verified Passing:** `npm run typecheck` (0 errors), `npm test` (7/7), `npm run build` (413ms), `npm run verify:mcp` (4/4 domains), `npm run test:browser` (7/7 across 360/390/430 + 1440×900 desktop, 0 axe serious/critical violations, 0 console errors, 0 external fetches, 0 broken images, 0 horizontal overflow), parent Farcast baseline identical.
