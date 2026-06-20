# New Website Enhancement Guide

> This report maps every feature of the static old website (`网站-旧/`) onto the Next.js new website (`网站/`).
> **Your job:** implement the missing features in the Next.js app. Everything marked 🔴 needs building; ✅ already works.

---

## 1. Architecture Overview

| Layer | Old Site | New Site |
|---|---|---|
| Rendering | Static HTML (39 files) | Next.js 16 App Router (SSR + client components) |
| Styling | Shared `style.css` + per-page `<style>` | Tailwind v4 + `globals.css` CSS variables |
| Data | Hardcoded in HTML/JS | Supabase (Postgres) |
| Auth | None | Cookie-based Supabase Auth |
| Export | Client-side Blob + window.print() | 🔴 Missing entirely |
| Bilingual | `data-lang="zh/en"` CSS toggle | 🔴 Partial hardcoded Chinese strings |
| AI | None (manual corrections) | DeepSeek via OpenAI SDK |

---

## 2. Critical Data Model Gaps

The Supabase schema is too simple. You need additional tables and columns.

### 2.1 🔴 Add `essay_versions` table

The old site tracks **multiple rewrites** of the same essay (V1→V2→V3). Currently the new site only has one `essay` row per submission.

```sql
CREATE TABLE essay_versions (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  essay_id    uuid REFERENCES essays(id) ON DELETE CASCADE,
  version     integer NOT NULL,           -- 1, 2, 3...
  content     text NOT NULL,
  created_at  timestamptz DEFAULT now()
);
```

Each rewrite gets its own correction. Move `corrections.essay_id` to reference `essay_versions.id` instead (or add `version_id`).

### 2.2 🔴 Add a progress/accumulation system

Old site tracks **three categories per student**: expressions (地道表达), grammar errors (语法错误), arguments (写作思路). This is NOT the same as `error_entries` from AI output. These are **manually curated, cross-essay, deduplicated** learning records.

Add these tables:

```sql
CREATE TABLE expressions (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id  uuid REFERENCES profiles(id),
  topic_tag   text,                       -- e.g. "Education / Online Learning"
  title       text NOT NULL,              -- e.g. "缺少自制力"
  wrong_text  text NOT NULL,              -- student's incorrect version
  right_text  text NOT NULL,              -- corrected version
  synonyms    text,                       -- comma-separated alternatives
  example     text,                       -- example sentence
  context     text,                       -- when to use this expression
  created_at  timestamptz DEFAULT now()
);

CREATE TABLE grammar_errors (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id  uuid REFERENCES profiles(id),
  category    text NOT NULL,              -- 'wrong_word' | 'wrong_form' | 'structure' | 'typo'
  wrong_text  text NOT NULL,
  right_text  text NOT NULL,
  note        text,
  repeat_count integer DEFAULT 1,        -- how many versions this error appeared in
  is_fixed    boolean DEFAULT false,      -- marked as corrected in later version?
  created_at  timestamptz DEFAULT now()
);

CREATE TABLE arguments (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id  uuid REFERENCES profiles(id),
  topic       text NOT NULL,              -- e.g. "History / Social Culture"
  stance      text,                       -- 'for' | 'against' | 'student_stance'
  point_zh    text NOT NULL,
  point_en    text,
  created_at  timestamptz DEFAULT now()
);
```

### 2.3 🔴 Add `repeat_count` and `is_fixed` to `error_entries`

The old site tracks whether an error **recurs across versions** (V1✗ V2✗ V3✗). Add:

```sql
ALTER TABLE error_entries ADD COLUMN repeat_count integer DEFAULT 1;
ALTER TABLE error_entries ADD COLUMN is_fixed boolean DEFAULT false;
```

### 2.4 🔴 Add student grouping / labels

Old site has separate zones for "Student A" and "融康 (Rongkang)". The new site's `profiles` table already supports multiple students, but there's no UI to browse per-student. A teacher needs a **student selector page** that shows each student with their essay count, expression count, grammar count, and latest score.

---

## 3. Pages That Need Building / Upgrading

### 3.1 🔴 Student Selector Page (`/students`)

**What old site has:** `student.html` — two student cards, each showing name, avatar, essay count, version count, expression/grammar/argument counts, links to essays, progress, and export.

**What to build:**
- Route: `app/students/page.tsx` (teacher-only)
- Query all students from `profiles WHERE role='student'`
- For each student, aggregate: essay count, total error count, expression count, grammar count, latest score
- Card grid layout (match old site's design: avatar circle, name, stats bar, 3 action links)

### 3.2 🔴 Per-Student Essay List (`/students/[studentId]/essays`)

**What old site has:** `student-essays.html` and `rongkang-essays.html` — separate essay lists per student, showing all versions, scores, dates.

**What to build:**
- Route: `app/students/[studentId]/essays/page.tsx`
- List all essays for this student, grouped by topic
- Each version appears as a separate row with version number and score
- Visual indicators: score color (red <5.0, amber 5.0-5.5, green 6.0+), V1/V2/V3 badges

### 3.3 🔴 Per-Student Progress (`/students/[studentId]/progress`)

**What old site has:** Three separate accumulation pages per student:
- `expressions.html` — searchable expression bank with before/after comparison
- `grammar.html` — 4-category filtered grammar error list with stubborn error markers
- `arguments.html` — topic-organized argument bank

**What to build:**
- Route: `app/students/[studentId]/progress/page.tsx`
- Tab navigation: Expressions | Grammar | Arguments
- **Expressions tab:** Search input, card list. Each card: title, before (red bg) → after (green bg) side-by-side, synonyms row, example sentence row, context row
- **Grammar tab:** Category filter buttons (Wrong Word / Wrong Form / Structure / Typos), search input. Each item: wrong (red) / right (green) / note. Items with `repeat_count > 1` show red left border + "V1✗V2✗" badge. Items with `is_fixed=true` show green "已改正" tag.
- **Arguments tab:** Grouped by topic, tag badges (for/against/stance), list items

### 3.4 🔴 Essay Detail — Multi-Version Support (`/essays/[id]`)

**What old site has:** `001s-online-courses-student/index.html` — score timeline (V1→V2→V3), each version with date and score, overall assessment, model essay.

**What to change:**
- If essay has multiple versions, render a **score timeline** at top: horizontal V1 → V2 → V3 cards with scores, color-coded
- Below the timeline: tabs or accordion for each version's original essay
- Each version can have its own correction (check `corrections` joined via `essay_versions`)

### 3.5 🔴 Correction View — Upgrade from Raw JSON to Structured Display

**What old site has:** `correction.html` — per-paragraph fold with:
- Original paragraph text with `<span class="err">` red-wavy-underline inline markup
- Error table: # | ❌ Student | ✅ Correct | 💡 Note — bilingual zh/en
- Overall comment (blue-tinted card)
- Improvements grid (2-column cards with colored top-bars)
- V1→V2→V3 progress comparison cards

**What to change in `CorrectionView`:**
- The current component already renders paragraphs and error tables from JSON. Verify it handles:
  - Inline error markers on original text (not just the table)
  - Bilingual note display
  - Error count per paragraph
- Add: **stubborn error tracking** — if the same error appeared in a previous version, show a red "V1✗ V2✗" badge

### 3.6 🔴 Improve / Checklist Page (`/essays/[id]/improve`)

**What old site has:** `improve.html` — corrected version (green bg), V1→V2→V3 progress comparison (fixed errors list + stubborn errors list), V4 proofreading checklist (5 concrete steps).

**What to build:**
- Route or tab within essay detail
- Show the latest correction's `improvements` array
- Generate a **proofreading checklist** based on recurring errors:
  - Search for " l " → change to " I " (if I/l confusion detected)
  - Search for "although" → verify comma+main clause (if although fragment detected)
  - Search for "," → verify space after each comma
  - Remove redundant expressions (if redundancy detected)
  - Read aloud for repeated/wordy phrases

### 3.7 🔴 Export Page (`/export` or `/students/[id]/export`)

**What old site has:** `export.html` — checkbox grid (Essays / Corrections / Model / Expressions / Grammar / Checklist), live preview, HTML download button, PDF print button.

**What to build:**
- Route: `app/students/[studentId]/export/page.tsx` (or `/export` with student selector)
- Checkboxes for: essay originals, corrections, model essays, expressions, grammar errors, checklist
- Live preview panel (renders selected content)
- **HTML download:** server action that generates a full self-contained HTML file with inline CSS, all selected content
- **PDF:** generate HTML, open in new window, auto-trigger `window.print()` (browser's "Save as PDF")
- The generated HTML must be standalone — no external CSS/JS dependencies. All styles inline.

---

## 4. Data That Must Be Seeded

The old site has extensive manually-curated data. For the new site to be useful, you must seed:

### 4.1 Expressions Bank (10 entries for Student A, 5 for Rongkang)

Reference: `网站-旧/student-progress/expressions.html` (JS `EXPR` array) and `網站-舊/rongkang-progress/expressions.html`

Each expression entry structure:
```json
{
  "student_id": "<uuid>",
  "topic_tag": "Education / Online Learning",
  "title": "缺少自制力",
  "wrong_text": "have luck of self-discipline",
  "right_text": "lack self-discipline",
  "synonyms": "struggle with self-control / have poor self-regulation",
  "example": "Many young learners lack the self-discipline required for independent study at home.",
  "context": "讨论在线教育缺点、远程办公挑战"
}
```

### 4.2 Grammar Error Bank (49 entries for Student A, 16 for Rongkang)

Reference: `网站-旧/student-progress/grammar.html` and `網站-舊/rongkang-progress/grammar.html`

Categories: `wrong_word` (19+5), `wrong_form` (15+4), `structure` (8+4), `typo` (7+3)

Each entry:
```json
{
  "student_id": "<uuid>",
  "category": "typo",
  "wrong_text": "l firmly believe",
  "right_text": "I firmly believe",
  "note": "I不是l！三版全在犯",
  "repeat_count": 3,
  "is_fixed": false
}
```

### 4.3 Arguments Bank

Reference: `网站-旧/student-progress/arguments.html` and `網站-舊/rongkang-progress/arguments.html`

Topic-organized with stance tags (`for`/`against`/`student_stance`).

---

## 5. UI Patterns to Replicate

### 5.1 Score Display
- Round score circle: 56-88px, border 3px, centered number
- Color-coded: red (<5.0), amber (5.0-5.5), green (6.0+)
- With range text below: "范围 5.5 – 6.0"

### 5.2 Version Timeline
- Horizontal: V1 card → arrow → V2 card → arrow → V3 card
- Each card: version label, large score number, date
- Card border matches score color

### 5.3 Correction Error Table
- 4 columns: # | ❌ Student's version (red text) | ✅ Correct version (green text) | 💡 Note
- Alternating row backgrounds optional
- Compact on mobile

### 5.4 Progress Cards
- Grid of cards with icon, label, and count
- Icons: star (expressions), ruler (grammar), list (arguments)

### 5.5 Stubborn Error Markers
- Red left border on error row
- Red badge: "V1✗ V2✗ V3✗ 三次！"
- Green badge: "已改正 ✅"

### 5.6 Bilingual (zh/en) Toggle
- `data-lang` attribute on `<html>`
- `.zh` elements: `display:none` by default, shown when `[data-lang="zh"]`
- `.en` elements: `display:none` by default, shown when `[data-lang="en"]`
- Toggle button in nav switches attribute + persists to localStorage

---

## 6. Implementation Priority

| Priority | Feature | Effort | Impact |
|---|---|---|---|
| **P0** | `essay_versions` table + multi-version tracking | Medium | Core differentiator |
| **P0** | Upgrade `CorrectionView` with structured display | Medium | Makes AI output usable |
| **P1** | Student selector (`/students`) | Small | Teacher navigation |
| **P1** | Per-student essay list with version grouping | Medium | Essay management |
| **P1** | Expressions/Grammar/Arguments tables + seed data | Large | Learning accumulation |
| **P1** | Per-student progress page (3 tabs) | Large | Core student value |
| **P2** | Improve/Checklist page | Small | Student guidance |
| **P2** | Export (HTML + PDF) | Medium | Sharing with students |
| **P2** | Stubborn error tracking across versions | Medium | Progress visibility |
| **P3** | Bilingual zh/en toggle (full site) | Large | Accessibility |
| **P3** | Deduplication logic for grammar errors | Medium | Data quality |

---

## 7. Key Code References

### Old site files to study for design/UX:
- `网站-旧/student.html` — student selector layout
- `网站-旧/001s-online-courses-student/correction.html` — full 3-version correction (largest file, most complex)
- `网站-旧/001s-online-courses-student/improve.html` — V4 checklist pattern
- `网站-旧/student-progress/expressions.html` — searchable expression bank with segmented marks
- `网站-旧/student-progress/grammar.html` — filtered grammar with repeat markers
- `网站-旧/export.html` — export with DATA object and checkbox selectors
- `网站-旧/style.css` — CSS variables and component classes

### New site files to modify:
- `app/layout.tsx` — add student selector nav link
- `app/essays/[id]/page.tsx` — `CorrectionView` component lives here
- `app/corrections/[essayId]/page.tsx` — teacher review workflow
- `app/progress/page.tsx` — currently shows raw error_entries; needs upgrade
- `app/actions/corrections.ts` — `runCorrection()` needs to handle versions
- `lib/ai.ts` — `CORRECTION_PROMPT` may need updating for multi-version context
- `lib/supabase/server.ts` — existing auth helpers, reuse as-is

---

## 8. Things NOT to Change

- **Auth system** — works fine, use as-is
- **AI integration** (`lib/ai.ts`) — the DeepSeek prompt and JSON parsing work correctly
- **Topic management** (`/topics`) — complete, no changes needed
- **Essay submission flow** — works, just add version tracking
- **CSS variable system** (`globals.css`) — dark/light mode is solid, extend with new tokens if needed
- **Nav component** (`components/Nav.tsx`) — keep, add student list link for teachers
