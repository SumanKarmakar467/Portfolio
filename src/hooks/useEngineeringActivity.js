import { useEffect, useState } from 'react';
import useIntersectionObserver from './useIntersectionObserver';

const cacheLifetime = 5 * 60 * 1000;

function readCache(key) {
  try {
    const cached = JSON.parse(sessionStorage.getItem(key));
    return cached?.timestamp && cached.data ? cached : null;
  } catch {
    return null;
  }
}

export async function activityJson(url, signal) {
  const deadline = new AbortController();
  const cancel = () => deadline.abort();
  const timer = setTimeout(cancel, 5500);
  if (signal.aborted) cancel();
  signal.addEventListener('abort', cancel, { once: true });
  try {
    const response = await fetch(url, { signal: deadline.signal });
    if (!response.ok) throw new Error('Activity is unavailable');
    return await response.json();
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', cancel);
  }
}

export default function useEngineeringActivity(key, load) {
  const { ref, hasIntersected } = useIntersectionObserver({ threshold: 0, rootMargin: '0px 0px 240px' });
  const [request, setRequest] = useState(0);
  const [snapshot, setSnapshot] = useState({ data: null, savedAt: null, loading: true, failed: false });

  useEffect(() => {
    if (!hasIntersected) return undefined;
    const cached = readCache(key);
    const fresh = cached && Date.now() - cached.timestamp < cacheLifetime;
    if (cached) {
      setSnapshot({ data: cached.data, savedAt: cached.timestamp, loading: !fresh || request > 0, failed: false });
      if (fresh && !request) return undefined;
    } else {
      setSnapshot((previous) => ({ ...previous, loading: true, failed: false }));
    }

    const abort = new AbortController();
    load(abort.signal).then((data) => {
      if (abort.signal.aborted) return;
      const timestamp = Date.now();
      if (!data.partial) {
        try { sessionStorage.setItem(key, JSON.stringify({ data, timestamp })); } catch { /* Storage may be unavailable. */ }
      }
      setSnapshot({ data, savedAt: timestamp, loading: false, failed: false });
    }).catch(() => {
      if (!abort.signal.aborted) setSnapshot((previous) => ({ ...previous, loading: false, failed: true }));
    });

    return () => abort.abort();
  }, [hasIntersected, key, load, request]);

  return { ref, ...snapshot, retry: () => setRequest((value) => value + 1) };
}
