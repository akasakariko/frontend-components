# Skyrail · 空を泳ぐ

![A whale swimming above town outside the carriage window](./preview.webp)

A 15-second looping Three.js and Canvas animation. Click, tap, or press
Enter or Space on the scene to pause and resume. Reduced motion starts
with the scene paused. The composition keeps its 682 × 512 aspect ratio.

## Run

Use Node 22.12+ and a WebGL2 browser.

```sh
npm ci
npm run dev
```

Run `npm run build` to generate a static site in `dist/`. Serve that directory
over HTTP. The build uses relative asset URLs and requires no external CDN.

## Layers and credits

- The carriage and passenger use a still frame from the supplied clip by
  [@shironagasu_ai](https://x.com/shironagasu_ai/status/2135653947344101427).
  The SHIRONAGASU WORKS signature remains visible. Original artwork belongs
  to its creator. No source video is bundled.
- `whale.js` bends a procedural mesh along the flight path and adds fins,
  flukes and spray. Its custom shader colors the back and pleated underside.
- `town.js` draws a seeded strip of rooftops, trees, cables and poles.
- `main.js` masks the windows and layers the whale, clouds, passing street,
  reflections, passenger motion and shadows at different depths.

The skyline, motion and lighting are approximations of the reference.
