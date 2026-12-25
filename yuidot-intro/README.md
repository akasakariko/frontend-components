# かやの · Kayano

![Kayano signature](./kayano.png)

The default animation spells かやの in seven strokes. Append `?logo=yuidot` to the demo URL or pass `{ original: true }` as the second argument to `mountIntro` for the original wordmark.

A 9.3-second Three.js reconstruction of the supplied silent reference clip.
The die-cut stickers, flag, face and wordmark are drawn with beveled geometry
and tubular strokes. The flag follows the same curve that reveals the ink.
No video or external image assets are used. Paths and timing are approximations.

## Run

Use Node 22.12+ and a WebGL2 browser.

```sh
npm ci
npm run dev
```

Click or tap the canvas to replay. The button also accepts Enter and Space.
Reduced motion starts on the finished logo. Run `npm run build` for production.

## Embed

Import `mountIntro` from `./intro.js` and call it with a canvas sized via CSS.
Use the returned `play()` to restart and `dispose()` on unmount.
Edit the vector paths in `art.js` and the timeline in `intro.js`.
