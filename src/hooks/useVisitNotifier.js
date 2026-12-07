import { useEffect } from 'react';

const visitKey = 'discord_notified';

export default function useVisitNotifier() {
  useEffect(() => {
    const controller = new AbortController();
    const notify = () => {
      try {
        if (sessionStorage.getItem(visitKey)) return;
        sessionStorage.setItem(visitKey, 'true');
      } catch {
        return;
      }
      fetch('/api/notify', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ event: 'portfolio.visit' }),
        signal: controller.signal,
      }).catch(() => { /* A failed visit notification does not affect navigation. */ });
    };
    const timer = setTimeout(notify, 1700);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, []);
}
