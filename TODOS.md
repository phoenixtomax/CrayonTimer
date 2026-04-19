# TODOS

## Design Debt

### ~~Create DESIGN.md~~ DONE (2026-04-16)
- Completed during /design-consultation. Includes dual-font strategy (Gaegu + ZCOOL XiaoWei), all 13 color tokens, typography scale, component specs, mascot state machine, interaction specs, and CEO review decisions.

### Produce Expanded Mascot Assets
- **What:** Generate 4 running pose variants (trot, jog, run, sprint) x 4-6 frames each = 16-24 animation frames, plus a dedicated pause pose (sitting, looking expectantly), plus a Settings screen pose (reading or napping)
- **Why:** The mid-timer progression system (mascot changes expression at 75%/50%/25%/10% remaining) is the emotional retention hook. Without distinct poses per phase, the running loop flatlines over 25+ minute timers.
- **Pros:** Transforms the timer from "utility with decoration" to "companion experience." This is what makes users come back.
- **Cons:** Significant asset production effort. Each pose needs to match the crayon hand-drawn style from icon.png. Could be 30+ individual frames.
- **Context:** Original spec had 3 poses (idle, running, victory). Design review expanded to ~8 poses with milestone progression.
- **Depends on:** Mascot character finalization (cat vs hamster/mouse). Cannot start until character is chosen.

### Generate 60 Pre-Rendered Wedge PNG Frames
- **What:** Create 60 PNG images of the timer wedge (one per minute angle, 1-60) with crayon texture baked in
- **Why:** Pre-rendered frames guarantee visual quality and avoid runtime Canvas/SVG performance issues in Capacitor WebView. The crayon texture must feel authentic (hand-drawn stroke variation, paper grain) which is hard to achieve programmatically.
- **Pros:** Best visual quality, zero runtime rendering cost, consistent across devices
- **Cons:** 60 PNGs add to app bundle size (~2-3MB estimated). Harder to change wedge color dynamically (would need multiple color sets).
- **Context:** Chosen over Canvas+texture overlay and SVG filters during design review. Wedge grows clockwise from 12 o'clock, coral/salmon color (--color-wedge: #F4A68C), with --color-wedge-urgent (#E8785A) for <25% remaining.
- **Depends on:** Final color palette confirmation. Can be generated programmatically from a template.

## Post-v1 Features (from /plan-ceo-review 2026-04-15)

### Completion Share Card
- **What:** Generate a crayon-style image card on timer completion showing kitten in victory pose, tally marks ("Today: IIII"), and timer duration. One-tap share to WeChat, Xiaohongshu, or save to camera roll.
- **Why:** Viral mechanic. Every shared card is a free ad for CrayonTimer in someone's social feed. Forest doesn't have this. The kawaii aesthetic makes these cards inherently shareable on Xiaohongshu.
- **Pros:** Zero-cost user acquisition, builds social proof, the cards look good enough to share organically
- **Cons:** Needs canvas-based card renderer + Capacitor Share plugin. Medium implementation effort.
- **Context:** Proposed during CEO review cherry-pick ceremony. User deferred to post-v1. This should be the first feature after launch.
- **Effort:** M (human: ~3 days / CC: ~30 min)
- **Priority:** P1
- **Depends on:** v1 shipped, tally counter working, Capacitor Share plugin integration.

### Daily Streak Counter
- **What:** Show "Day 3" with a crayon-drawn flame icon next to tally marks on the completion screen. Track consecutive days where at least one timer was completed. Reset to 0 if a day is missed.
- **Why:** Streaks are the single most effective retention mechanic in mobile apps (Duolingo, Forest). "Your kitten has been with you for 7 days straight" is the emotional hook.
- **Pros:** Proven retention pattern, tiny implementation effort, pure client-side (no backend)
- **Cons:** Streak anxiety can feel punishing. Consider a "freeze" feature if users complain.
- **Context:** Proposed during CEO review. User deferred. Ship with or right after share cards.
- **Effort:** S (human: ~1 day / CC: ~15 min)
- **Priority:** P1
- **Depends on:** Tally counter working, localStorage date tracking.

### Kitten Purr Haptic Pattern
- **What:** Custom haptic pattern on timer completion that feels like a cat purring. Series of vibration + pause at decreasing intensity (200ms-100ms-200ms-100ms-150ms) via Capacitor Haptics plugin. Replaces the single buzz.
- **Why:** Personality. Stock phone timer goes BZZZT. CrayonTimer goes purrrr. This is the difference between utility and companion.
- **Pros:** Memorable, tiny implementation effort, leverages existing Capacitor Haptics plugin
- **Cons:** Haptic patterns may feel different across iPhone models
- **Context:** Proposed during CEO review. User deferred.
- **Effort:** S (human: ~2 hours / CC: ~10 min)
- **Priority:** P2
- **Depends on:** Capacitor Haptics plugin working in the app.

## Blocking Issues (from /plan-ceo-review 2026-04-15)

### ~~CJK Font Research~~ DONE (2026-04-16)
- **Resolved:** ZCOOL XiaoWei (站酷小薇体) selected as CJK font. Dual-font strategy written into DESIGN.md. Gaegu for Latin/numbers, ZCOOL XiaoWei for Chinese text. Both self-hosted in bundle (~3.5MB total).
