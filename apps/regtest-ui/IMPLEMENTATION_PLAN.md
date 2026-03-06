# Regtest UI Implementation Plan

This document captures how the forthcoming frontend will satisfy the provided engineering spec without writing any UI code yet.

## 1. Design Tokens & Theming

- **Color tokens** will be expressed as Tailwind CSS custom properties (via `:root` + `@layer base`) so components can reference semantic names (`bg-base`, `border-base`, `text-muted`, etc.).
- We will import **JetBrains Mono** via `next/font` and map it to a Tailwind font family `font-mono` overriding the default sans usage (per spec, everything uses mono). Fallback stack: `"JetBrains Mono", "IBM Plex Mono", "Roboto Mono", ui-monospace, SFMono-Regular, Menlo, monospace`.
- Tailwind config will extend the theme with the exact color palette: `bg.base #050505`, `bg.surface #09090b`, `bg.hover rgba(24,24,27,0.40)`, `border.base #27272a`, `border.hover #52525b`, `text.primary #fafafa`, `text.muted #71717a`, and status colors (confirmed/pending/link/wallet/error).
- Typography scale will be mapped to Tailwind utilities: `text-label` (12/16 all caps via `tracking-[0.3em]`), `text-data` (13/18), `text-subheader` (16/24), `text-title` (20/28). Weight tokens `normal (400)` and `bold (700)` set via `font-normal`/`font-bold`.
- Spacing scale (4px grid) will be encoded as custom spacing entries (e.g., `spacing: { 1: "4px", 2: "8px", 3: "12px", 4: "16px", 6: "24px", 8: "32px", 12: "48px" }`).
- Borders default to `rounded-none` with optional `rounded-sm` (2px) for badges/inputs. Tailwind config will only expose those radii to prevent accidental larger rounding. No shadows; rely on borders for hierarchy.
- Breakpoints align with Tailwind defaults (`sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536). We will treat `lg` as desktop and `2xl` as wide (≥1440) for container constraints. Content container width will clamp at 1440px with `mx-auto px-4 sm:px-6 lg:px-6 xl:px-8` to satisfy 16px mobile / 24px desktop padding.

## 2. Global Layout Strategy

- **AppShell**: `<body>` background uses `bg.base`. We'll create semantic wrappers: `<header>` for `AppHeader`, `<nav>`/`<aside>` for `LeftSidebar`, `<main>` for primary content, and `<aside>` for right rail segments. Everything uses the mono font.
- **Header**: sticky (`position: sticky; top: 0; z-50`), 48px tall with bottom border `border-base`. Contains ASCII brand `[# REGTEST_EXPLORER]`, nav links, search input, and status indicator. We'll use flex with responsive padding (16px mobile, 24px desktop).
- **Global separators**: use border utilities `border-base` for row/column dividers. For three-column layouts we will use CSS grid at desktop (`grid-template-columns: sidebar width + main + right rail`). Column separators implemented via `border-r` on sidebar and `border-l` on right rail.
- **Hover rules**: interactive zones (rows, buttons, nav tabs) swap background to `bg.hover` and lighten borders to `border.hover`. We'll implement using `hover:bg-bg-hover` and `hover:border-border-hover` utilities.

## 3. Page Layouts

- **Dashboard**: structure `AppHeader` + `DashboardBody` using CSS grid.
  - `LeftSidebar`: wallet list + filters, fixed width (plan: 240px desktop). On mobile it stacks above main region.
  - `MainColumn`: contains `StatsRow` (4 `StatCard`s with vertical separators), `RecentBlocksTable` (DataTable variant), and potentially `LatestTxPanel` if spec requires.
  - `RightRail`: houses `NetworkStatusPanel`, `MempoolPanel`, `LatestTxPanel` (if not in main). Each panel is a bordered section with no drop shadows.
- **Block Detail**: same shell + sidebar. `MainColumn` holds `ViewHeader` (title + block badge), `BlockMetaTable` (DetailTable), `TransactionsTable` (DataTable). No right rail per spec.
- **Transaction Detail**: `ViewHeader`, `TxMetaTable`, `InputsOutputsGrid` (two columns on desktop, stacked on mobile). Right rail includes `Script/DecodedPanel`.
- **Wallet Detail**: `ViewHeader`, `WalletStatsRow` (two StatCards), `AddressPanel`, `UTXOsTable` (DataTable). Sidebar remains consistent.

## 4. Component Contracts

1. **AppHeader (TerminalHeader)**
   - Layout: flex row, sticky, 48px height, border bottom. Left brand `[ # REGTEST_EXPLORER ]`, center nav tabs `[DASHBOARD] [BLOCKS] [TX] [MEMPOOL]`, right search input (with `>` prefix) + `CHAIN: REGTEST` label + status dot (6–8px circle). Connection dot pulses (CSS animation) every 3s when we refresh data.
   - Search input uses border-based focus state (switch to `border.hover`). ASCII only (no icons).

2. **LeftSidebar**
   - Section title label `WALLETS`. Contains wallet rows (40px tall, `px-4`). Active row indicated by brighter text + `>` prefix. `border-r border-base` between sidebar and main column. On mobile, transforms into stacked section before main content (documented in responsive plan).

3. **StatCard**
   - Implemented as flex row segments with `border-r border-base`. Each segment `p-4`, label uses `size.label`, value uses `size.title`. Colors adapt (e.g., wallet stats use `status.wallet`). No card background.

4. **DataTable**
   - Table built with semantic elements (`<table>`, `<thead>`, `<tbody>`). Rows `h-10`, `border-b border-base`, `px-4`. Hover adds `bg.hover` + brightens link text. Hash columns truncated w/ ellipses and colored `status.link`. Optional zebra effect via `even:bg-bg-surface/40`.

5. **Badge**
   - `rounded-sm`, `border border-base`, `px-2`, `text-[10px] uppercase`. Transparent background using semantic color (e.g., confirmed uses `status.confirmed` for both border and text). Coupled with `inline-flex` alignment.

6. **DetailTable**
   - Key/Value grid using CSS grid `grid-cols-[128px_1fr]`. Keys right-aligned (`text-right text-muted`), values left-aligned. Each row `min-h-10`, separated by `border-b border-base`. Optional ASCII `|` separators are dropped in favor of consistent borders.

7. **InputsOutputsGrid**
   - Desktop: `grid-cols-2 gap-6`. Each panel reuses DataTable rows with headings `INPUTS` / `OUTPUTS`. Mobile: `grid-cols-1` with stacked panels. We will ensure consistent column headers (index/hash/value/address, etc.).

8. **RightRail Panels**
   - Each panel uses `border border-base rounded-none p-4`. Titles are `size.label`. Content (status metrics, mempool list, decoded script) uses `.text-data`. No drop shadows.

## 5. Interaction & Data Handling

- **Polling**: create a shared hook (later) that triggers fetches every 3000ms. On each poll, connection dot pulses via CSS animation (e.g., toggling a class or using keyframes). No global loading overlay; sections may show placeholders/dashes.
- **Hover/Focus**: interactive elements change background to `bg.hover` and border to `border.hover`. Links underline on hover. Active/clicked states lighten text to near `text.primary`.
- **Truncation**: use CSS `truncate` or custom `hash` component to display first 6 / last 6 chars on mobile. Desktop shows longer segments.
- **Accessibility**: All rows remain `<button>`/`<a>` or clickable `<tr>` with `role="link"` to maintain semantics. No icons; use ASCII indicators (e.g., `>` caret, `[]` for selection).

## 6. Responsive Behavior

- **Mobile (<640)**: Layout stacks header, then the entire sidebar content (WALLETS) above main cards. StatsRow becomes 2×2 grid (`grid-cols-1 sm:grid-cols-2`). Tables convert to cards or keep rows with truncated data; horizontal scroll allowed if necessary. Hash strings truncated to `xxxxxx…yyyyyy`.
- **Tablet (640–1023)**: Sidebar can remain stacked or become a narrow column depending on available width; plan is to keep stacked until desktop to avoid cramped UI.
- **Desktop (≥1024)**: Three-column layout with fixed sidebar (~240px), main column flexible, right rail (~280px). Stats row displays four inline segments.
- **Wide (≥1440)**: Content capped at 1440px max width, centered. Right rail retains width but overall spacing increases to keep density comfortable.

## 7. Implementation Sequencing

1. **Tokens + globals**: configure Tailwind theme, fonts, global CSS background, container max width, and radius rules (rounded-none default, rounded-sm opt-in).
2. **App shell**: create `layout.tsx` with sticky `AppHeader`, placeholder `LeftSidebar` drawer, and grid scaffolding (no data yet).
3. **Primitives**: implement next shared components in order — `ui/Badge`, `ui/Ascii`, `ui/SearchInput`, `ui/Panel`.
4. **Stat row + tables**: build `ui/StatCard`, `ui/DataTable` (with zebra + hover), `ui/DetailTable`.
5. **Dashboard composition**: assemble dashboard grid (sidebar/main/right rail) with placeholder data wiring.
6. **Detail pages**: add Block, Tx, Wallet routes using shared primitives; Tx view includes `InputsOutputsGrid` + right rail panel.
7. **Data + polling**: hook up API clients, implement 3000ms polling helper, drive header status dot animation.
8. **Responsive polish**: finalize drawer behavior, hash truncation, mobile table padding.

## 8. Outstanding Clarifications

All clarifications resolved:

1. **Sidebar mobile behavior**: becomes a drawer on mobile (rather than a stacked section).
2. **Nav tabs**: fixed set `[DASHBOARD] [BLOCKS] [TX] [MEMPOOL]`.
3. **Dashboard right rail**: panels (Network Status, Mempool, Latest Tx) always render, even when data is empty.
4. **Row striping**: enable zebra striping in tables in addition to hover states.
5. **Sidebar content**: just the wallet list for now; no extra filters/search yet.

Once these questions are answered, we can convert this plan into actual components that adhere strictly to the tokens and layout rules described above.
## 9. Component Architecture & Build Plan

### Folder Structure

```
app/
  layout.tsx        # AppShell + globals
  page.tsx          # Dashboard
  block/[height]/page.tsx
  tx/[txid]/page.tsx
  wallet/[name]/page.tsx

components/
  shell/AppHeader.tsx
  shell/LeftSidebar.tsx
  shell/RightRail.tsx
  ui/Ascii.tsx
  ui/Badge.tsx
  ui/StatCard.tsx
  ui/DataTable.tsx
  ui/DetailTable.tsx
  ui/SearchInput.tsx
  ui/Panel.tsx

lib/
  format.ts
  polling.ts

styles/
  globals.css
```

### Shared Primitives

- `Panel`: bordered sections with consistent padding + title row (used for right rail, mempool, etc.).
- `DataTable`: standard row height (40px), zebra + hover, link coloring, border controls.
- `DetailTable`: key/value layout with fixed 128px key column, right-aligned keys.
- `Badge`: variants for confirmed/pending/link/wallet/error.
- `SearchInput`: terminal-style prompt (prefixed `>`), uses border hover interactions.

### Tailwind Mapping

- `fontFamily.mono = ["JetBrains Mono", "IBM Plex Mono", "Roboto Mono", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"]`.
- Extend colors using provided tokens (or map to zinc/emerald/amber/sky/purple/red). We'll define semantic aliases (e.g., `colors: { bg: { base: "#050505", ... } }`).
- Enforce `rounded-none` globally via base styles; allow `rounded-sm` for approved components only.
- `globals.css`: body background `#050505`, font set to mono; optional universal border-radius reset for strictness.

### Build Order

1. Tokens + globals.
2. Header shell + layout scaffolding.
3. Primitives (`Badge`, `Ascii`, `SearchInput`).
4. `StatCard` row.
5. `DataTable` + block row rendering.
6. Dashboard grid (sidebar/main/right rail) with placeholder data.
7. `DetailTable`.
8. Block detail page.
9. Transaction detail (including inputs/outputs grid + right rail panel).
10. Wallet detail page.
