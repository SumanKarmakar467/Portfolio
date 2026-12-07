import React, { useEffect, useMemo, useRef, useState } from 'react';
import useIntersectionObserver from '../hooks/useIntersectionObserver';
import './GameSnake.css';

const STEP_MS = 105;
const BODY_LENGTH = 8;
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

export default function GameSnake({ columns, rows = 7, targets, paused, onVisit, onFinish }) {
  const path = useMemo(() => buildPath(targets), [targets]);
  const { ref, isIntersecting } = useIntersectionObserver({ rootMargin: '0px' });
  const [step, setStep] = useState(-1);
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);
  const callbacks = useRef({ onVisit, onFinish });

  useEffect(() => {
    callbacks.current = { onVisit, onFinish };
  }, [onVisit, onFinish]);

  useEffect(() => {
    setStep(-1);
  }, [path]);

  useEffect(() => {
    const onVisibility = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    if (paused || !pageVisible || !isIntersecting || step >= path.length - 1) return undefined;
    const timer = window.setTimeout(() => setStep((current) => current + 1), step < 0 ? 480 : STEP_MS);
    return () => window.clearTimeout(timer);
  }, [paused, pageVisible, isIntersecting, step, path]);

  useEffect(() => {
    if (!path[step]) return undefined;
    const timer = window.setTimeout(() => {
      callbacks.current.onVisit(...path[step]);
      if (step === path.length - 1) callbacks.current.onFinish();
    }, step === 0 ? 0 : STEP_MS - 14);
    return () => window.clearTimeout(timer);
  }, [path, step]);

  return (
    <div className="game-snake-layer" aria-hidden="true" ref={ref}>
      {step >= 0 && Array.from({ length: Math.min(BODY_LENGTH, step + 1) }, (_, index) => {
        const [column, row] = path[step - index] ?? path[0];
        return (
          <span
            key={index}
            className={`game-snake-seg${index === 0 ? ' game-snake-head' : ''}`}
            style={{
              left: `${(column / Math.max(columns - 1, 1)) * 100}%`,
              top: `${(row / Math.max(rows - 1, 1)) * 100}%`,
              opacity: 1 - index * .095,
            }}
          />
        );
      })}
    </div>
  );
}
