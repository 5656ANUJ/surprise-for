# Pratiksha's Birthday Experience — Implementation Plan

A dreamy, mobile-first yet desktop-expansive interactive birthday web experience crafted exclusively for Pratiksha, featuring a soft editorial silk aesthetic with rose-gold foil accents, synthesized music-box audio, heartfelt swipeable message decks, and four interactive foodie and keepsake activities.

## User Review & Critical Decisions

> [!IMPORTANT]
> All Phase 1 preferences are confirmed below. Please review this plan and click **Proceed** to begin implementation, or request any adjustments first.

- **Visual Mood**: Soft editorial silk canvas (`#FFF8FA` blush silk and `#F4EFFA` soft lavender mist) paired with warm rose-gold foil borders (`#C98A82`), deep plum-ink typography (`#361F2B`), and zero settings or customization clutter anywhere in the UI.
- **Secret Wish Delivery**: When Pratiksha seals a birthday wish, it is silently sent in the background to `https://formsubmit.co/ajax/dekateanuj65@gmail.com` through a server-side API route, with **zero visible email address, no `mailto:` link, and no mention of external delivery** anywhere in the interface.
- **Downloadable Wish Card**: Each sealed wish renders an **ornate rose-gold keepsake card with a "Pratiksha" header**, accompanied by a **"Download Wish Card"** button that exports a crisp high-DPI PNG image directly to her device.
- **Web Audio Soundscape**: Unlocking starts a gentle synthesized Web Audio music-box *"Happy Birthday"* melody (toggleable via a compact Music On/Off button in the top bar) paired with soft pop, chime, and sparkle sound effects across balloons, card swipes, wheel spins, and cake candles.

---

## 1. Overview & Core Concept

- **What It Does**: Guides Pratiksha through an intimate, multi-stage birthday journey—beginning with a birthdate passcode lock (`04 / 12 / 2006`), unfolding into a floating pastel balloon & music-box reveal, continuing through two curated 5-card swipeable decks separated by a mindful headspace check-in, and culminating in a 4-tab Activities & Foodie Mini-Games Hub.
- **Target Audience / Persona**: Designed personally for **Pratiksha** on both mobile touchscreens (`375px–430px`) and desktop viewports (`1440px`), optimized for relaxed one-handed swiping, tapping, and playful mini-games.
- **Key Value**: Balances emotional warmth and mindful boundaries (via the headspace check-in before reading the honest friend's note) with lighthearted joy (foodie mini-games, spinning treat vouchers, and downloadable birthday wish keepsakes).

---

## 2. User Experience & Visual Design

### Key User Flows
1. **Secret Passcode Lock Screen (`A Secret Surprise for Pratiksha`)**:
   - Displays 8 formatted passcode slots (`DD / MM / YYYY`) with rose-gold hairline framing, an ergonomic touch numeric keypad (`0–9`, Clear, Backspace), and full physical keyboard digit/Backspace support.
   - Entering `04122006` immediately unlocks the celebration; any incorrect 8-digit sequence triggers a gentle horizontal shake animation and clears the slots.
2. **Unlock Reveal: Music-Box & Floating Balloons**:
   - Immediately starts the synthesized Web Audio music-box *"Happy Birthday"* loop (controllable via a single Music On/Off action in the header) and launches gentle floating pastel balloons across the backdrop that pop into confetti bursts with soft pop SFX when tapped.
3. **Heartfelt Birthday Message Deck (5 Swipeable Cards)**:
   - Displays the exact 5 birthday message cards in order. Supports smooth touch/mouse horizontal drag swiping as well as Previous/Next buttons and progress dots.
4. **Calm Headspace Check-In & Friend's Honest Note**:
   - After Card 5, presents a calm check-in card asking her to read the next section only when in a good, calm state of mind with no heavy emotions.
   - **"I'm in a Good State — Read Note"** opens the 5-card swipeable *"A Friend's Honest Note"* deck with the exact 5 cards in order, ending with a button to enter the Activities Hub.
   - **"Skip to Games & Wish for Now"** transitions directly to the Activities & Foodie Mini-Games Hub (while allowing her to revisit the note/messages gently if she chooses).
5. **Activities & Foodie Mini-Games Hub (4 Tabs)**:
   - **Tab 1 — Birthday Wish**: Vibe selector (`Self-Love`, `Career / Goal`, `Foodie Treat`, `Peace of Mind`), quick inspiration chips, wish textarea, and **"Seal My Birthday Wish"** CTA. Sealing triggers confetti, saves the wish to `localStorage` under *"My Sealed Wishes"*, silently dispatches the wish/vibe/timestamp in the background, and displays the ornate rose-gold keepsake card with a **"Download Wish Card"** PNG export button.
   - **Tab 2 — Panipuri Catcher**: 30-second arcade game where she slides a serving plate (via touch/mouse drag, Left/Right buttons, or arrow keys) to catch Panipuri (`+2`), Momos (`+1`), Chocolates (`+1`), and Manchurian (`+1`) while dodging burnt chilies (`-1`).
   - **Tab 3 — Treat Spinner**: 6-segment pastel prize wheel (*Unlimited Panipuri*, *Steaming Momos Feast*, *Luxury Chocolates Box*, *Crispy Manchurian Bowl*, *Self-Care & Shopping Day*, *Main Character Energy*) with smooth deceleration physics and a redeemable treat voucher reveal.
   - **Tab 4 — Make a Wish Cake**: Layered pastel birthday cake with 5 flickering, glowing candles. Tapping each candle extinguishes the flame with rising smoke puffs and a soft chime; blowing out all 5 triggers full-screen confetti and a celebratory message (with a relight option).

### Visual Identity & Theme
- **Aesthetic Direction**: Soft editorial silk with rose-gold foil accents—airy whitespace, subtle silk radial gradients, double hairline rose-gold frames on keepsake cards, and delicate organic motion without generic neon glow, pill clutter, or bulky nested boxes.
- **Color Palette & Mood (60-30-10 Budget)**:
  - *60% Dominant Neutral Silk Canvas*: Warm ivory-blush (`#FFF8FA`) transitioning softly into pale lavender mist (`#F6F1FC`).
  - *30% Structural Surfaces*: Frosted pearl-silk cards (`#FFFFFF/88`), soft blush tint (`#FCECF1`), and crisp rose-gold hairline borders (`rgba(191, 126, 118, 0.28)`).
  - *10% Accent Budget*: Deep rose-gold (`#B86B70`) and plum-berry (`#6E3552`) for primary CTAs and active tabs; warm plum-ink (`#351E2B`) and muted mauve (`#755968`) for WCAG AA body legibility.
- **Typography & Hierarchy**:
  - *Display Serif*: `Playfair Display` (balanced headlines `text-wrap: balance`, ornate keepsake headers, deck titles).
  - *Body & Interactive UI*: `Plus Jakarta Sans` (15px–16px body prose, `tabular-nums` for game scores, countdown timers, and timestamps; single-line `whitespace-nowrap` controls).
- **Layout, Touch Ergonomics & Motion**:
  - Mobile-first touch targets ($\ge 44 \times 44\text{px}$ for keypad keys, card nav, and game controls) with a compact sticky header ($\le 15\%$ mobile height) featuring only the brand mark, stage indicator/navigation, and Music On/Off toggle—no extra settings or customize icons.
  - Expands gracefully on desktop viewports (`max-w-5xl` / `max-w-6xl` balanced layouts) so cards, the keepsake archive, and mini-game arenas feel spacious rather than trapped in a narrow strip.
  - Smooth GPU-composited animations (`transform`, `opacity`) via `motion/react` and custom canvas particle/confetti loops respecting `prefers-reduced-motion`.

---

## 3. Key Product Decisions & Trade-Offs

- **Server-Side Proxy Route for Secret Wish Delivery**:
  - *Chosen Approach*: Client submits the sealed wish to an internal Next.js API route, which forwards the JSON payload (`wish`, `vibe`, `timestamp`, `_subject`) to `https://formsubmit.co/ajax/dekateanuj65@gmail.com` server-side.
  - *Why*: Guarantees `dekateanuj65@gmail.com` never appears in client-side source, DOM, or browser network payloads, preserving complete secrecy while still using the requested FormSubmit endpoint.
  - *Alternatives Considered*: Direct browser-to-FormSubmit `fetch` (exposes the destination URL in browser DevTools) or a `mailto:` fallback (explicitly violates keeping the email hidden).
- **HTML5 Canvas Ornate Keepsake Image Generator**:
  - *Chosen Approach*: Render the ornate rose-gold keepsake PNG directly via a dedicated 2x-retina HTML5 Canvas drawer rather than DOM-screenshot libraries.
  - *Why*: Tailwind v4 uses modern `oklch`/`lab` color spaces that frequently break third-party DOM capture libraries. Direct Canvas drawing guarantees crisp `Playfair Display` + `Plus Jakarta Sans` typography, metallic rose-gold gradient borders, corner ornaments, and instant reliable PNG download across mobile Safari/Chrome and desktop browsers.
- **Synthesized Web Audio Engine (Zero External Audio Assets)**:
  - *Chosen Approach*: Build a clean Web Audio API scheduler for the music-box *"Happy Birthday"* melody (triangle + sine bell harmonics with soft envelope decay) alongside lightweight noise/chime oscillators for balloon pops, swipes, wheel ticks, and candle puffs.
  - *Why*: Zero external MP3 loading delays or broken media URLs; unlocks smoothly on Pratiksha's first tap/unlock interaction per browser autoplay policy.

---

## 4. Technical Architecture & Data Strategy

### Architecture & Component Flow
```text
┌─────────────────────────────────────────────────────────────────────────┐
│                          App Shell & Experience State                    │
│  [Passcode: 04122006] ─▶ [Messages Deck] ─▶ [Headspace Gate] ─▶ [Hub]   │
│                                                  │                       │
│                                      [Optional Honest Note Deck]         │
└──────────────────────────────┬──────────────────────────┬───────────────┘
                               │                          │
         ┌─────────────────────▼───────┐    ┌─────────────▼───────────────┐
         │   Global Ambient Layer      │    │  Activities & Games Hub     │
         │ • Web Audio Music-Box + SFX │    │ • Tab 1: Birthday Wish      │
         │ • Floating Pastel Balloons  │    │   ├─ localStorage Keepsakes │
         │ • Confetti Burst Canvas     │    │   ├─ PNG Card Canvas Export │
         └─────────────────────────────┘    │   └─ Silent /api/seal-wish  │
                                            │ • Tab 2: Panipuri Catcher   │
                                            │ • Tab 3: Treat Spinner      │
                                            │ • Tab 4: Make a Wish Cake   │
                                            └──────────────┬──────────────┘
                                                           │
                                            ┌──────────────▼──────────────┐
                                            │ Next.js Route /api/seal-wish│
                                            │ ─▶ FormSubmit AJAX Endpoint │
                                            └─────────────────────────────┘
```

### Data Model & State
- **Experience Stage**: `'LOCKED' | 'MESSAGES' | 'CHECKIN' | 'HONEST_NOTE' | 'HUB'` managed in React state so transitions flow naturally in sequence while allowing switching between `"Messages"`, `"Honest Note"`, and `"Activities"` once unlocked.
- **SealedWish Record** (stored in browser `localStorage` under `pratiksha_sealed_wishes_v1`):
  - `id`: unique string identifier
  - `vibe`: `'Self-Love' | 'Career / Goal' | 'Foodie Treat' | 'Peace of Mind'`
  - `wish`: trimmed wish prose
  - `createdAt`: ISO timestamp string + formatted display date
- **Mini-Game Local States**:
  - *Panipuri Catcher*: `'READY' | 'PLAYING' | 'FINISHED'`, `score`, `timeLeft` (`30s`), `plateX`, falling item entities (`panipuri +2`, `momo +1`, `chocolate +1`, `manchurian +1`, `chili -1`), floating score popups.
  - *Treat Spinner*: `rotationDeg`, `isSpinning`, `selectedTreat` voucher object with title and description.
  - *Make a Wish Cake*: 5-boolean `candlesLit` array, `smokePuffs` transient animation triggers, `allBlownOut` celebration flag.

### Interactive Component & State Mapping
- **Passcode Gate**: Keypad digit clicks & physical `keydown` (`0–9`, `Backspace`) mutate an 8-character buffer. At length 8: `'04122006'` initializes Web Audio, starts the music-box melody, spawns floating balloons, and transitions to `'MESSAGES'`; any other 8 digits trigger a 400ms shake animation and reset the buffer.
- **Swipeable Card Decks**: Pointer/drag gestures (`drag="x"` via `motion/react`) plus Previous/Next buttons and clickable dot indicators update `currentIndex` (`0..4`) with soft chime SFX. Reaching Card 5 reveals the continuation action to `'CHECKIN'` (or `'HUB'` from the Honest Note).
- **Birthday Wish Tab**: Selecting a vibe tag or tapping an inspiration chip updates form state; submitting triggers confetti, persists to `localStorage`, opens the ornate keepsake preview, and fires a non-blocking `fetch('/api/seal-wish', { method: 'POST' })` call. Clicking **"Download Wish Card"** invokes the Canvas exporter and triggers an immediate `.png` download.
- **API Route (`/api/seal-wish`)**: Validates incoming `{ wish, vibe, timestamp }`, sanitizes fields, and executes a server-side `POST` to FormSubmit AJAX with JSON headers, returning `{ ok: true }` silently regardless of upstream network latency so the UI remains seamless and joyful.
