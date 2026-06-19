// build.js — Builds a deterministically-renderable render.html from a Claude Design export.
//
// Claude Design "videos" are HTML/React animations, not video files. This patches the
// source so it renders offline and exposes a frame-accurate seek hook:
//   (1) tags the capture canvas with [data-capture-canvas] so we screenshot exactly it,
//   (2) exposes window.__seek(t) so render.js can drive the animation frame by frame.
//
// Run from the export root:  node _render/build.js
const fs = require('fs');
const path = require('path');
const Babel = require('@babel/standalone');

const ROOT = path.resolve(__dirname, '..');

// ── CONFIG (per export) ───────────────────────────────────────────────────────
// SOURCE: the self-contained component file Claude Design emits.
//   New flat export (square, June 2026+): 'Promo.jsx' exposing window.VideoRoot.
const SOURCE = 'Promo.jsx';
// ROOT_GLOBAL: the global the bootstrap renders. New export => 'VideoRoot'.
const ROOT_GLOBAL = 'VideoRoot';
// ──────────────────────────────────────────────────────────────────────────────

// Auto-detect the design-system styles.css (the _ds/<id> folder changes every export).
function findStyles(dir) {
  const dsDir = path.join(dir, '_ds');
  if (!fs.existsSync(dsDir)) return null;
  for (const sub of fs.readdirSync(dsDir)) {
    const css = path.join(dsDir, sub, 'styles.css');
    if (fs.existsSync(css)) return path.relative(dir, css).replace(/\\/g, '/');
  }
  return null;
}
const stylesHref = findStyles(ROOT);
if (!stylesHref) console.warn('WARN: no _ds/<id>/styles.css found — fonts/styles may be missing.');

let src = fs.readFileSync(path.join(ROOT, SOURCE), 'utf8');

// (1) mark the canvas div so we can screenshot exactly that element (no play bar / letterbox).
const canvasNeedle = '<div style={{ width, height, background,';
if (!src.includes(canvasNeedle)) throw new Error('canvas div not found — check the source format');
src = src.replace(canvasNeedle, '<div data-capture-canvas="" style={{ width, height, background,');

// (2) expose a deterministic seek hook from inside Stage (setTime/setPlaying/duration in scope).
const seekNeedle = 'const [scale, setScale] = React.useState(1);';
if (!src.includes(seekNeedle)) throw new Error('Stage state anchor not found — check the source format');
src = src.replace(seekNeedle, seekNeedle +
  '\n  React.useEffect(() => { window.__seek = (tt) => { setPlaying(false); setTime(clamp(tt, 0, duration)); }; }, [duration]);');

const compiled = Babel.transform(src, { presets: ['react'] }).code;

const html = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8" />
<title>Claude Design — video render</title>
${stylesHref ? `<link rel="stylesheet" href="${stylesHref}" />` : ''}
<style>
  html, body { margin: 0; height: 100%; background: #FFFFFF; }
  #root { position: fixed; inset: 0; }
</style>
</head>
<body>
<div id="root"></div>
<script src="https://unpkg.com/react@18.3.1/umd/react.production.min.js"></script>
<script src="https://unpkg.com/react-dom@18.3.1/umd/react-dom.production.min.js"></script>
<script>${compiled}</script>
<script>ReactDOM.createRoot(document.getElementById('root')).render(React.createElement(window.${ROOT_GLOBAL}));</script>
</body>
</html>`;

fs.writeFileSync(path.join(ROOT, 'render.html'), html);
console.log('Wrote render.html (' + (html.length / 1024).toFixed(0) + ' KB)' + (stylesHref ? '  styles=' + stylesHref : ''));
