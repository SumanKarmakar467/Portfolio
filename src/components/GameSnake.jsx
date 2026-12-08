import React, { useEffect, useMemo, useRef } from 'react';
import useIntersectionObserver from '../hooks/useIntersectionObserver';
import './GameSnake.css';

const STEP_MS = 110;
const BODY_LENGTH = 6;
const TURN_RADIUS = .26;
const distance = (first, second) => Math.abs(first[0] - second[0]) + Math.abs(first[1] - second[1]);

function buildPath(targets) {
  const remaining = [...targets];
  const start = remaining.pop();
  if (!start) return [];

  const path = [start];
  let [column, row] = start;

  while (remaining.length) {
    const origin = [column, row];
    let nearest = 0;
    let nearestDistance = distance(origin, remaining[0]);
    for (let index = 1; index < remaining.length; index += 1) {
      const nextDistance = distance(origin, remaining[index]);
      if (nextDistance < nearestDistance) {
        nearest = index;
        nearestDistance = nextDistance;
      }
    }

    const [[nextColumn, nextRow]] = remaining.splice(nearest, 1);
    while (column !== nextColumn) {
      column += Math.sign(nextColumn - column);
      path.push([column, row]);
    }
    while (row !== nextRow) {
      row += Math.sign(nextRow - row);
      path.push([column, row]);
    }
  }
  return path;
}

function interpolate(from, to, progress) {
  return from.map((value, axis) => value + (to[axis] - value) * progress);
}

function pointOnPath(path, progress) {
  const corner = Math.round(progress);
  const offset = progress - corner;
  if (corner > 0 && corner < path.length - 1 && Math.abs(offset) < TURN_RADIUS) {
    const node = path[corner];
    const entry = interpolate(node, path[corner - 1], TURN_RADIUS);
    const exit = interpolate(node, path[corner + 1], TURN_RADIUS);
    const time = (offset + TURN_RADIUS) / (2 * TURN_RADIUS);
    return interpolate(interpolate(entry, node, time), interpolate(node, exit, time), time);
  }
  const index = Math.floor(progress);
  return interpolate(path[index], path[index + 1] ?? path[index], progress - index);
}

function drawSnake(context, path, progress, toPixels) {
  const head = toPixels(pointOnPath(path, progress));
  const behind = toPixels(pointOnPath(path, Math.max(0, progress - .07)));
  const ahead = toPixels(pointOnPath(path, Math.min(path.length - 1, progress + .07)));
  const length = Math.min(BODY_LENGTH, progress);

  for (let offset = length; offset > 0; offset -= .055) {
    const [x, y] = toPixels(pointOnPath(path, progress - offset));
    const thickness = 1 - offset / BODY_LENGTH;
    const radius = .55 + 3.6 * Math.pow(thickness, .58);
    const shade = 28 + 17 * thickness + 4 * Math.cos(offset * 14);
    context.fillStyle = `hsl(${4 + 5 * thickness}, 76%, ${shade}%)`;
    context.beginPath();
    context.ellipse(x, y, radius, radius, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#ffab8e25';
    context.beginPath();
    context.ellipse(x - .3, y - radius * .32, radius * .55, radius * .43, 0, 0, Math.PI * 2);
    context.fill();
  }

  context.save();
  context.translate(...head);
  context.rotate(Math.atan2(ahead[1] - behind[1], ahead[0] - behind[0]));

  const skin = context.createLinearGradient(0, -5, 0, 5);
  skin.addColorStop(0, '#ffad8a');
  skin.addColorStop(.45, '#ef4a36');
  skin.addColorStop(1, '#85151d');
  context.fillStyle = skin;
  context.beginPath();
  context.moveTo(-5, -3.4);
  context.bezierCurveTo(1, -6.5, 6.8, -4.6, 7.1, 0);
  context.bezierCurveTo(6.8, 4.6, 1, 6.5, -5, 3.4);
  context.closePath();
  context.fill();

  for (const side of [-1, 1]) {
    context.fillStyle = '#ffd48b';
    context.beginPath();
    context.ellipse(2.3, side * 2.7, 1.15, .92, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#31080d';
    context.fillRect(2.35, side * 2.7 - .72, .42, 1.44);
  }

  if (Math.floor(progress) % 7 < 2) {
    context.strokeStyle = '#ff756f';
    context.lineWidth = .8;
    context.beginPath();
    context.moveTo(6.7, 0);
    context.lineTo(9.7, 0);
    context.lineTo(11.5, -1);
    context.moveTo(9.7, 0);
    context.lineTo(11.5, 1);
    context.stroke();
  }
  context.restore();
}

export default function GameSnake({ columns, rows = 7, targets, paused, onVisit, onFinish }) {
  const path = useMemo(() => buildPath(targets), [targets]);
  const { ref, isIntersecting } = useIntersectionObserver({ rootMargin: '0px', threshold: 0 });
  const playback = useRef({ elapsed: -420, lastVisited: -1 });
  const callbacks = useRef({ onVisit, onFinish });

  useEffect(() => {
    callbacks.current = { onVisit, onFinish };
  }, [onVisit, onFinish]);

  useEffect(() => {
    if (paused || !isIntersecting || !path.length || playback.current.lastVisited === path.length - 1) return undefined;
    const canvas = ref.current;
    const context = canvas.getContext('2d');
    if (!context) return undefined;

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    const cellSize = parseFloat(getComputedStyle(canvas).getPropertyValue('--cell-size'));
    const margin = parseFloat(getComputedStyle(canvas).getPropertyValue('--snake-margin'));
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = width * pixelRatio;
    canvas.height = height * pixelRatio;
    context.scale(pixelRatio, pixelRatio);
    const origin = margin + cellSize / 2;
    const columnGap = (width - 2 * origin) / Math.max(1, columns - 1);
    const rowGap = (height - 2 * origin) / Math.max(1, rows - 1);
    const toPixels = ([column, row]) => [origin + column * columnGap, origin + row * rowGap];
    const state = playback.current;
    const last = path.length - 1;
    let frame;
    let previous;

    const animate = (time) => {
      state.elapsed += Math.min(34, time - (previous ?? time));
      previous = time;
      if (state.elapsed >= 0) {
        const progress = Math.min(last, state.elapsed / STEP_MS);
        context.clearRect(0, 0, width, height);
        drawSnake(context, path, progress, toPixels);
        const index = Math.floor(progress);
        if (index > state.lastVisited) {
          state.lastVisited = index;
          callbacks.current.onVisit(...path[index]);
        }
        if (index === last) {
          callbacks.current.onFinish();
          return;
        }
      }
      frame = requestAnimationFrame(animate);
    };

    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [ref, columns, rows, path, paused, isIntersecting]);

  return <canvas className="game-snake-layer" aria-hidden="true" ref={ref} />;
}
