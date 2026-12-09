---
name: Software Factory Dashboard
description: A Linear-inspired workbench design system for following software plans, stages, evidence, and owner decisions.
colors:
  primary: "#5e6ad2"
  primary-strong: "#414bb2"
  shell-tint: "#f4f3ff"
  shell-border: "#deddf3"
  canvas: "#f7f7f8"
  surface: "#ffffff"
  surface-subtle: "#f7f7f8"
  text-primary: "#1f1f24"
  text-secondary: "#55555f"
  text-muted: "#777781"
  border: "#e7e7ea"
  border-strong: "#cfcfd5"
  selection: "#f0f0ff"
  claude: "#c2410c"
  codex: "#1d5fae"
  linear: "#6b4eff"
  github: "#424242"
  t3: "#007c70"
  success: "#107c10"
  warning: "#6c4e00"
  warning-surface: "#fff8e7"
  danger: "#c50f1f"
typography:
  title:
    fontFamily: "'Segoe UI', Tahoma, Arial, sans-serif"
    fontSize: "clamp(23px, 2vw, 30px)"
    fontWeight: 650
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  body:
    fontFamily: "'Segoe UI', Tahoma, Arial, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "'Segoe UI', Tahoma, Arial, sans-serif"
    fontSize: "11px"
    fontWeight: 600
    lineHeight: 1.3
  data:
    fontFamily: "ui-monospace, 'Cascadia Mono', Consolas, monospace"
    fontSize: "10px"
    fontWeight: 600
    lineHeight: 1.3
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  xxl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#ffffff"
    rounded: "{rounded.sm}"
    height: "36px"
    padding: "0 14px"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary-strong}"
    rounded: "{rounded.sm}"
    height: "36px"
    padding: "0 12px"
  navigation-item-selected:
    backgroundColor: "{colors.primary}"
    textColor: "#ffffff"
    rounded: "{rounded.sm}"
    height: "40px"
    padding: "0 12px"
  phase-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.lg}"
    padding: "13px 14px"
  phase-card-selected:
    backgroundColor: "{colors.selection}"
    textColor: "{colors.primary-strong}"
    rounded: "{rounded.lg}"
    padding: "13px 14px"
  filter-chip:
    backgroundColor: "{colors.selection}"
    textColor: "{colors.primary-strong}"
    rounded: "5px"
    height: "30px"
    padding: "0 10px"
---

# Design System: Software Factory Dashboard

## Overview

**Creative North Star: "Linear Workbench"**

The dashboard follows a Linear-inspired workbench: quiet graphite neutrals, crisp white content surfaces, fine dividers, compact information hierarchy, and a restrained violet interaction accent. A softly violet-tinted shell frames the navigation and header, with a saturated violet active navigation state. The primary violet also anchors the SF mark, table header, and scrollbar, while amber stays reserved for owner decisions.

The plan leads: a project summary and concise usage preview sit above four selectable stage cards, and the task table follows them. Choosing a stage filters the table; the review dock keeps the selected task's revision, criteria, evidence, sources, and preview-only decision controls together. At small widths these areas stack and the dock becomes a full-screen panel.

**Key Characteristics:**
- Linear Violet for active navigation, focus, and selection over cool white and gray content surfaces.
- A subtle violet shell tint distinguishes global navigation from the project workspace.
- Four adjacent stages with explicit names, status text, and task counts.
- Fluent System Icons for interface actions; official brand marks for providers and services.
- Sample data, unavailable connections, and preview-only decisions remain explicit.

## Colors

The palette pairs near-neutral graphite with Linear Violet (`#5e6ad2`) as the primary brand accent. The SF mark, task-table header, active navigation, and scrollbar share this violet; warm amber marks owner decisions. Status colors retain their semantic meaning.

### Primary
- **Linear violet** (`{colors.primary}`): Primary actions, keyboard focus, active navigation, links, and the selected stage.
- **Deep violet** (`{colors.primary-strong}`): Strong interaction text and icon color on pale violet selected surfaces.

### Secondary
- **Claude rust** (`{colors.claude}`): Claude provider identity only.
- **Codex blue** (`{colors.codex}`): Codex provider identity and development ownership, kept distinct from the workspace accent.
- **Linear violet** (`{colors.linear}`): Linear source identity.
- **GitHub graphite** (`{colors.github}`): GitHub source identity.
- **T3 teal** (`{colors.t3}`): T3 Code source identity.

### Tertiary
- **Success green** (`{colors.success}`): Completed checks and stages; pair the color with an icon and label.
- **Decision amber** (`{colors.warning}`): Waiting on an owner decision; pair with explanatory text and an icon.
- **Error red** (`{colors.danger}`): Blocked or failed states; never rely on red alone.

### Neutral
- **Soft gray canvas** (`{colors.canvas}`): Main application background.
- **White surface** (`{colors.surface}`): Navigation, project header, task table, and inspector panels.
- **Violet shell tint** (`{colors.shell-tint}`) and **shell divider** (`{colors.shell-border}`): Header and navigation backdrop and its separators.
- **Primary ink** (`{colors.text-primary}`): Headings and task names.
- **Secondary ink** (`{colors.text-secondary}`): Descriptions and evidence summaries.
- **Muted ink** (`{colors.text-muted}`): Supporting labels and metadata.
- **Fine divider** (`{colors.border}`) and **strong divider** (`{colors.border-strong}`): Separate adjacent regions and define resizable table columns.
- **Selected violet wash** (`{colors.selection}`): Selected task row, stage filter, and compact usage surface.
- **Decision wash** (`{colors.warning-surface}`): Owner action and waiting states.

**The Meaningful Color Rule.** Reserve saturated color for action, selection, provider identity, or a named status. Every status also has a text label and icon.

## Typography

**Display Font:** Segoe UI (with Tahoma, Arial, sans-serif fallbacks)
**Body Font:** Segoe UI (with Tahoma, Arial, sans-serif fallbacks)
**Label/Mono Font:** UI monospace, Cascadia Mono, Consolas

**Character:** Compact, direct interface typography keeps the owner focused on work state and next action. Monospaced numerals are limited to task IDs, phase numbers, revisions, and time values.

### Hierarchy
- **Title** (650, `clamp(23px, 2vw, 30px)`, 1.2): Project name.
- **Headline** (650, 15–16px, 1.3): Section and inspector headings.
- **Title** (600–650, 13–14px, 1.35): Stage names and task names.
- **Body** (400, 11–13px, 1.5): Descriptions, evidence, and next steps; keep explanatory copy near 65ch.
- **Label** (600, 10–11px, 1.3): Controls, data labels, and metadata.

**The One Number Voice Rule.** Use the mono stack for short identifiers and measurements only; never set long task descriptions in monospace.

## Layout

Use a 60px application header, a collapsible navigation rail, and a fluid workspace with 20–28px desktop padding. The project summary gives the project name the main column and keeps a narrow agent-usage preview aligned alongside it. The stage selector uses four equal columns when space allows and reflows to two columns at tablet widths and one column on phones. The review dock occupies a separate right column on wide screens and becomes a modal-like full-height panel on small screens. Keep the task table's column widths user-adjustable on desktop; present its rows as stacked, labeled records on phones.

Build spacing from 4px increments: 4px inside icon groups, 8–12px within controls and stage cards, 16px between related blocks, 20–24px between sections, and 28–32px around the workspace. Mirror navigation, text alignment, panel motion, and resize behavior for Arabic RTL. Keep all controls keyboard reachable and retain visible focus. Reduce authored motion when `prefers-reduced-motion` is active.

## Elevation & Depth

Prefer surface contrast and fine borders over shadows. Use a soft, low shadow only for an inspector or floating mobile panel that must sit above the page. Avoid hard offset shadows and decorative glow. Focus uses a distinct Linear Violet outline rather than elevation.

### Shadow Vocabulary
- **Subtle surface** (`0 1px 2px rgb(0 0 0 / 0.08)`): Light separation for a bordered table surface.
- **Floating panel** (`0 12px 28px rgb(0 0 0 / 0.18)`): Mobile navigation or workspace panels above content.

## Shapes

Use 4px corners for buttons, chips, and compact controls; 6px for small nested elements; and 8px for stage cards, the project header, and large panels. Dividers stay 1px. Progress tracks and status dots may be circular; primary surfaces remain gently rounded rectangles.

## Components

### Buttons
- **Shape:** Compact 4px corners.
- **Primary:** Linear Violet fill and white text; 36px high with 14px horizontal padding.
- **Secondary:** White fill, visible neutral border, and deep-violet text.
- **Hover / Focus:** Slight surface tint on hover; 2px visible focus outline with offset. Do not communicate focus by color change alone.
- **Disabled:** Reduce contrast only as far as readable text allows and remove active movement.

### Navigation
- **Style:** Familiar side rail with a small Fluent System Icon and plain text label.
- **Selected:** Solid Linear Violet surface with white icon and label. The selected state remains visible in collapsed navigation.
- **Mobile:** Three-item bottom navigation; the expanded drawer contains connection status and usage labels.

### Phase Selector
- **Style:** Four adjacent, flat, bordered cards with a numbered phase, status indicator, name, short purpose, and task count.
- **Interaction:** Each stage is a keyboard-operable button that filters the project table. Selecting the current stage again clears the filter. The separate “All stages” control clears it explicitly.
- **Status:** Pair the status icon with a written label; the selected stage uses the Linear Violet selection treatment.

### Task Table
- **Header:** Linear Violet surface with white, high-contrast labels.
- **Rows:** Keep the task ID and sample PR number together on one line. Use a pale Linear Violet wash for the selected task. Column widths can be adjusted with pointer or keyboard.
- **Mobile:** Hide the desktop header visually while preserving accessible row labels and show each item as a stacked record.

### Review Dock
- **Content:** Current revision, requested decision, criteria, evidence note, source previews, and decision controls appear in one scrollable review area.
- **Boundary:** Approve and reject remain preview-only in this local prototype. No decision is sent to GitHub.

### Usage Preview
- **Style:** Compact pale-violet surface aligned to the project heading. Display one provider at a time with previous/next controls and two stacked usage bars.
- **Honesty:** Label percentages and reset times as synthetic sample usage, and show the actual connection as unavailable.

### Icons
- **Interface:** Use Microsoft Fluent System Icons (`@fluentui/react-icons`) in the regular weight, with consistent 16–20px sizing and current-text color.
- **Brands:** Use official/provider brand marks for Claude, Codex, Linear, GitHub, and T3. Do not substitute a generic system glyph for a recognizable brand mark.
- **Color:** Keep interface icons monochrome except for selected, provider, and semantic status states. Never use emoji as icons.

## Do's and Don'ts

- Do put the project plan and stage sequence before secondary information.
- Do show the active stage, task count, current task, and next action in words.
- Do preserve synthetic-data labels, connection availability, preview-only decisions, and Arabic RTL behavior.
- Do keep interactions operable with a keyboard and respect reduced-motion preferences.
- Don't introduce live provider connections, real approval writes, merge behavior, or deployment behavior as part of this prototype redesign.
- Don't use the old dark topography hero or animated mesh as the default surface treatment.
- Don't mix outline styles or families among interface icons.
- Don't encode workflow state with color alone.
