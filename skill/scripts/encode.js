// encode.js — Encodes the PNG frames in _render/frames into an H.264 MP4.
// Run from the export root:  node _render/encode.js [output.mp4]
const path = require('path');
const { spawnSync } = require('child_process');
const ffmpeg = require('ffmpeg-static');

const FPS = 30; // must match render.js
const FRAMES = path.resolve(__dirname, 'frames');
const OUT = path.resolve(process.argv[2] || path.join(__dirname, '..', 'promo.mp4'));

const args = [
  '-y',
  '-framerate', String(FPS),
  '-i', path.join(FRAMES, 'frame_%05d.png'),
  '-c:v', 'libx264',
  '-pix_fmt', 'yuv420p',
  '-crf', '18',
  '-movflags', '+faststart',
  OUT,
];

console.log('Encoding ->', OUT);
const r = spawnSync(ffmpeg, args, { stdio: 'inherit' });
process.exit(r.status || 0);
