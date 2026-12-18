# Griha Pravesh — Spatial Real Estate Platform

Full-stack **Next.js 15 + React 19 + TypeScript + Three.js** property platform for **Griha Pravesh (Durgapur, West Bengal)** paired with an interactive 3D multi-storey architectural visualization demonstration.

## Project Structure

```text
griha-pravesh-hifi/
├── public/images/                  # Local visual assets (twilight residential backdrop)
├── data/                           # Local runtime JSON store (git-ignored inventory & leads)
└── src/
    ├── app/
    │   ├── page.tsx                # Primary Griha Pravesh landing page (SSR inventory hydration)
    │   ├── explorer/page.tsx       # Interactive 3D architectural demo route
    │   ├── admin/page.tsx          # Executive Sales Command CRM (PIN-protected)
    │   └── api/                    # Auth, inventory, leads & dynamic PDF quotation endpoints
    ├── components/
    │   ├── landing/                # Modular glassmorphic homepage & CAD site plan components
    │   └── apartment-scene/        # Modular Three.js architectural reconstruction & controls
    ├── data/                       # Township & package seed definitions
    ├── lib/                        # HMAC auth, CSRF/rate-limit security, store & EMI calculation
    └── types/                      # Shared domain TypeScript interfaces
```

## Local Development & Verification

1. Copy `.env.example` to `.env.local` if custom session secrets or admin PINs are needed (safe development defaults are built in).
2. Install dependencies:
   ```powershell
   npm install
   ```
3. Run verification checks:
   ```powershell
   npm run typecheck
   npm run lint
   npm run build
   ```
4. Launch the app:
   ```powershell
   npm run dev   # or npm run start after building
   ```

## Main Routes

- **`/`** — Griha Pravesh overview, embedded off-screen-pausing 3D architectural demo preview, and Durgapur plot portfolio with CAD site plan previews.
- **`/explorer?scene=apartment-reference`** — Fullscreen 3D Apartment Reference Explorer (`DEMO DATA`, Building → Floor Cutaway → Sample Unit navigation, Day/Sunset/Night lighting, responsive desktop & mobile layouts).
- **`/admin`** — Executive Sales Command CRM (Demo PIN: `GP2026`), live plot status updates, lead inbox, and WhatsApp follow-up links.
- **`/api/brochure/[plotId]`** — Printable HTML/PDF buyer quotation with dynamic turnkey + EMI breakdown.
