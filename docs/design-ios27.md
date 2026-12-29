# iOS 27 (Liquid Glass) Design Guide for yacd

This document is the visual and structural specification for the `iphone` (**iOS 27**) skin in `yacd`. Every decision follows Apple's iOS 26 / iOS 27 Human Interface Guidelines (Liquid Glass).

## 1. Core Architectural Law: Content vs. Liquid Glass

Never treat Liquid Glass as a generic "blur everything" theme. Apple's strict layering model has two distinct planes:

1. **Content Plane (Opaque, Crisp, Legible)**
   - Canvas: `#F2F2F7` (Light) / `#000000` true OLED (Dark).
   - Grouped cards / widgets / settings lists: `#FFFFFF` (Light) / `#1C1C1E` (Dark).
   - Nested secondary surfaces (fields, chips, tracks): `#E5E5EA` / `#F2F2F7` (Light) / `#2C2C2E` (Dark).
   - Hairline separators: `0.5px` / `1px` `rgba(60, 60, 67, 0.14)` (Light) / `rgba(84, 84, 88, 0.42)` (Dark).
   - **Rule:** Data cards, charts, connection rows, and settings groups stay crisp and solid — never murky translucent gray.

2. **Navigation & Floating Controls Plane (Liquid Glass)**
   - Applies ONLY to floating chrome above scrolling content:
     - Mobile floating bottom **Tab Bar**
     - Mobile floating top utility pills (backend status pill + circular theme button)
     - Floating circular toolbar buttons and sticky search capsules
     - Desktop/iPadOS **floating inset Sidebar**
     - Popovers, menus, and modals
   - **Rule:** Never stack glass directly on top of glass.
   - **Optical Liquid Glass Recipe:**
     - **Light glass:** `background: linear-gradient(180deg, rgba(255, 255, 255, 0.78) 0%, rgba(248, 248, 252, 0.62) 100%)`, `backdrop-filter: blur(28px) saturate(200%)`, `border: 0.5px solid rgba(255, 255, 255, 0.85)`, `box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.95), inset 0 -0.5px 1px rgba(0, 0, 0, 0.06), 0 10px 28px rgba(0, 0, 0, 0.10), 0 2px 6px rgba(0, 0, 0, 0.05)`.
     - **Dark glass:** `background: linear-gradient(180deg, rgba(50, 50, 56, 0.68) 0%, rgba(28, 28, 32, 0.60) 100%)`, `backdrop-filter: blur(28px) saturate(200%)`, `border: 0.5px solid rgba(255, 255, 255, 0.16)`, `box-shadow: inset 0 1px 0.5px rgba(255, 255, 255, 0.24), inset 0 -0.5px 1px rgba(0, 0, 0, 0.35), 0 12px 32px rgba(0, 0, 0, 0.48)`.
     - **Active Glass Lens** (sliding pill inside the floating Tab Bar):
       - Light: `rgba(255, 255, 255, 0.92)` with subtle rim shadow `0 2px 8px rgba(0, 0, 0, 0.08), inset 0 1px 0 #fff`.
       - Dark: `rgba(255, 255, 255, 0.16)` with subtle specular edge `inset 0 1px 0 rgba(255, 255, 255, 0.26), 0 2px 8px rgba(0, 0, 0, 0.25)`.

## 2. Apple System Palette

| Role | Light | Dark |
| --- | --- | --- |
| System Blue (primary tint) | `#007AFF` | `#0A84FF` |
| System Green (switches, online, low latency) | `#34C759` | `#30D158` |
| System Orange (warn, medium latency) | `#FF9500` | `#FF9F0A` |
| System Red (destructive, error, high latency) | `#FF3B30` | `#FF453A` |
| System Purple (UDP) | `#AF52DE` | `#BF5AF2` |
| Label Primary | `#000000` | `#FFFFFF` |
| Label Secondary | `#3C3C43` (60%) / `#636366` | `#EBEBF5` (60%) / `#98989D` |
| Label Tertiary | `#8E8E93` | `#8E8E93` |

## 3. Concentric Geometry & Typography

- **Fonts:** `-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', system-ui, sans-serif` and `'SF Mono', ui-monospace, Menlo, monospace`.
- **Optical Tracking:**
  - Large Title (`32px–34px`, weight `700`): `letter-spacing: -0.028em`, `line-height: 1.1`.
  - Widget KPI numerals (`28px–32px`, weight `700`): `font-variant-numeric: tabular-nums`, `letter-spacing: -0.03em`.
  - Section headers (Apple Settings style): `12px–13px`, `font-weight: 500`, uppercase muted, subtle tracking `0.02em`.
- **Concentric Radii:**
  - Floating Tab Bar & Search Bar & Primary/Tinted Buttons: `9999px` (true Apple capsules).
  - Circular icon buttons: `9999px` (`36px`–`40px`).
  - Content cards & iOS widgets & grouped settings lists: `22px`–`24px`.
  - Inner tiles / inputs / proxy nodes inside cards: `14px` (concentric with outer `22px`–`24px` minus `8px`–`10px` padding).
  - Floating iPadOS sidebar: `26px` with `12px` outer margin from viewport edge.

## 4. Screen-by-Screen Composition Rules

### Navigation Chrome (`IphoneShell.tsx`)
- **iPhone (`<= 768px`):**
  - Top bar: minimal floating Liquid Glass row (`px-4 pt-[max(10px,env(safe-area-inset-top))] pb-2`) with a compact glass backend status pill on the left (status dot + compact backend host) and a circular Liquid Glass theme switcher on the right. No heavy opaque banner!
  - Bottom Tab Bar: floating Liquid Glass capsule pinned `bottom: max(12px, env(safe-area-inset-bottom))`, `mx-3.5`, height `62px`, 6 evenly spaced tabs with crisp `20px` stroke icons + `10px` semibold SF Pro labels, sliding Liquid Glass active lens behind the current tab, active icon/label in iOS System Blue.
  - Content scroll container has `pb-[calc(94px+env(safe-area-inset-bottom))]` so content never hides behind the dock.
- **iPadOS / Desktop (`> 768px`):**
  - Floating Liquid Glass Sidebar (`w-[228px]`, `m-3 rounded-[26px]`): sits as a floating translucent glass panel over the canvas (Apple iPadOS 26/27 Split View style), with compact header (`yacd` + core version pill), rounded-`14px` navigation rows with sliding translucent pill highlight, and clean footer controls (`BackendSwitcher` + `ThemeSwitcher`).

### Overview (`/#/home`)
- **Mobile (`<= 768px`) iOS Widget Layout:**
  - Large Title `Overview` (`34px` bold) cleanly aligned at left.
  - **2-column compact widget row** for `Download Total` and `Upload Total` side-by-side (`grid-cols-2 gap-3`), with concise typography so they look like authentic iOS Small Widgets (NOT tall full-width bricks!).
  - Compact horizontal `Active Connections` card spanning full width (`col-span-2`, single crisp row or tight 2-line widget with TCP/UDP pills).
  - `Realtime Traffic` widget (`24px` radius, clean compact header + chart visible right above the fold on `390×844`!).
  - `Memory Usage` widget (`24px` radius, clean iOS inset-divider footer rows for Peak & Rules).
- **Desktop / iPad:** Balanced 3-column widget grid (`24px` corners, crisp hairline borders, generous whitespace, zero heavy black shadows).

### Proxies (`/#/proxies`)
- Sticky frosted top bar (`yacd-page-header`) with iOS Large/Inline Title, **capsule Liquid Glass search field**, **circular glass action buttons**, and **pill Segmented Control** (`Groups` / `Providers` and `All` / `Policy` / `Node`).
- Proxy group cards: `22px` grouped widgets with crisp latency pills, clean node grid chips (`14px` concentric radius), active node highlighted with soft iOS blue tint (`rgba(0,122,255,0.12)` light / `rgba(10,132,255,0.20)` dark) and crisp blue ring.

### Config / Settings (`/#/configs`)
- **Authentic Apple Settings Inset Grouped style:**
  - Cards feel like iOS `ListStyle.insetGrouped` (`22px`–`24px` radius, clean grouped layout).
  - **UISwitch:** authentic `51px × 31px` iOS toggle, **System Green (`#34C759` / `#30D158`)** when checked, `27px` white circle thumb with Apple elevation shadow.
  - **Action buttons** (`Reload config file`, `Flush fake-ip data`, `Switch backend`): iOS **Tinted Capsule Buttons** (`rounded-full`, soft tinted blue fill + iOS blue semibold text, borderless, crisp press feedback `scale(0.97)`).
  - **Inputs & Selects:** `14px` concentric radius, soft grouped tertiary fill (`#E5E5EA` / `#2C2C2E`), no clunky dark borders at rest, soft iOS blue ring on focus.

### Connections, Rules, Logs
- Sticky translucent header with capsule search & circular glass icon buttons.
- Clean grouped cards/rows with hairline inset dividers, soft tinted pill badges, zero harsh square boxes.

## 5. Strict Scope & Quality Bar

- All styling overrides MUST stay strictly scoped under `:root[data-skin='iphone']` (plus `IphoneShell.tsx`), preserving `graphite-lavender`, `mac`, and `openwrt` untouched.
- Semantic class hooks (`yacd-*`) may be added to shared components where needed for clean layout control.
- Zero horizontal overflow at `390px`, `768px`, and `1440px`.
- High readability contrast in BOTH Dark and Light modes (WCAG AA+).
- Visually verify every major screen (`Overview`, `Proxies`, `Config`) in both Dark and Light modes at `390×844` and `1440×900` using headless Chrome and inspect every screenshot before finishing.
