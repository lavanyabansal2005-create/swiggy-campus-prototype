# Swiggy Campus Mode Prototype

Private student competition prototype for **Swiggy Campus Mode** — a mobile-first React + TypeScript + Vite web application designed as a native extension of the Swiggy app.

All menus, hostel pools, rewards, bookings, and orders run on **deterministic local fixtures**. No real orders, payments, or external production transactions are ever executed.

---

## Quick Start

### Prerequisites
- **Node.js 20+** (Node 22 recommended) and `npm`
- **Git**

### 1. Clone and install
```bash
git clone https://github.com/<owner>/swiggy-campus-prototype.git
cd swiggy-campus-prototype
npm install
```

### 2. Run the app locally
```bash
npm run dev
```
Open the local URL printed by Vite (typically `http://localhost:5173`).

---

## Development & Test Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the Vite dev server with hot reload |
| `npm run typecheck` | Runs TypeScript (`tsc --noEmit`) |
| `npm test` | Runs Vitest unit tests (`tests/unit/`) |
| `npm run build` | Builds the production bundle into `dist/` |
| `npm run preview` | Previews the production build locally |
| `npm run verify:mcp` | Verifies the local stdio MCP fixture server (`server/mcp.mjs`) |
| `npm run test:browser` | Runs Playwright end-to-end & accessibility tests across mobile viewports |

---

## Fixtures & MCP Behavior

- **Local Deterministic Fixtures:** `src/data/campusFixtures.ts` and `server/mcp.mjs` power all Campus Mode scenarios (`Normal`, `Fest Mode`, `AfterDark`), Hostel Pool-In states, Instamart essentials, Study Cafe bookings, and Rewards.
- **Presenter Controls:** On desktop viewports, Presenter Controls sit outside the mobile phone frame so you can switch scenarios, advance the pool/order clock, or reset state deterministically.
- **Simulated Swiggy tools:** The Presenter Panel uses the names of Swiggy's published MCP tools but only shows sample data. The app never connects to Swiggy.
- **Pilot campus:** The app opens on BITS Goa. To change it, set `DEFAULT_CAMPUS_ID` in `src/data/fixtures.ts` to `bits-hyderabad` or `bits-pilani`.
- **MCP Setup:** `.agents/mcp_config.example.json` provides a safe, credential-free template for the local `campus-fixtures` stdio MCP server. No API keys or Swiggy credentials are required.
- **Simulated Transactions:** Checkout, payments, and order tracking are 100% simulated.

---

## Working with Antigravity or Codex

1. Open the cloned `swiggy-campus-prototype` folder directly as your workspace root in **Antigravity** or **Codex**.
2. Both tools automatically read [`AGENTS.md`](AGENTS.md) for the design system rules, feature scope, and simulated-data constraints.
3. Portable Campus skills and specialist agent definitions are included in `.agents/skills/`, `.agents/agents/`, and `.codex/agents/`.
4. Detailed design & architecture context lives in [`CAMPUS_IMPLEMENTATION_HANDOFF.md`](CAMPUS_IMPLEMENTATION_HANDOFF.md) and [`design-references/product-requirements.md`](design-references/product-requirements.md).

---

## Team GitHub Workflow (Branches & Pull Requests)

Never commit directly to `main` when collaborating. Follow this workflow for every change:

1. **Sync `main` first:**
   ```bash
   git checkout main
   git pull origin main
   ```
2. **Create a feature branch:**
   ```bash
   git checkout -b feat/your-feature-name
   ```
3. **Make changes and verify locally:**
   ```bash
   npm run typecheck && npm test && npm run build
   ```
4. **Stage and commit your work:**
   ```bash
   git status
   git add <files>
   git commit -m "Describe your change clearly"
   ```
5. **Push your branch to GitHub:**
   ```bash
   git push -u origin feat/your-feature-name
   ```
6. **Open a Pull Request (PR):**
   - Go to the repository on GitHub and click **Compare & pull request**.
   - Add a short summary (and screenshots for UI changes) and request a teammate review before merging into `main`.
