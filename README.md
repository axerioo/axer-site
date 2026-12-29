# axer-site

A personal landing page and a fullscreen clock, built as a static multi-page app with a shared 'liquid glass' look over animated gradient backgrounds.

| Page | Path |  |
|---|---|---|
| Home | `/` | Multilingual greeting typed out letter by letter |
| Clock | `/clock/` | Large local-time clock (12/24 h, optional seconds and date) |

Demo: [axer.site](https://axer.site)

## Controls

- `I` or the crossed-out eye - hide the interface (projector mode); the cursor auto-hides after a moment. `I`, `Esc` or a tap brings it back.
- `F` or the corners button - toggle fullscreen. iPhones do not support it, so there it explains how to add the page to the Home Screen.
- `?` - button in the top-right lists these shortcuts.
- Settings (gear, top-right) - pick an animated gradient or your own colors, saved per browser.

## Interface

- Design tokens and shared controls live in `src/styles/global.css`: `.glass` for bars, `.glass-lg` for popovers and dialogs, `.surface` for content. Glass is never nested in glass.
- The background settings offer presets and a custom gradient (1-4 colors, angle, optional motion). Text and glass adapt to the chosen colors to stay readable.

## Tech stack

- Svelte 5
- TypeScript
- Vite

## Development

```powershell
npm install
npm run dev
npm run check     # svelte-check + tsc
npm run build     # production build to dist/
npm run preview   # serve dist/ locally
```

## Deployment

`npm run build` and serve `dist/` with any static file server.

## Related

The FiveM/RedM server dashboard that lives next to these pages has its own repo: [cfx-server-info](https://github.com/axerioo/cfx-server-info).
