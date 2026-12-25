# UI

## Design system

Defined in `src/app/globals.css` as CSS variables under `@theme`:

| Token | Value | Use |
|-------|-------|-----|
| `--color-background` | `#F8FAFC` | Page background |
| `--color-surface` | `#FFFFFF` | Card/surface background |
| `--color-sidebar` | `#0F172A` | Sidebar background |
| `--color-text` | `#111827` | Primary text |
| `--color-muted` | `#475569` | Secondary text |
| `--color-border` | `#E2E8F0` | Borders |
| `--color-accent` | `#4F46E5` | Primary actions |
| `--color-success` | `#15803D` | Success states |
| `--color-warning` | `#B45309` | Warning states |
| `--color-danger` | `#B91C1C` | Error/danger states |
| `--color-info` | `#1D4ED8` | Info states |
| `--radius-md` | `0.5rem` | Small rounded corners |
| `--radius-lg` | `0.75rem` | Large rounded corners |
| `--font-sans` | `Inter, ui-sans-serif, system-ui, sans-serif` | Body font |

Spacing scale: 8px-based Tailwind classes (p-2, p-4, p-6, gap-2, gap-4, mb-6, etc.).

## Layout conventions

- **Root layout** (`src/app/layout.tsx`): Inter font, `globals.css`, `Providers` wrapper, `<main className="min-h-screen">`.
- **Dashboard shell** (`src/app/(dashboard)/layout.tsx`): Fixed left sidebar (`w-64`, `z-40`), topbar (`h-16`), content area scrolls independently. Mobile: off-canvas sidebar with backdrop overlay, hamburger toggle.
- **Dashboard pages**: Content inside `<main className="flex-1 overflow-y-auto p-6">`, max-width containers vary by page (dashboard: full width; settings: `max-w-2xl`; orders/cards/clients: `max-w-4xl`/`max-w-5xl`).

## Pages

### Dashboard — Overview (`/(dashboard)/dashboard`)
Stat cards (new orders, failed jobs, published, total), recent orders table with status badges, "New order" button, empty state.

### Dashboard — Orders (`/(dashboard)/orders`)
Search input, "New order" button, orders table (Order ID, Client, Status badge, Token, View/Copy link actions).

### Dashboard — New order (`/(dashboard)/orders/new`)
Client selector (existing or new), auto-generated Order ID (`NL-0001`), token expiry notice, "Create order" button.

### Dashboard — Order detail (`/(dashboard)/orders/[id]`)
Client info, status badge, token, public link, "Issue new link" button, client answers (JSON), design (JSON), "Edit design" button.

### Dashboard — Page editor (`/(dashboard)/orders/[id]/edit`)
Left: mobile-sized preview (desktop/toggle). Right: Blocks toggle (profile/contact/social/gallery/about/location), Style (theme/color), Publish (page URL, custom CSS/HTML with sanitizer notice, "Publish page" button).

### Dashboard — Sites (`/(dashboard)/sites`)
Pages table with URL, order, live/paused toggle, scan count, open link.

### Dashboard — Cards (`/(dashboard)/cards`)
Cards table with card ID, order, finish, 5 check buttons (printed/laminated/encoded/tap-tested/delivered), progress counter, open page/copy card link.

### Dashboard — Clients (`/(dashboard)/clients`)
Clients table with name, client ID, orders/pages/cards counts.

### Dashboard — Settings (`/(dashboard)/settings`)
Form: app domain, token expiry (days), AI model, daily generation limit, message template, "Save settings" button.

### Login (`/login`)
Centered card (~400px wide), email + password inputs with icons, error state, "Signing in…" / "Sign in" button, note to create admin account in Supabase first.

### Questionnaire (`/order/[token]`)
7-step mobile-first form: Purpose, About, Contact and links, References, Style, Anything else, Consent. Progress bar, autosave to localStorage, photo upload, consent checkboxes, "Submit questionnaire" button.

### Thank you (`/order/[token]/thanks`)
Confirmation message, "Back home" button.

### Public contact page (`/{username}`)
Mobile-first design: profile photo, name, title, bio, contact buttons (tel/mailto/links), social links, about, location, "Save contact (vCard)" download, optional custom HTML/CSS section (scoped, sanitized).

### Card link redirect (`/c/{code}`)
Redirects to `/{username}`, increments scan count, then renders null.

### Unavailable page
Simple "unavailable" message for paused/expired pages.

## Components

| Component | Location | Purpose |
|-----------|----------|---------|
| Button | `src/components/button.tsx` | Variants: primary, secondary, ghost, danger. Sizes: sm, md. Focus ring, disabled state. |
| Input | `src/components/input.tsx` | Label, error text, focus ring, danger border on error. |
| Sidebar | `src/components/sidebar.tsx` | Nav links (Overview, Orders, Sites, Cards, Clients, Settings), Sign out button, mobile toggle. |
| Topbar | `src/components/topbar.tsx` | "Dashboard" title, copy URL button, admin email display. |
| Navbar | `src/components/navbar.tsx` | Legacy top nav — no longer used by dashboard (replaced by sidebar + topbar). |
| Providers | `src/components/providers.tsx` | Empty wrapper (placeholder for future providers). |
| vcard | `src/components/vcard.tsx` | Client-side vCard download (.vcf file). |

## Styling notes

- Dashboard pages use Tailwind utility classes directly (not the design token variables) for colors like `bg-blue-600`, `text-gray-900`, etc. — this is a known inconsistency with the design system in `globals.css`.
- Public pages (`/{username}`) use semantic color names (`text-gray-500`, `dark:text-gray-400`, etc.) and adapt to light/dark theme from settings.
- Custom CSS/HTML from the page editor is sanitized (`src/lib/sanitize.ts`) and scoped with a page-specific class before rendering via `dangerouslySetInnerHTML`.

## Legacy / unused

- `src/components/navbar.tsx` — full-width top nav; replaced by sidebar + topbar in the dashboard route group layout. Still exists in the codebase but is not imported by any active route.
