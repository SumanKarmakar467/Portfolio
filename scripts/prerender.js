import { readFile, writeFile } from 'node:fs/promises';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

const vite = await createServer({
  mode: 'production',
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
});

try {
  const { default: App } = await vite.ssrLoadModule('/src/App.jsx');
  const htmlFile = new URL('../dist/index.html', import.meta.url);
  const document = await readFile(htmlFile, 'utf8');
  const entry = '<div id="root"></div>';
  if (!document.includes(entry)) throw new Error('The built HTML is missing the portfolio root.');
  const markup = renderToString(createElement(App));
  await writeFile(htmlFile, document.replace(entry, () => `<div id="root">${markup}</div>`));
  console.log('Pre-rendered the portfolio into dist/index.html.');
} finally {
  await vite.close();
}
