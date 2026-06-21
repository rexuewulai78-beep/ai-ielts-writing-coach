# IELTS Writing Correction — Design Specification

> Extracted from the original static website. Every component, spacing, color, and
> interaction pattern is defined here. All new pages must follow this spec exactly.

---

## 1. Design Tokens (CSS Variables)

### 1.1 Colors — Light

| Token | Value | Usage |
|---|---|---|
| `--bg` | `#f8f8f6` | Page background (warm off-white) |
| `--card` | `#ffffff` | Card/section surface |
| `--text` | `#1a1a1a` | Primary text |
| `--text-secondary` | `#6b6b6b` | Secondary text, labels |
| `--text-tertiary` | `#9d9d9a` | Muted text, placeholders, meta |
| `--blue` | `#2563eb` | Brand, links, primary actions |
| `--blue-light` | `#eff6ff` | Blue tinted backgrounds |
| `--blue-border` | `#bfdbfe` | Blue borders |
| `--red` | `#dc2626` | Errors, danger |
| `--red-light` | `#fef2f2` | Error backgrounds |
| `--green` | `#16a34a` | Success, corrections |
| `--green-light` | `#f0fdf4` | Success backgrounds |
| `--green-border` | `#bbf7d0` | Green borders |
| `--amber` | `#d97706` | Warning, mid-range |
| `--amber-light` | `#fffbeb` | Warning backgrounds |
| `--border` | `#e5e5e2` | Card borders, dividers |
| `--table-stripe` | `#fafaf9` | Alternating table row bg |
| `--nav-bg` | `rgba(255,255,255,0.82)` | Sticky nav background |

### 1.2 Colors — Dark (when `prefers-color-scheme: dark`)

| Token | Value |
|---|---|
| `--bg` | `#1a1a1a` |
| `--card` | `#262626` |
| `--text` | `#e5e5e5` |
| `--text-secondary` | `#a3a3a3` |
| `--text-tertiary` | `#737373` |
| `--blue` | `#60a5fa` |
| `--blue-light` | `#1e3a5f` |
| `--red` | `#f87171` |
| `--red-light` | `#3b1a1a` |
| `--green` | `#4ade80` |
| `--green-light` | `#1a3b1e` |
| `--amber` | `#fbbf24` |
| `--amber-light` | `#3b2e0a` |
| `--border` | `#333333` |
| `--nav-bg` | `rgba(38,38,38,0.85)` |

### 1.3 Spacing & Shape

| Token | Value | Usage |
|---|---|---|
| `--radius` | `16px` | Cards, sections, modals |
| `--radius-sm` | `10px` | Inputs, buttons, small cards |
| `--shadow` | `0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.06)` | Default card elevation |
| `--shadow-md` | `0 4px 6px rgba(0,0,0,0.04), 0 2px 4px rgba(0,0,0,0.06)` | Hover elevation |
| Page max-width | `1100px` | All content areas |
| Main padding | `48px 40px 80px` | Top / sides / bottom |
| Section padding | `40px` | Inside section cards |
| Nav height | `48px` | Sticky top bar |
| Footer padding | `40px 24px` | Centered, muted |

### 1.4 Typography

| Element | Font | Size | Weight | Spacing |
|---|---|---|---|---|
| Body | `-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter', 'Segoe UI', sans-serif` | inherit | 400 | `line-height: 1.7` |
| Page title (h1) | inherit | `20px` | `700` | `letter-spacing: -0.3px` |
| Section heading (h2) | inherit | `20px` | `700` | `letter-spacing: -0.3px` |
| Card title | inherit | `16px` | `600` | `letter-spacing: -0.2px` |
| Meta / secondary | inherit | `13px` | `400` | — |
| Small / tertiary | inherit | `12px` | `400` | — |
| Brand (nav) | inherit | `15px` | `700` | `letter-spacing: -0.2px` |
| Nav links | inherit | `14px` | `500` | — |
| Hero title | inherit | `28px` | `700` | `letter-spacing: -0.5px` |
| Score number | inherit | `28px` | `700` | `letter-spacing: -0.5px` |

### 1.5 Transitions

All color/background/border transitions: `0.3s`
All shadow/transform transitions: `0.15s`
Hover lift: `transform: translateY(-2px)` or `translateY(-1px)` for rows

---

## 2. Component Patterns

### 2.1 Section Card

Every content block is a section card.

```css
background: var(--card);
border-radius: var(--radius);
padding: 40px;
margin-bottom: 24px;
box-shadow: var(--shadow);
border: 1px solid var(--border);
```

**Never use bare divs for content.** Always wrap in a section card or a row card.

### 2.2 Nav Bar

- Glass morphism: `background: var(--nav-bg)` + `backdrop-filter: saturate(180%) blur(20px)`
- Sticky at top, `z-index: 100`
- Height: `48px`
- Inner: `max-width: 1100px`, flex row, `gap: 28px`
- Brand link: `color: var(--blue)`, bold, `15px`
- Nav links: `color: var(--text-secondary)`, hover → `var(--text)`
- Active nav link: `color: var(--text)`
- Theme/lang toggles: small bordered buttons, right-aligned

### 2.3 Sub Nav (Tab Bar)

For pages with sub-sections (e.g. progress tabs):
- Sticky at `top: 48px` (below main nav)
- Same glass morphism
- Height: `40px`
- Links: `color: var(--text-tertiary)`, `font-size: 13px`
- Active tab: `color: var(--blue)`, `font-weight: 600`

### 2.4 Essay Row (List Item)

```
┌──────────────────────────────────────────────┐
│ 001 │ Essay Title                    │ 5.5  │
│     │ 2024.01.15 · 待批改            │ /9   │
└──────────────────────────────────────────────┘
```

- Padding: `20px 24px`, `gap: 20px`
- Border-radius: `var(--radius-sm)`
- Hover: `shadow-md` + `translateY(-1px)`
- Number column: `min-width: 36px`, tertiary color
- Score: `22px`, bold, blue, right-aligned

### 2.5 Error Table

```css
table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}
th {
  padding: 10px 20px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.5px;
  color: var(--text-secondary);
  background: var(--table-stripe);
  border-bottom: 1px solid var(--border);
}
td {
  padding: 10px 20px;
  border-bottom: 1px solid var(--border);
}
```

Column widths:
- Number column: `32px`, centered, tertiary
- Wrong column: left, red text, `font-weight: 500`
- Right column: left, green text, `font-weight: 500`
- Note column: left, secondary text

### 2.6 Paragraph Correction Card

```
┌──────────────────────────────────┐
│ ● 开头段                          │ ← para-label
├──────────────────────────────────┤
│ Original text here...             │ ← para-text
├──────────────────────────────────┤
│ # │ ❌ Wrong │ ✅ Right │ 💡 Note │ ← err-table
├──┼──────────┼──────────┼─────────┤
│ 1 │  ...     │  ...     │  ...    │
└──┴──────────┴──────────┴─────────┘
```

- Para-label: `12px`, bold, `letter-spacing: 0.5px`, `padding: 14px 20px`, bg stripe
- Para-text: `15px`, `line-height: 2`, `padding: 20px 24px`
- Dot indicator: `8px` circle, color-coded (blue/green/red/amber)

### 2.7 Improvement Cards

```
┌─────────────────────────┐
│ ████████████████████████ │ ← colored top bar (3px)
│ [icon]                   │
│ Area Title               │
│ Description text         │
│ ┌─────────────────────┐  │
│ │ wrong → right        │  │ ← example box
│ └─────────────────────┘  │
└─────────────────────────┘
```

- 2-column grid, `gap: 20px`
- Top bar: `position: absolute`, `height: 3px`, red or amber
- Icon box: `36px`, `border-radius: var(--radius-sm)`
- Example: `background: var(--bg)`, `border-radius: 8px`, `padding: 12px 16px`

### 2.8 Score Ring

```
  ┌──────┐
  │ 5.5  │   ← circle, border 3px blue
  └──────┘
```

- `width: 88px; height: 88px` (large) or `56px` (small) or `44px` (inline)
- `border-radius: 50%`
- `border: 3px solid var(--blue)`
- `background: var(--bg)`
- Score color varies: blue (default), red (<5.0), amber (5.0-5.5), green (6.0+)

### 2.9 Status Badges

```css
display: inline-block;
padding: 2px 10px;
border-radius: 100px;
font-size: 11px;
font-weight: 600;
```

Colors:
- 待批改: amber bg + amber text
- 批改中: blue bg + blue text
- 审核中: purple bg + purple text
- 已发布: green bg + green text

### 2.10 Back Link

```css
display: inline-flex; align-items: center; gap: 6px;
color: var(--text-secondary);
font-size: 14px; font-weight: 500;
margin-bottom: 24px;
```

SVG chevron-left, 16px. Hover → `var(--text)`.

### 2.11 Empty State

```
        [ large faded icon ]
        Message text
```

- `text-align: center; padding: 60px 24px;`
- Icon: SVG, `opacity: 0.4`, `margin-bottom: 16px`
- Text: `font-size: 15px`, `color: var(--text-tertiary)`

### 2.12 Landing Card (homepage CTA)

```
┌─────────────────────────┐
│      [icon 44px]        │
│    Title (17px bold)    │
│  Hint (12px tertiary)   │
└─────────────────────────┘
```

- `padding: 32px 48px`, `min-width: 200px`
- Icon background: blue-light or green-light, `44px`, `border-radius: 12px`
- Hover: `shadow-md` + `translateY(-2px)`

### 2.13 Dashboard Card (Icon + Text + Arrow)

```
┌──────────────────────────────────────┐
│ [icon 40px]  Title           →       │
│              Subtitle                 │
└──────────────────────────────────────┘
```

- Icon box: `40px`, `border-radius: 12px`, blue-light bg
- Title: `16px`, `font-weight: 600`, `letter-spacing: -0.2px`
- Subtitle: `13px`, `color: var(--text-tertiary)`

---

## 3. Iconography

**ZERO emoji.** Every icon is an inline SVG.

### Standard icon sizes:
- Small: `16px` (chevrons, inline)
- Medium: `20px` (card icons)
- Large: `24px` (standalone)
- Empty state: `36px` (faded, `opacity: 0.3`)

### SVG attributes (always):
```html
<svg width="20" height="20" viewBox="0 0 24 24" fill="none"
     stroke="currentColor" stroke-width="2" stroke-linecap="round"
     stroke-linejoin="round">
```

### Required icons:

| Name | Usage | Lucide equivalent |
|---|---|---|
| edit | Essay writing | `pen-line` |
| doc | Documents/files | `file-text` |
| book | Model essays | `book-open` |
| star | Expressions | `activity` (polyline) |
| list | Arguments | `list` |
| users | Students | `users` |
| clock | Pending/waiting | `clock` |
| search | Search | `search` |
| clipboard | Topics | `clipboard` |
| chart | Progress/stats | `bar-chart-2` |
| puzzle | Logic points | `grid` |
| type | Grammar/typos | `type` |
| message | Other notes | `message-square` |
| plus | Add/create | `plus` |
| lock | Auth wall | `lock` |
| check | Success/correct | `check` |
| x-mark | Error/wrong | `x` |
| chevron-right | Navigation | `chevron-right` |
| chevron-left | Back links | `chevron-left` |
| arrow-circle | Empty state | `clock` variant |

---

## 4. Page Layout Rules

1. Every page wraps content in `<main style="max-width:1100px;margin:0 auto;padding:48px 40px 80px">`
2. Use `<section>` or equivalent card divs — never bare content
3. Back links always at top, with chevron-left SVG
4. Page title: `20px`, bold, `letter-spacing: -0.3px`
5. Page subtitle: `13px`, `var(--text-secondary)`
6. Footer: `text-align: center`, `padding: 40px 24px`, tertiary, `13px`

---

## 5. Interaction Rules

- All clickable cards: `cursor: pointer`, hover lifts (`-1px` or `-2px`)
- All links: `transition: color 0.15s`
- Nav active state: `color: var(--text)` (not bold)
- Tab active state: `color: var(--blue)`, `font-weight: 600`
- Buttons: `border-radius: var(--radius-sm)`, blue bg, white text
- Form inputs: `border-radius: var(--radius-sm)`, border color, focus → blue border
