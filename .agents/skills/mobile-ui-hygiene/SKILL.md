---
name: mobile-ui-hygiene
description: >-
  Mobile prototype UI hygiene for catpaw-mobile. Use whenever creating or editing
  bottom sheets (#sheet, #sheet-content), floating menus, scrollable lists, modals,
  or buttons with negative-inset ::after touch targets in CSS/HTML/JS, to prevent
  unwanted desktop/macOS scrollbars and layout overflow inside the mobile phone frame.
---

# Catpaw Mobile UI Hygiene

Follow these rules whenever adding or modifying mobile UI components in this repository.

## 1. Never Show Desktop/macOS Scrollbars Inside the Phone Frame

macOS users with "Show scroll bars: Always" enabled will see thick gray scrollbars on any container with `overflow: auto` or `overflow: scroll` unless explicitly suppressed.

- **Non-scrollable sheets / dialogs** (e.g., compact info, detail, or confirmation sheets rendered inside `#sheet-content`, which defaults to `overflow: auto` in `styles.css`):
  - Explicitly set `overflow: hidden;` on `.your-sheet #sheet-content` (and `scrollbar-width: none;` + `::-webkit-scrollbar { display: none; }`).
- **Scrollable containers** (lists, drawers, carousels, submenus, sheet bodies):
  - Restrict scrolling to the intended axis only (`overflow-y: auto; overflow-x: hidden;` for vertical lists; `overflow-x: auto; overflow-y: hidden;` for horizontal strips).
  - Always hide browser scrollbars:
    ```css
    scrollbar-width: none;
    ```
    ```css
    .selector::-webkit-scrollbar {
      display: none;
    }
    ```

## 2. Guard Negative-Inset `::after` Touch Targets Against Overflow

Small icons/buttons often expand their tap area to `44×44px` using a pseudo-element such as `::after { position: absolute; inset: -12px; }`.

- If a button sits near the right or bottom edge of an `overflow: auto` / `overflow: scroll` ancestor (such as `#sheet-content`), that negative `inset` extends the ancestor's scrollable overflow box and triggers **both horizontal and vertical scrollbars**.
- Always pair negative-inset touch targets with one of:
  1. `overflow: hidden` on non-scrolling containers (preferred for fixed-height sheets/headers), or
  2. `overflow-x: hidden` + sufficient container padding + hidden scrollbars on vertically scrolling containers.

## 3. Project Build & Cache-Busting Checklist

- If you edit `design-system/roles.css` or `design-system/native-tokens.json`, run `npm run tokens:build` to regenerate `design-tokens.css` and `design-system/catalog-data.js`.
- Whenever you modify a CSS or JS file, bump its `?v=` query parameter in `index.html`, `interaction-requirements.html`, and `design-system.html` where referenced.
- Verify both light and dark (`:root[data-theme="dark"]`) themes when adding hardcoded colors or shadows.
