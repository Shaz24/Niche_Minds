---
name: "Niche Minds — Obsidian Glass"
description: "A dark futuristic glassmorphic design system for Niche Minds, built for curious minds seeking meaningful, interest-driven communities."
---

# Niche Minds — Design System

## Overview

Niche Minds is a free, interest-based social platform for curious, introverted, and intellectually driven college students and young professionals (aged 18–30, starting in Odisha, India). Its positioning — **"Find your kind of curious."** — rejects loud algorithmic feeds, vanity metrics, and dating-style swiping in favor of calm, focused spaces for deep conversation.

The visual identity pairs **Dark Glassmorphism** with **Precision Minimalism**: deep obsidian-navy surfaces (`#090D16`, `#101827`, `#151E30`), frosted translucent panels with hairline borders, and restrained electric-blue and periwinkle ambient glows (`#398BFF`, `#65C9FF`, `#9AABFF`) inspired by modern futuristic interfaces. Every surface feels quiet, legible, and intentional — inviting long-form reading and thoughtful replies without visual fatigue.

## Colors

The palette anchors on deep midnight navy surfaces that eliminate harsh pure-black halation, paired with electric-blue primary actions, ice-cyan secondary highlights, and periwinkle accents. Semantic status colors (`#45D69A` success, `#FF647C` error) are reserved strictly for state feedback.

- **Background Main (`#090D16`):** Primary application canvas.
- **Background Secondary (`#101827`):** Sidebars, navigation rails, and recessed containers.
- **Card Background (`#151E30`):** Elevated frosted glass cards and interactive panels.
- **Primary Accent (`#398BFF`):** Primary CTAs, active navigation indicators, and focus rings.
- **Secondary Accent (`#65C9FF`):** Hover highlights, live indicators, and secondary links.
- **Highlight (`#9AABFF`):** Interest tags, subtle badges, and ambient periwinkle accents.

```yaml
colors:
  bg-main: "#090D16"
  bg-secondary: "#101827"
  bg-card: "#151E30"
  primary-accent: "#398BFF"
  secondary-accent: "#65C9FF"
  highlight: "#9AABFF"
  text-main: "#F4F7FF"
  text-secondary: "#9AAAC2"
  success: "#45D69A"
  on-success: "#002113"
  error: "#FF647C"
  on-error: "#40000F"
  surface: "#090D16"
  on-surface: "#F4F7FF"
  surface-container-low: "#101827"
  surface-container: "#151E30"
  surface-container-high: "#1C263B"
  surface-container-highest: "#25314B"
  on-surface-variant: "#9AAAC2"
  primary: "#398BFF"
  on-primary: "#090D16"
  primary-container: "#00458F"
  on-primary-container: "#D7E2FF"
  secondary: "#65C9FF"
  on-secondary: "#001E2D"
  secondary-container: "#00344A"
  on-secondary-container: "#C5E7FF"
  tertiary: "#9AABFF"
  on-tertiary: "#001356"
  tertiary-container: "#142876"
  on-tertiary-container: "#DDE1FF"
  outline: "#575E70"
  outline-variant: "#293041"
```

## Typography

**Manrope** drives display and headline typography with crisp geometric character and tight tracking, while **Inter** handles all body copy, discussion threads, and UI controls for effortless long-form readability on both desktop and mobile. **JetBrains Mono** is reserved for timestamps, member counts, and tabular metadata where needed.

```yaml
typography:
  display-lg:
    fontFamily: "Manrope"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 56px
    letterSpacing: -1px
  display-lg-mobile:
    fontFamily: "Manrope"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Manrope"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  headline-lg-mobile:
    fontFamily: "Manrope"
    fontSize: 26px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Manrope"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.25px
  headline-sm:
    fontFamily: "Manrope"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Inter"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.3px
```

## Layout & Spacing

The application uses an **8px base spacing grid** (with a 4px half-step for micro-adjustments).
- **Desktop App Shell (`>= 1024px`):** A 3-column layout within a centered max-width container (`1360px`) featuring a fixed-width Left Navigation Sidebar (`240px`), a fluid Main Content column (`minmax(0, 1fr)`), and a Right Context Sidebar (`300px`) for suggested people, trending topics, and active communities.
- **Mobile (`< 768px`):** Single-column fluid layout with `16px` horizontal page padding, collapsible filter bars, full-width cards, and a fixed frosted-glass bottom navigation bar (`64px` height).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Depth is achieved through **Dark Glassmorphism** and **Tonal Layering** rather than heavy drop shadows:
- Cards sit on `bg-card` (`#151E30`) with translucent backdrop blur (`backdrop-blur-xl`), a crisp `1px` low-opacity border (`border-outline-variant/60` or `border-white/10`), and a subtle top-edge inner highlight.
- Primary focal cards and active controls may carry a soft, restrained ambient outer glow (`shadow-[0_0_24px_rgba(57,139,255,0.18)]`) — never harsh neon blurs that obscure adjacent text.
- Nested elements step up to `surface-container-high` (`#1C263B`) without adding extra borders.

## Shapes

Generous, friendly rounded corners soften the futuristic dark palette and make long-form reading feel welcoming.

```yaml
rounded:
  sm: 6px
  DEFAULT: 12px
  md: 16px
  lg: 20px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is calm, responsive, and understated — honoring `prefers-reduced-motion` and animating only `transform`, `opacity`, and `color`. Interactive state changes (button hovers, tag selections, join toggles) respond within `150ms`, while modals and drawers enter smoothly over `250ms`.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Warm, intellectually curious, grounded, and respectful. Never salesy, hyperactive, or patronizing.
- **Capitalisation:** Sentence case for headings, buttons, navigation items, and tags (e.g., `"Find your people"`, `"Join community"`, `"What can you talk about for hours?"`).
- **Terminology:** Use **Communities** (not groups/servers), **Discussions** (not posts/feeds), **Connections** (not followers/friends), and **Interests** (not hashtags).
- **Action Labels:** Clear verb-first labels (`"Join community"`, `"Send connection request"`, `"Start a discussion"`, `"Follow thread"`).
- **Empty & Error States:** Calm, helpful guidance with a concrete next step (e.g., `"No discussions in this topic yet — start the first conversation."`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`

## Do's and Don'ts

- **Do** use deep obsidian-navy surfaces (`#090D16`, `#101827`, `#151E30`) and pair every surface with its high-contrast `#F4F7FF` or `#9AAAC2` text token.
- **Do** keep every interactive button functional with clear state transitions (Join → Joined, Connect → Pending, Follow → Following).
- **Don't** introduce dating/swiping interfaces, payment flows, subscriptions, video calls, viral/algorithmic ranking badges, or gamified XP/streaks.
- **Don't** overuse neon glows; keep glows subtle and focused on primary actions or active states.
