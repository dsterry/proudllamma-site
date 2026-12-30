// Adapt the Shoreline chapter's depth-weighted diamond highlights to a wide,
// stationary view. Nothing depends on the visitor's scroll position.
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const still = new URLSearchParams(location.search).has('still');
let frame, visible = false, last = 0;
let width, height, glints;

function paint(time) {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#eaf6f5';
  for (const {x, y, radius, phase, rate} of glints) {
    const crest = (1 + Math.cos(phase + time * rate)) / 2;
    const r = radius * (.35 + .65 * crest);
    ctx.globalAlpha = .08 + .62 * crest ** 3;
    ctx.beginPath();
    ctx.moveTo(x - r, y);
    ctx.lineTo(x, y - r / 5.8);
    ctx.lineTo(x + r, y);
    ctx.lineTo(x, y + r / 5.8);
    ctx.fill();
  }
}

function resize() {
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = width * scale;
  canvas.height = height * scale;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  let seed = 464;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  glints = Array.from({length: Math.round(width * height / 365)}, () => {
    const depth = random() ** 2;
    return {
      x: random() * width,
      y: 12 + depth * (height - 12),
      radius: (3.2 + 23 * depth) * (.45 + .55 * random()),
      phase: random() * 2 * Math.PI,
      rate: (.6 + random() * .5) * (2 * Math.PI / 1580)
    };
  });
  paint(0);
}

function animate(t) {
  if (t - last >= 32) {
    paint(t);
    last = t;
  }
  frame = requestAnimationFrame(animate);
}

function updateMotion() {
  cancelAnimationFrame(frame);
  if (visible && !reduceMotion.matches && !still) frame = requestAnimationFrame(animate);
  else paint(0);
}
new ResizeObserver(resize).observe(canvas);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  updateMotion();
}).observe(canvas);
reduceMotion.addEventListener('change', updateMotion);

const trailer = document.querySelector('dialog');
const video = trailer.querySelector('video');
document.querySelector('#watch').addEventListener('click', event => {
  if (!trailer.showModal) return;
  event.preventDefault();
  trailer.showModal();
  video.play().catch(() => {}); // Native controls remain available.
});
trailer.addEventListener('close', () => video.pause());
trailer.addEventListener('click', event => {
  if (event.target === trailer) trailer.close();
});

// Native sticky positioning keeps the whole distant scene on one plane.
if (new URLSearchParams(location.search).has('parallax') && !still) {
  document.querySelector('header').classList.add('parallax');
}
