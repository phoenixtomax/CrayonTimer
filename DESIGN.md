# CrayonTimer Design System

Extracted from the approved design doc (2026-04-13) and CEO review (2026-04-15).
This is the single source of truth for all visual and interaction decisions.

## Color Palette

13 CSS custom properties. Every color in the app comes from this list.

```css
:root {
  /* Backgrounds */
  --color-paper: #FFF8F0;           /* warm cream background */
  --color-paper-texture: #F5EDE0;   /* slightly darker for paper grain overlay */

  /* Timer wedge */
  --color-wedge: #F4A68C;           /* coral/salmon for timer wedge */
  --color-wedge-urgent: #E8785A;    /* deeper coral when <25% remaining */

  /* Text */
  --color-text: #8B5E3C;            /* warm brown for primary text */
  --color-text-muted: #B8956A;      /* lighter brown for secondary text */
  --color-countdown: #E67E22;       /* warm orange for running countdown display */

  /* Interactive */
  --color-success: #6DAF7B;         /* soft forest green for completion */
  --color-button-primary: #E85D4A;  /* warm red for Start/primary actions */
  --color-button-secondary: #D4C4A8; /* muted tan for Clear/secondary actions */
  --color-button-pause: #E8A94D;    /* warm amber for Pause button */

  /* Navigation */
  --color-tab-active: #8B5E3C;      /* brown for active tab */
  --color-tab-inactive: #C4A882;    /* muted tan for inactive tab */
}
```

### Clock Marker Colors (rainbow cycle)

12 hour markers + 60 minute ticks. 5 colors rotate:

| Position | Color | Hex |
|----------|-------|-----|
| 12, 5, 10 | Red | #E85D4A |
| 1, 6, 11 | Amber | #E8A94D |
| 2, 7 | Green | #6DAF7B |
| 3, 8 | Blue | #5B9BD5 |
| 4, 9 | Purple | #9B7EBF |

Minute ticks between hour markers inherit the color of the preceding hour marker.


## Typography

### Dual-Font Strategy

Gaegu only covers Korean Hangul + Latin. It has zero Simplified Chinese coverage.
For a China-first product, we use two fonts:

| Font | Coverage | Role |
|------|----------|------|
| **Gaegu** (400, 700) | Latin, numbers, Korean | Countdown display, tally marks, English UI |
| **ZCOOL XiaoWei** (400) | Simplified Chinese, Latin | All Chinese text labels, buttons, settings |

Both fonts are **self-hosted in the app bundle**. Google Fonts CDN is blocked in China.

```css
:root {
  --font-crayon: 'Gaegu', 'ZCOOL XiaoWei', cursive;
  --font-cjk: 'ZCOOL XiaoWei', 'Gaegu', cursive;
  --font-fallback: 'Comic Neue', 'Segoe Print', 'PingFang SC', cursive;
}
```

**Usage rules:**
- Countdown numbers (`25:00`): `--font-crayon` (Gaegu renders first)
- Tally marks (`IIII`): `--font-crayon`
- Chinese labels (`专注计时器`, `新计时`): `--font-cjk` (ZCOOL XiaoWei renders first)
- Mixed text (`今天：IIII`): `--font-cjk` on the container, numbers fall through to Gaegu
- Clock face numbers (1-12): `--font-crayon`

**Bundle size:** ~1.5MB Gaegu + ~2MB ZCOOL XiaoWei = ~3.5MB total font payload.

### Type Scale

```css
:root {
  --text-display: 3rem / 1.0;     /* 48px — countdown timer */
  --text-title: 1.5rem / 1.2;     /* 24px — headers, completion messages */
  --text-body: 1.125rem / 1.4;    /* 18px — button labels, settings rows */
  --text-caption: 0.875rem / 1.3; /* 14px — clock numbers, tally, tab labels */
}
```

No system fonts anywhere in the UI. Every text element uses the crayon font stack.


## Components

### Buttons

| Type | Background | Text | Border |
|------|-----------|------|--------|
| Primary (Start) | `--color-button-primary` | white | 2px crayon-style solid |
| Secondary (Clear) | `--color-button-secondary` | `--color-text` | 2px crayon-style dashed |
| Pause | `--color-button-pause` | white | 2px crayon-style solid |

All buttons: 48px height, 120px min-width, border-radius 24px (pill shape).

States:
- **Press:** `scale(0.95)` + slight color darken, 100ms transition
- **Disabled:** 40% opacity
- **Debounce:** 300ms after tap before accepting another tap (prevents double-start)

### Clock Face

- Diameter: `75vw`, min `220px`, max `300px`, centered
- Crayon-drawn circle border: 3px irregular stroke in `--color-text`
- Paper grain texture overlay (PNG, tiled) at 10% opacity
- 12 hour numbers + 60 minute tick marks, colored per rainbow cycle
- All 12 numbers displayed (not just 12/3/6/9)

### Timer Wedge

60 pre-rendered PNG frames, one per minute angle (1-60). Crayon texture baked in.

- Color: `--color-wedge` (#F4A68C) for normal
- Color: `--color-wedge-urgent` (#E8785A) when <25% remaining
- Grows clockwise from 12 o'clock
- Full circle at 60 minutes, empty at 0

### Tab Bar

- Height: 56px
- Background: `--color-paper` with 1px top border `--color-paper-texture`
- Icons: crayon-drawn style, 24x24px
- Active: `--color-tab-active`, Inactive: `--color-tab-inactive`
- Labels: `--text-caption` size
- 2 tabs: Timer, Settings


## Mascot State Machine

8 states. The mascot is a kitten in crayon hand-drawn style matching `icon.png`.

| State | Trigger | Visual | Animation |
|-------|---------|--------|-----------|
| Idle | App open, no timer | Static idle pose | Single frame |
| Setting | User dragging wedge | Idle with subtle bounce | 2-frame loop, slow |
| Running 75-100% | Timer started | Trotting | 4-frame loop @ 2fps |
| Running 50-75% | 25% elapsed | Jogging | 4-frame loop @ 2.5fps |
| Running 25-50% | 50% elapsed | Running | 4-frame loop @ 3fps |
| Running 0-25% | 75% elapsed | Sprinting | 4-frame loop @ 4fps |
| Paused | Timer paused | Previous running phase, frozen | Static (stores last running phase) |
| Complete | Timer hits 0:00 | Victory celebration | 3-frame celebration, holds last frame |

**v1 animation approach:** Speed-differentiated. All 4 running phases use the same
4-frame sprite loop (`kitten_running_1-4.png`) at increasing playback speeds.
Distinct pose artwork per phase is deferred to v1.1.

**Pause stores phase:** When paused, the mascot freezes on the frame from its current
running phase. When resumed, it picks up at the same phase speed.

### Available Assets

```
assets/
  kitten_idle.png          (main idle)
  kitten_idle_1.png        (splash frame 1: eyes closed)
  kitten_idle_2.png        (splash frame 2: eyes opening)
  kitten_idle_3.png        (splash frame 3: alert)
  kitten_running_1.png     (run frame 1)
  kitten_running_2.png     (run frame 2)
  kitten_running_3.png     (run frame 3)
  kitten_running_4.png     (run frame 4)
  kitten_victory.png       (main victory)
  kitten_victory_1.png     (celebration frame 1)
  kitten_victory_2.png     (celebration frame 2)
  kitten_victory_3.png     (celebration frame 3)
```


## Screens

### Timer Screen (Setting)

```
┌─────────────────────────┐
│ Safe area top            │
│                          │
│    ┌──────────────┐      │
│    │  Clock face   │      │  75vw, min 220px, max 300px
│    │  + wedge      │      │
│    └──────────────┘      │
│       25:00              │  --text-display, Gaegu 700
│                          │
│    ┌──────────────┐      │
│    │   Mascot      │      │  flex: 1 (min 100px)
│    │   (idle)      │      │
│    └──────────────┘      │
│                          │
│  [Clear]    [Start]      │  48px height
│                          │
│  🕐 Timer    ⚙ Settings │  56px tab bar
│ Safe area bottom         │
└─────────────────────────┘
```

Mascot zone absorbs all size differences between devices.

- iPhone SE (375x667): clock ~220px, mascot ~120px
- iPhone 15 Pro Max (430x932): clock ~300px, mascot ~250px

Portrait locked via Capacitor config.

### Timer Screen (Running)

Same layout. Wedge shrinks clockwise. Mascot in running phase animation.
Buttons change to [Reset] [Pause]. Timer runs even if user switches to Settings tab.

### Timer Screen (Complete)

Mascot switches to victory animation. Green checkmark. Tally counter
("Today: III" in crayon tally marks, persisted to Capacitor Preferences).
"New Timer" button. Celebration sound.

### Settings Screen

- Mascot illustration at top (reading or napping pose, different from timer)
- Sound on/off toggle
- Haptic on/off toggle
- Crayon scratch sound selection (3-4 clips: "Pencil", "Crayon", "Chalk", "Charcoal")
  - Tappable crayon-style pill buttons, tap to preview + select
  - Default: "Crayon"
- About section with version and credits

### Animated Splash Screen

In-app React component, NOT Capacitor native splash.

1. `kitten_idle_1.png` (sitting, eyes closed) ... 500ms
2. `kitten_idle_2.png` (sitting, eyes opening) ... 500ms
3. `kitten_idle_3.png` (sitting, alert) ... 500ms
4. Crossfade to timer screen ... 300ms

Total: 1.8s. No loop. If assets fail to load, skip to timer screen silently.

**AudioContext initialization:** Create and warm the Web Audio AudioContext on
splash dismiss (the user's first gesture). Do NOT defer to first drag, or the
first tick will be silent due to iOS WKWebView autoplay restrictions.

### First Launch Experience

After splash, show animated drag hint overlay on first open:
- Crayon-drawn finger illustration sweeps clockwise across clock face
- ~3 seconds, then auto-dismisses with fade
- Sets `firstLaunchSeen: true` in Capacitor Preferences
- Dismisses on touch. If user touches the clock during hint, dismiss hint AND begin drag.


## Interaction Specs

### Drag-to-Set

- Range: 1 to 60 minutes
- Granularity: 1-minute snap
- Direction: clockwise to increase, counter-clockwise to decrease
- Haptic: light tap per minute snap (Capacitor Haptics plugin)
- Sound: selected crayon scratch sound via Web Audio API (pre-buffered)
- Overflow: past 60 snaps to 60, below 1 returns to 0 (idle)
- Full circle = 60 minutes, empty = 0

### Background & Notification

- Timer uses `Date.now()` delta, not `setInterval`
- Capacitor Local Notification scheduled at timer start
- Foreground resume: sync display with actual elapsed time immediately
- Notification permission denied: timer works, completion only fires in foreground
- App killed mid-timer: state persisted to Capacitor Preferences. On next launch,
  expired timers show celebration, running timers resume.

### Storage Error Handling

- `QuotaExceededError` on Preferences write: wrap in try/catch, degrade gracefully
  (timer still works, just won't persist across kills)
- `JSONParseError` on Preferences read: catch, reset to defaults, do not crash


## Responsive Layout

Vertical flex, no scrolling on any iPhone:

| Zone | Size | Behavior |
|------|------|----------|
| Safe area top | dynamic | Status bar + notch |
| Clock face | 75vw (220-300px) | Fixed |
| Time display | 48px line | Fixed |
| Mascot zone | flex: 1 (min 100px) | Absorbs size differences |
| Button row | 48px | Fixed |
| Tab bar | 56px | Fixed |
| Safe area bottom | dynamic | Home indicator |


## Accessibility (v1)

- VoiceOver: announce time on drag release ("Timer set to 25 minutes")
- Color contrast: wedge vs paper meets WCAG AA
- Dynamic Type: relative font sizing in CSS
- Haptic: non-visual drag confirmation
- `prefers-reduced-motion`: disable confetti, static mascot frames
