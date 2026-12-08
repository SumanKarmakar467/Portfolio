import { useEffect, useState } from 'react';

export default function useTheme() {
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
  }, []);

  const toggleTheme = () => {
    const root = document.documentElement;
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.dataset.theme = next;
    const background = getComputedStyle(root).getPropertyValue('--bg-primary').trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', background);
    setTheme(next);

    try {
      localStorage.setItem('theme', next);
    } catch {
      // The selected theme still applies if storage is disabled.
    }
  };

  return { theme, toggleTheme };
}
