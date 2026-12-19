# Design System

AURIC PRO uses a neutral light/dark palette defined in `app/globals.css` with Tailwind CSS v4 tokens.

- **Surfaces:** `--canvas`, `--canvas-soft`, `--canvas-soft-2`
- **Borders:** `--hairline`, `--hairline-strong`
- **Typography:** `--ink` (primary), `--body-text` (secondary), `--mute` (labels/meta), monospace for tabular prices and timestamps
- **Accents:** `--link` (buy/positive actions), `--error` (sell/stop-loss/risk), `--warning` (demo indicators)
- **Light & dark mode:** Controlled via the `.dark` class on `<html>` and persisted in `localStorage`.
