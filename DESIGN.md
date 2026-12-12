---
version: alpha
name: DAYFLOW
description: Warm, clear monthly planning with a neutral gray foundation and expressive orange task states.
colors:
  background: "#F3F3F3"
  surface: "#FFFFFF"
  surface-panel: "#F7F7F7"
  surface-cell: "#F1F1F1"
  text-primary: "#292929"
  text-secondary: "#777777"
  border: "#E4E4E4"
  accent: "#FF6A00"
  accent-hover: "#E85F00"
  task-normal-background: "#FFF1E8"
  task-normal-border: "#FFB47D"
  task-normal-text: "#8A3B00"
  task-important-background: "#FF6A00"
  task-important-border: "#EF5F00"
  task-important-text: "#FFFFFF"
  task-completed-background: "#ECECEC"
  task-completed-border: "#D9D9D9"
  task-completed-text: "#777777"
  focus-ring: "#FF6A00"
  destructive: "#B83D32"
typography:
  display:
    fontFamily: Manrope, sans-serif
    fontSize: 28px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: -0.02em
  heading-month:
    fontFamily: Manrope, sans-serif
    fontSize: 24px
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: -0.015em
  heading-panel:
    fontFamily: Manrope, sans-serif
    fontSize: 22px
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: -0.01em
  body:
    fontFamily: DM Sans, sans-serif
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.45
  task:
    fontFamily: DM Sans, sans-serif
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.25
  task-calendar:
    fontFamily: DM Sans, sans-serif
    fontSize: 11px
    fontWeight: 500
    lineHeight: 1.2
  label:
    fontFamily: DM Sans, sans-serif
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: 0.01em
  eyebrow:
    fontFamily: DM Sans, sans-serif
    fontSize: 10px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: 0.13em
  caption:
    fontFamily: DM Sans, sans-serif
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.4
spacing:
  xxs: 2px
  xs: 4px
  sm: 8px
  md: 12px
  base: 16px
  lg: 24px
  xl: 32px
  page-gutter: 32px
  panel-gap: 16px
  calendar-cell-padding: 8px
  calendar-row-gap: 4px
  calendar-column-gap: 0px
  calendar-weekday-height: 34px
  calendar-week-row: 80px
  calendar-week-row-min: 76px
  calendar-week-row-max: 84px
  calendar-week-row-mobile: 67px
rounded:
  xs: 6px
  sm: 8px
  md: 12px
  lg: 18px
  xl: 20px
  full: 9999px
components:
  app-shell:
    maxWidth: 1440px
    backgroundColor: "{colors.background}"
    padding: "{spacing.page-gutter}"
  workspace:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.xl}"
    borderColor: "{colors.border}"
    boxShadow: "0 12px 36px rgba(41, 41, 41, 0.08)"
  tasks-panel:
    backgroundColor: "{colors.surface-panel}"
    width: 340px
    borderColor: "{colors.border}"
  date-selected:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.surface}"
    rounded: "{rounded.sm}"
  task-normal:
    backgroundColor: "{colors.task-normal-background}"
    borderColor: "{colors.task-normal-border}"
    textColor: "{colors.task-normal-text}"
    rounded: "{rounded.xs}"
  task-important:
    backgroundColor: "{colors.task-important-background}"
    borderColor: "{colors.task-important-border}"
    textColor: "{colors.task-important-text}"
    typography: "{typography.task}"
    rounded: "{rounded.xs}"
  task-completed:
    backgroundColor: "{colors.task-completed-background}"
    borderColor: "{colors.task-completed-border}"
    textColor: "{colors.task-completed-text}"
    textDecoration: line-through
    rounded: "{rounded.xs}"
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.surface}"
    rounded: "{rounded.sm}"
    height: 40px
    padding: "0 14px"
  button-primary-hover:
    backgroundColor: "{colors.accent-hover}"
    textColor: "{colors.surface}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    borderColor: "{colors.border}"
    rounded: "{rounded.sm}"
    height: 36px
    padding: "0 12px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    borderColor: "{colors.border}"
    rounded: "{rounded.sm}"
    height: 40px
    padding: "0 12px"
  focus:
    borderColor: "{colors.focus-ring}"
    ring: "0 0 0 2px rgba(255, 106, 0, 0.2)"
  task-star:
    textColor: "{colors.accent}"
    size: 22px
  task-checkbox:
    borderColor: "#C9C9C9"
    backgroundColor: "{colors.surface}"
    size: 18px
---

## Overview

DAYFLOW is a personal planner for students balancing study, work, and life. Its month calendar remains the main view; the selected day's task panel opens only when requested. The visual character is calm, warm in tone, and uncluttered, with a clean neutral-gray foundation and a clear orange system for unfinished tasks and primary actions. Use compact task rows so the month remains easy to scan. Preserve the product's existing calendar-first composition and functionality.

The design guidance applies to the existing React and Vite single-page application. The first screen is a compact email-and-password sign-in card backed by Supabase Auth; after sign-in the calendar remains the primary view. The form uses the same neutral surfaces, orange primary action, and visible focus treatment as the planner. It displays a clear loading state while checking the session and an inline error if sign-in fails or Supabase is not configured.

## Colors

Use neutral grays for the page, calendar, panel, borders, and completed tasks. Reserve clean orange `#FF6A00` for primary actions, the selected date, and important unfinished tasks. The ordinary unfinished state uses a light orange fill and fine orange border. In the important unfinished state, use a white task label on the clean orange fill. Completed tasks use the same gray fill, gray text, and strike-through whether or not the task remains important. This preserves the distinction between completion and importance without making a completed important task look active.

The importance star is an interactive control in the “Мой день” panel only. Never display a star in calendar cells. Changing importance does not change completion, and completing a task does not clear its saved importance. When a completed task becomes unfinished again, restore the normal or important unfinished appearance according to its saved importance value.

The tokens below define the exact palette. In particular, `task-important-text` is white on `task-important-background` `#FF6A00`, as agreed for this concept.

## Typography

Use Manrope for the DAYFLOW wordmark and prominent headings. Use DM Sans for calendar labels, task titles, buttons, inputs, and supporting text. Include generic sans-serif fallbacks. Keep hierarchy compact: the month heading is the main page title, panel date is secondary, and weekday names, counts, and eyebrow labels remain supporting information. Use 400–700 weights as tokenized; use 500 or 600 for task labels, with 600 for an important unfinished task when extra emphasis is needed. Completed task titles remain regular or medium and are distinguished by gray color and strike-through rather than bold styling.

## Layout

Use a centered app shell with a maximum width of `1440px` and `32px` desktop page gutters. The calendar is the primary content and fills the workspace when the day panel is closed. When open on a wide screen, use a two-column layout: flexible calendar first and a `320–360px` day panel on the right, with a `16px` visual separation or a subtle dividing line. On narrow screens, stack the panel below the calendar. Do not use tabs. The selected date remains selected when the panel closes.

The month calendar uses seven equal columns starting on Monday. Week rows have a fixed, shared height independent of task count; target `80px` on desktop, with a `76–84px` range to fit a six-week month on a standard desktop viewport. On narrow screens, use approximately `67px` per week row and tighter cell padding. Keep the weekday header around `34px` high. Calendar cells use `8px` inner padding, with a small `4px` row gap. Maintain compact task rows and truncate long task titles with an ellipsis. Show no more than three tasks per date, followed by the exact `+N ещё` count when additional tasks exist. The full list remains in the selected-day panel.

Use the `4, 8, 12, 16, 24, 32px` spacing rhythm. Keep the desktop calendar and open day panel visible together without page scrolling for a six-week month at standard desktop heights. At smaller widths, preserve readable text and controls, reflow the panel below the calendar, and allow page scrolling when the stacked content exceeds the viewport.

## Elevation & Depth

Create hierarchy with white and near-white gray tonal surfaces, thin gray separators, and a restrained shadow around the main workspace. Use `0 12px 36px rgba(41, 41, 41, 0.08)` as the workspace shadow. Keep the day panel visually quiet, separated by a fine `#E4E4E4` border rather than a strong shadow. Avoid layered glass effects, heavy shadows, or high-contrast dividers.

## Shapes

Use a consistent soft geometry: `6px` for compact task chips, `8px` for buttons, inputs, and date controls, `12px` for task rows and modest inner surfaces, and `18–20px` for the main workspace. Use pill radii only for compact status or count badges when needed. Keep borders thin and subtle.

## Components

**Sign-in and registration:** Center a white card with a fine gray border and restrained workspace shadow. Keep the heading and field labels clear, use full-width inputs and the orange primary action, and provide a compact text control to switch between sign-in and email registration. Show authentication errors as small orange text directly below the relevant field, without an icon or colored panel; show successful email-confirmation guidance in green. Place a short account note and underlined privacy policy link below the form. On narrow screens, reduce card padding while preserving the same hierarchy.


**Calendar header and navigation:** Show the month name and year prominently. Place “Сегодня” and previous/next month controls together. Use white or gray surfaces, fine gray borders, and orange hover/focus emphasis. The selected day has a clean orange fill and white numerals; today has a distinct orange text or outline treatment when it is not selected.

**Calendar grid:** Weekday labels use secondary gray text. Date cells stay visually quiet with delicate separators. Task chips are compact and single-line. Important tasks appear before ordinary tasks, while preserving the previous order within each group. Normal unfinished tasks use the light orange task tokens; important unfinished tasks use `#FF6A00` with white text, without a star. Both completed states use the same gray task tokens and strike-through. The `+N ещё` indicator uses secondary gray and does not resemble a task action.

**“Мой день” panel and task list:** Use the `#F7F7F7` panel surface, a clear selected-date heading, the task count for that date (including zero) with correct Russian pluralization, and a restrained close control. The add-task field uses the placeholder “Название задачи” and the submit button reads “Сохранить”. The empty state shows a short title followed by the guidance “Добавьте задачу, чтобы спланировать этот день.” Task rows align completion checkbox, title, importance star, edit action, and delete action without crowding. While a title is being edited, replace the delete cross with a checkmark save control. Use the importance star as the only importance control and only in this panel. Keep editing, completion, importance, and deletion controls visually distinct.

**Buttons and inputs:** Primary actions use `#FF6A00` with white text; hover darkens slightly to `#E85F00`. Secondary navigation and close controls use white or transparent surfaces with gray borders or icons. Inputs use a white surface, a `#E4E4E4` border, and an orange focus border/ring. The authentication card separates email/password from Google sign-in with a thin neutral divider; the Google action uses a white surface and gray border. Disabled actions remain visibly inactive without losing their labels.

**Completion control:** The checkbox may use the orange accent when checked, but completion appearance is communicated by the task's neutral-gray surface and strike-through. Completion never changes the stored importance value.

**Empty state:** Keep it understated, with a small orange or gray decorative mark, a short title, and one concise supporting sentence. Do not introduce extra panels, filters, or categories.

**Responsive behavior:** At widths below approximately `760px`, stack the day panel below the calendar, reduce outer gutters to `16px`, reduce calendar padding, and keep the seven-column calendar usable. Below approximately `390px`, tighten control gaps and horizontal cell padding; do not hide calendar dates or task actions. Preserve touch-friendly controls and visible keyboard focus.

## Do's and Don'ts

- Do keep the monthly calendar as the primary screen and make the day panel optional.
- Do use a neutral gray foundation and keep the approved orange `#FF6A00` clean and vivid.
- Do use white text on the important unfinished orange task state and dark orange-brown text on the light ordinary unfinished state.
- Do make ordinary and important unfinished tasks visibly distinct in both calendar and panel.
- Do render both completed states identically with gray fill and strike-through while retaining importance in the data.
- Do keep importance and completion independent; restoring an unfinished task restores its importance styling.
- Do show the star only as an importance toggle in “Мой день”; never add it to calendar task chips.
- Do cap calendar tasks at three per date and show the exact overflow count.
- Do preserve fixed, equal-height week rows and the right-side desktop / below-calendar mobile panel layout.
- Don't introduce dark themes, timelines, categories, voice input, filters, tabs, or other features from the references.
- Don't change the existing task interaction rules as part of applying this visual system. Auth sessions and tasks are handled by Supabase; do not describe email-based localStorage separation as authentication.
- Don't use important styling to imply that a task is incomplete after it has been completed.
- Don't rely on color alone for completion; keep the strike-through and completion checkbox.
