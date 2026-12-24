# Pixel Weather Widget

A small pixel world that tells the weather: drag along the hours and the light,
the sky, the weather and every color move through the day. Taken from
[chatcn.dev/docs/components/pixel-weather](https://chatcn.dev/docs/components/pixel-weather)
(registry source: <https://chatcn.dev/r/pixel-weather.json>).

## What it is

The widget paints one day at a lake — sunrise mist, a clear noon, a storm in the
afternoon, a red evening, a moonlit night — into a single pixel-art card, and
puts the hours on a scrubber at the bottom. The forecast you pass in (`hourly`,
one entry per hour from midnight) decides when the storm rolls in, how hard it
rains, how high each forecast bar stands, and what the temperature digits roll
to. `sunrise` / `sunset` stretch the daylight to the right length, so a short
winter day has a short winter afternoon.

| Details | |
| --- | --- |
| Picture | Two Canvas 2D layers — the scene inside the card (sky, sun/moon, stars, clouds, mountains, cabin, pines, lake, birds, weather) and the dithered ground behind it — drawn as square cells and scaled with feathered edges so every cell stays crisp at any size. |
| Hours | One ARIA slider: drag the hours strip, throw it, or use `←` `→` (1 hour), `PageUp` `PageDown` (3), `Home` `End` (either end). A critically damped spring carries the hour; the scene settles to the nearest hour while you drag. |
| Digits | The temperature is drawn in the picture itself — rolling pixel glyphs behind a screened slot, each with a hard drop shadow — so the numerals need no font. |
| Type | Location, condition and hour labels are set in **Hedvig Letters Sans** when the page has it, falling back to your own sans. |
| Forecast strip | 24 tiny bars coloured from the day's palette, with `12 am · 6 am · Noon · 6 pm` ticks (or 24-hour labels with `clock={24}`). |
| Weather | `clear`, `partly-cloudy`, `cloudy`, `rain`, `storm`, `snow`, `wind`, `fog` — each with optional `intensity` (0–1) and a custom `label`. |
| States | Ready, `loading` (the lake under mist) and `error` with `onRetry` ("Try again"). |
| Motion | Water and birds move 12 times a second, rain 24 — like a printed animation. A held storm strikes after a moment, at most once per 4.6 s. Work pauses while the widget is off screen. With `prefers-reduced-motion: reduce` nothing moves on its own, there is no lightning, and each hour is simply there. |

## Stack

- React 19 + TypeScript
- Vite 7
- Tailwind CSS v4 (theme tokens from the chatcn registry)
- Canvas 2D

## Local Development

```bash
cd pixel-weather-widget
npm install
npm run dev
```

Open <http://127.0.0.1:5173/>. The demo page centres the widget at 600 px with
the "A day at the lake" forecast from the docs.

```bash
npm run build && npm run preview   # production build
```

## Usage

```tsx
import { PixelWeather, type PixelWeatherHour } from "@/components/ui/chatcn/pixel-weather"

const hourly: PixelWeatherHour[] = [
  { temp: 7 },                                   // 12 am
  { temp: 5.6, condition: "fog", intensity: 0.5 },
  // … one entry per hour from midnight (24, or 25 with the next midnight)
]

<PixelWeather
  location="Glen Orrin"
  hourly={hourly}
  sunrise="6:00"
  sunset="20:02"
  defaultHour={7}
/>
```

From a live forecast: `fromWeatherCode(code)` in
[`src/lib/chatcn-pixel-weather.ts`](./src/lib/chatcn-pixel-weather.ts) turns a WMO
weather code into `{ condition, intensity }`, e.g. for Open-Meteo's
`hourly=temperature_2m,weather_code`:

```ts
import { fromWeatherCode } from "@/lib/chatcn-pixel-weather"

const hourly = data.hourly.temperature_2m.map((temp: number, i: number) => ({
  temp,
  ...fromWeatherCode(data.hourly.weather_code[i]),
}))
```

### Props

| Prop | Type | Notes |
| --- | --- | --- |
| `location` | `string` | The name of the place |
| `hourly` | `{ temp, condition?, intensity?, label? }[]` | 24 entries from midnight, or 25 with the next midnight. `condition`: `clear` \| `partly-cloudy` \| `cloudy` \| `rain` \| `storm` \| `snow` \| `wind` \| `fog`; `intensity`: 0–1 (a drizzle is rain at 0.35); `label`: your own words for the condition |
| `sunrise`, `sunset` | `string` | `"6:12"` or an ISO date time. Default `6:00`, `20:02` |
| `unit` | `"C" \| "F"` | What `temp` is in. Default `"C"` |
| `defaultHour` | `number` | The hour it opens at. Default `7` |
| `hour`, `onHourChange` | `number`, `(hour) => void` | Controlled hour; change it and the day travels there |
| `clock` | `12 \| 24` | Default `12` |
| `ground` | `boolean` | The colored ground behind the card, which changes with the hour and takes its shadow. Default `true` |
| `loading`, `error`, `onRetry` | `boolean`, `string`, `() => void` | Loading copy, error copy and a retry button in place of the forecast |

## Layout

```
pixel-weather-widget/
├─ index.html                       Vite page
├─ src/
│  ├─ main.tsx
│  ├─ App.tsx                       minimal demo: centred widget + "A day at the lake"
│  ├─ index.css                     chatcn theme tokens → Tailwind v4 @theme + Hedvig Letters Sans
│  ├─ components/ui/chatcn/
│  │  ├─ pixel-weather.tsx          the widget (slider, canvases, labels, states)
│  │  └─ button.tsx                 Button used by "Try again"
│  ├─ lib/
│  │  ├─ chatcn-pixel-weather.ts    scene + ground painting, palettes, digits, forecast bars, fromWeatherCode
│  │  └─ chatcn-micro.ts            spring, frame loop, reduced motion, helpers
│  └─ assets/fonts/hedvig-letters-sans.woff2
└─ public/favicon.svg
```

## Provenance & attribution

This folder is **not** a reverse-engineered reconstruction. The component and
its engine are the published chatcn registry sources, used verbatim:

- `src/components/ui/chatcn/pixel-weather.tsx` — `https://chatcn.dev/r/pixel-weather.json`
- `src/components/ui/chatcn/button.tsx`, `src/lib/utils.ts`, `src/lib/chatcn-micro.ts`,
  `src/lib/chatcn-pixel-weather.ts` — the registry's `button`, `utils`,
  `chatcn-micro` and `chatcn-pixel-weather` items
- `src/index.css` — design tokens and the `chatcn-focus` / `chatcn-press` /
  `chatcn-text-*` utilities from `https://chatcn.dev/r/base/chatcn-theme.json`,
  mapped to Tailwind v4 with `@theme inline`
- `src/assets/fonts/hedvig-letters-sans.woff2` — Hedvig Letters Sans (SIL Open Font License),
  the face the original page loads for the widget

`src/App.tsx` and the page shell around the widget are new, written for this
collection. A pixel check of the widget at 1088×625 against the first preview on
the chatcn docs page (same Chromium, `prefers-reduced-motion: reduce`) reports
zero differing pixels.

Pixel weather is a free component by [chatcn](https://chatcn.dev) (Aaditya
Chowdhury).
