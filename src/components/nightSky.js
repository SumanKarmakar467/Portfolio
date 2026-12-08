const TAU = Math.PI * 2;

export const skyScenes = [
  { section: 'hero', points: [[-.68, .18], [-.31, -.09], [.01, .07], [.32, -.29], [.65, -.4]], branches: [[2, 4]] },
  { section: 'about', points: [[-.61, -.25], [-.32, -.37], [-.07, -.14], [.24, -.04], [.58, .21]], branches: [[2, 0], [3, 1]] },
  { section: 'experience', points: [[-.66, .31], [-.42, .03], [-.13, .16], [.14, -.22], [.47, -.13], [.66, -.42]], branches: [[2, 4]] },
  { section: 'projects', points: [[-.58, -.13], [-.28, -.42], [.19, -.26], [.57, .09], [.05, .32], [-.35, .19]], branches: [[0, 5], [1, 4]] },
  { section: 'activity', points: [[-.66, .29], [-.38, .14], [-.16, .25], [.04, -.16], [.36, -.06], [.59, -.42]], branches: [[1, 3], [3, 5]] },
  { section: 'techstack', points: [[-.62, .06], [-.31, -.39], [.12, -.28], [.56, -.04], [.22, .34], [-.28, .32]], branches: [[0, 5], [1, 4], [2, 5]] },
  { section: 'credentials', points: [[-.65, .21], [-.43, -.19], [-.08, -.32], [.27, -.13], [.51, .17], [.62, -.31]], branches: [[1, 3], [2, 5]] },
  { section: 'contact', points: [[-.63, -.16], [-.35, -.37], [-.09, -.09], [.24, .02], [.46, -.27], [.65, .09]], branches: [[0, 2], [3, 5]] },
  { section: 'footer', points: [[-.64, .17], [-.32, -.04], [-.06, .13], [.2, -.12], [.54, -.27]], branches: [[0, 2]] },
];

const palettes = {
  dark: { star: '#e1edff', line: '#a2bbfa', signal: '#b8a6ff', glow: '#7797ff', contrast: 1 },
  light: { star: '#275182', line: '#3c639c', signal: '#624da4', glow: '#647bb8', contrast: .8 },
};

function makeStars() {
  let seed = 7729;
  const next = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  return Array.from({ length: 96 }, (_, index) => ({
    x: ((index % 12) + next()) / 12,
    y: (Math.floor(index / 12) + next()) / 8,
    depth: next(),
    phase: next() * TAU,
    bright: index % 13 === 0,
  }));
}

const stars = makeStars();

function dot(context, x, y, radius) {
  context.beginPath();
  context.arc(x, y, radius, 0, TAU);
  context.fill();
}

function beacon(context, x, y, size, strength, palette) {
  context.fillStyle = palette.glow;
  context.globalAlpha = strength * .13;
  dot(context, x, y, size * 3.1);
  context.globalAlpha = strength;
  context.fillStyle = palette.star;
  dot(context, x, y, size);
}

function drawStars(context, view, palette) {
  const { width, height, pointer, travel, time } = view;
  const count = width < 600 ? 56 : stars.length;
  for (let index = 0; index < count; index += 1) {
    const star = stars[Math.floor(index * stars.length / count)];
    const x = (star.x * width + pointer.x * star.depth + width) % width;
    const y = (star.y * height + pointer.y * star.depth - travel * (.18 + star.depth) + height) % height;
    const pulse = .72 + .28 * Math.sin(time * (.7 + star.depth) + star.phase);
    const opacity = pulse * (.27 + star.depth * .5) * palette.contrast;
    if (star.bright) {
      beacon(context, x, y, 1 + star.depth * .55, opacity, palette);
    } else {
      context.fillStyle = palette.star;
      context.globalAlpha = opacity * .61;
      dot(context, x, y, .45 + star.depth * .65);
    }
  }
}

function drawOrbits(context, x, y, radius, time, rotation, palette) {
  context.strokeStyle = palette.line;
  context.lineWidth = .8;
  for (let ring = 0; ring < 3; ring += 1) {
    const major = radius * (1 - ring * .19);
    const minor = major * .61;
    context.globalAlpha = (ring === 0 ? .32 : .21) * palette.contrast;
    context.setLineDash(ring === 1 ? [2, 6] : []);
    context.beginPath();
    context.ellipse(x, y, major, minor, rotation, .48 + ring * .61, TAU - .25 + ring * .61);
    context.stroke();

    const angle = time * (.1 + ring * .045) + .95 + ring * 2.12;
    const orbitX = Math.cos(angle) * major;
    const orbitY = Math.sin(angle) * minor;
    const lightX = x + orbitX * Math.cos(rotation) - orbitY * Math.sin(rotation);
    const lightY = y + orbitX * Math.sin(rotation) + orbitY * Math.cos(rotation);
    beacon(context, lightX, lightY, 1.25 + ring * .2, .7 * palette.contrast, palette);
  }
  context.setLineDash([]);
}

function drawConstellation(context, scene, x, y, radius, strength, palette) {
  if (strength <= 0) return;
  const points = scene.points.map(([dx, dy]) => [x + dx * radius, y + dy * radius]);

  context.strokeStyle = palette.signal;
  context.lineWidth = 1;
  context.globalAlpha = strength * .61 * palette.contrast;
  context.beginPath();
  context.moveTo(...points[0]);
  for (const point of points.slice(1)) context.lineTo(...point);
  context.stroke();

  context.globalAlpha = strength * .31 * palette.contrast;
  context.setLineDash([2, 4]);
  context.beginPath();
  for (const [start, end] of scene.branches) {
    context.moveTo(...points[start]);
    context.lineTo(...points[end]);
  }
  context.stroke();
  context.setLineDash([]);

  points.forEach(([px, py], index) => {
    const emphasis = index === 2;
    beacon(context, px, py, emphasis ? 2.2 : 1.45, strength * .9 * palette.contrast, palette);
    if (emphasis) {
      context.strokeStyle = palette.signal;
      context.globalAlpha = strength * .65 * palette.contrast;
      context.beginPath();
      context.arc(px, py, 7, 0, TAU);
      context.stroke();
    }
  });
}

export function paintNightSky(context, view) {
  const { width, height, pointer, travel, time, chart, light } = view;
  const wide = width >= 760;
  const palette = light ? palettes.light : palettes.dark;
  const radius = Math.min(width * (wide ? .28 : .47), height * .43, 380);
  const lastScene = skyScenes.length - 1;
  const footerMix = chart.index === lastScene ? 1 : chart.next === lastScene ? chart.mix : 0;
  const x = width * (wide ? .842 : .99) + pointer.x * 1.9;
  const y = height * ((wide ? .365 : .26) + footerMix * .39) - travel * .48 + pointer.y * 1.9;

  context.clearRect(0, 0, width, height);
  drawStars(context, view, palette);
  drawOrbits(context, x, y, radius, time, -.37 + Math.sin(time * .11) * .045, palette);
  drawConstellation(context, skyScenes[chart.index], x, y, radius, 1 - chart.mix, palette);
  drawConstellation(context, skyScenes[chart.next], x, y, radius, chart.mix, palette);
  context.globalAlpha = 1;
}
