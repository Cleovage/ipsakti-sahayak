---
version: "1.0"
name: "IP-SAKTI Sahayak Evidence-First Design System"
description: "A calm, evidence-led interface for multilingual Ayurveda intellectual-property and regulatory guidance."
colors:
  canvas: "#F4F1E8"
  canvasSubtle: "#EAE5D9"
  surface: "#FFFDF8"
  surfaceRaised: "#FFFFFF"
  ink: "#142A22"
  inkMuted: "#52635B"
  inkFaint: "#75837B"
  rule: "#D8D6CB"
  forest: "#0C684D"
  forestDark: "#084633"
  forestTint: "#E0F1E8"
  saffron: "#B66D1F"
  saffronTint: "#FFF0D9"
  international: "#41579B"
  internationalTint: "#E9EDFF"
  danger: "#A4474D"
  dangerTint: "#FBE7E7"
  success: "#237451"
  focus: "#245CFF"
  darkCanvas: "#0D1C17"
  darkSurface: "#142A22"
typography:
  display:
    fontFamily: "Bricolage Grotesque, Nirmala UI, Noto Sans Devanagari, sans-serif"
    fontSize: "clamp(2.25rem, 4vw, 4.5rem)"
    fontWeight: 650
    lineHeight: 1.02
    letterSpacing: "-0.035em"
  heading:
    fontFamily: "Bricolage Grotesque, Nirmala UI, Noto Sans Devanagari, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 620
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Figtree, Nirmala UI, Noto Sans Devanagari, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 430
    lineHeight: 1.55
    letterSpacing: "0"
  label:
    fontFamily: "Figtree, Nirmala UI, Noto Sans Devanagari, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.09em"
  mono:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.6875rem"
    fontWeight: 550
    lineHeight: 1.35
    letterSpacing: "0"
spacing:
  unit: "4px"
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  2xl: "32px"
  3xl: "48px"
  4xl: "64px"
radius:
  sm: "6px"
  md: "10px"
  lg: "16px"
  xl: "22px"
  pill: "999px"
border:
  hairline: "1px solid {colors.rule}"
  focus: "2px solid {colors.focus}"
shadow:
  card: "0 10px 30px rgba(20, 42, 34, 0.07)"
  raised: "0 18px 48px rgba(20, 42, 34, 0.12)"
  drawer: "-18px 0 50px rgba(20, 42, 34, 0.12)"
layout:
  maxWidth: "1440px"
  contentMaxWidth: "1180px"
  readingMaxWidth: "720px"
  leftRail: "224px"
  evidenceRail: "360px"
  mobileBreakpoint: "767px"
  tabletBreakpoint: "1023px"
components:
  primaryButton:
    background: "{colors.forest}"
    text: "#FFFFFF"
    hover: "{colors.forestDark}"
    radius: "{radius.md}"
    minHeight: "44px"
  secondaryButton:
    background: "transparent"
    text: "{colors.ink}"
    border: "{border.hairline}"
    radius: "{radius.md}"
    minHeight: "44px"
  evidenceCard:
    background: "{colors.surface}"
    border: "{border.hairline}"
    radius: "{radius.lg}"
    shadow: "{shadow.card}"
  citationChip:
    background: "{colors.forestTint}"
    text: "{colors.forestDark}"
    border: "1px solid #B9DDC9"
    radius: "{radius.sm}"
  indiaBadge:
    background: "{colors.forestTint}"
    text: "{colors.forestDark}"
  internationalBadge:
    background: "{colors.internationalTint}"
    text: "{colors.international}"
---

# Overview

IP-SAKTI Sahayak should feel like an evidence desk for a serious AYUSH innovation team, not like a generic chatbot. The interface uses a warm paper-like workspace, deep forest navigation, restrained botanical geometry, and explicit evidence structures. It is readable first, distinctive second, and atmospheric only where atmosphere does not compete with legal content.

The default mode is light because long legal text, citation inspection, and judge-room projection benefit from high contrast. A dark mode may be added after the light experience passes all content and accessibility gates; it is not allowed to become a second, inconsistent design system.

# Visual identity

- **Signature:** a small `leaf + bracket` mark. The leaf represents living knowledge; the bracket represents a bounded legal corpus. Draw it as a simple inline SVG, not an emoji.
- **Material:** paper, ruled evidence sheets, thin archival dividers, and dark forest ink. Do not use frosted-glass cards as the dominant surface.
- **Accent roles:** forest means India/primary action; indigo means international; saffron means attention or a next step; red means refusal, risk, or unavailable evidence. Never use color without a text label or icon.
- **Texture:** if a background texture is used, keep it to a low-opacity ruled grid or botanical line motif. No generic aurora blobs, neon glows, or large gradient containers.
- **Evidence:** source identifiers, jurisdiction, legal reference, text kind, and verification status must be visually scannable in that order.

# Layout

Use a 12-column desktop grid inside a `1440px` maximum shell:

1. A 224px left rail for product identity, new consultation, recent case names, and corpus coverage.
2. A flexible center column for the question, answer, follow-ups, and action checklist.
3. A 360px evidence rail that opens when the user selects a citation and remains available on answer screens.

At tablet width, collapse the left rail into a top bar and keep the evidence rail as a slide-over drawer. At mobile width, use one column; the evidence rail becomes a full-width bottom sheet or route-like panel. The composer must occupy layout space rather than cover source content.

# Typography

Use the existing Bricolage Grotesque, Figtree, and JetBrains Mono choices where available. Keep Devanagari readable with `Nirmala UI` and `Noto Sans Devanagari` fallbacks. Do not use all-caps for sentences. Reserve the label style for metadata such as `EVIDENCE`, `INDIA`, `INTERNATIONAL`, and `NEXT STEPS`.

Body copy should never be smaller than 14px on desktop or 15px for primary answer text on mobile. Source excerpts may be 13px only inside a deliberately expandable evidence card; the full provision view must return to readable body size.

# Surfaces and shapes

- Prefer one surface per information group. Avoid nested cards inside cards unless the inner item is a source or action.
- Use 1px rules and subtle shadows to establish hierarchy; do not stack multiple translucent borders.
- Use 6–22px radii according to the token table. Do not make every item pill-shaped.
- Buttons and form controls are at least 44px high. Citation chips may be smaller only when they remain keyboard-focusable and have an adjacent full-text label in the evidence rail.

# Answer pattern

Every substantive answer uses the following visual order:

1. **Verdict** — `Yes`, `No`, `Depends`, or `Not enough evidence`, with a one-sentence direct answer.
2. **Regime strip** — explicit `India`, `International`, or `Both` labels.
3. **Reasoning points** — short numbered points with inline citation buttons.
4. **Next steps** — an actionable checklist, with each item tied to a source when the corpus supports it.
5. **Evidence** — source cards with title, legal reference, excerpt, status, and open/copy controls.
6. **Boundary** — “General guidance from the indexed corpus; not legal advice.”

The UI must never make an uncited paragraph look authoritative. A sentence withheld by the auditor becomes a visible, plain-language warning with a link to the traceability panel.

# Component rules

- **Primary action:** one filled forest button per viewport. The label must say what happens (`Ask Sahayak`, `Open evidence`, `Download briefing`), not only `Go` or `Submit`.
- **Icon-only controls:** allowed only with an accessible name, a visible tooltip on pointer hover, and a 44px target.
- **Status:** pair a label with a shape/icon. `Offline · extractive` is clearer than a color-only dot.
- **Loading:** show a meaningful stage (`Finding relevant provisions`, `Auditing citations`, `Preparing Hindi explanation`) rather than decorative skeleton blocks alone.
- **Errors:** explain what the user can do next; keep the typed question and provide retry.
- **Empty state:** show supported jobs and example prompts. Never show unlabeled placeholders as the first experience.
- **Hindi:** show `English` and `हिन्दी` as full labels on mobile and in the settings/control row; never use an unexplained glyph.

# Motion

Use short opacity and translate transitions for answer arrival, citation selection, drawer opening, and button feedback. Respect `prefers-reduced-motion`. Do not animate legal text, source excerpts, or ambient backgrounds continuously.

# Do's and don'ts

## Do

- Make the evidence trail visible before asking the user to trust the answer.
- Use real source metadata and explicit `Abridged demo excerpt` status where applicable.
- Keep India and international rules visually distinct and textually explicit.
- Design for a 10-second judge comprehension test.
- Let users copy a citation block and download a clearly labelled demo briefing.

## Don't

- Do not use fake government seals, ministry logos, fabricated endorsements, or official-looking approval stamps.
- Do not imply the 52-clause demo corpus is a complete legal database.
- Do not call abridged summaries “full statutory text.”
- Do not hide source cards behind a fixed composer.
- Do not put a model name in the primary trust position; show user-facing system status first and technical details second.
- Do not introduce decorative gradients, leaf emojis, or generic AI sparkles as the product identity.
- Do not display unsupported legal conclusions merely to make a demo look decisive.

# Design acceptance gate

The implemented surface passes only when all of these are true:

- A first-time judge can state what the product does, for whom, and why citations matter within 10 seconds.
- The direct answer, jurisdiction, next steps, and evidence are visually distinct.
- The source inspector can be reached from both an inline citation and a source card.
- The default 360px mobile layout has no horizontal overflow or obscured evidence.
- Keyboard focus, screen-reader names, and contrast are usable without relying on color alone.
- The visual critic score is at least 8/10 for clarity, trust, responsive polish, accessibility, claim alignment, conversion path, and uniqueness.
