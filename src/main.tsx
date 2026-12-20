import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';

import '@fontsource/outfit/500.css';
import '@fontsource/outfit/600.css';
import '@fontsource/outfit/700.css';
import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';

import './styles/tokens.css';
import './styles/global.css';
import './styles/layout.css';
import './styles/scene.css';

import { App } from './App.tsx';

const rootElement = document.getElementById('root');
if (rootElement === null) {
  throw new Error('Missing #root element in index.html');
}

/*
 * useTransitions={false}: navigations render immediately instead of inside a React
 * transition. Otherwise the URL can change before the page does, and an arrow key
 * pressed in between would act on the previous step. The course loads no data, so
 * transitions bring nothing here.
 */
createRoot(rootElement).render(
  <StrictMode>
    <BrowserRouter useTransitions={false}>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
