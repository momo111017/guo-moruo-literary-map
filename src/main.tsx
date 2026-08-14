import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

function App() {
  return <main id="app" aria-label="文脉行旅郭沫若文学地图" />;
}

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('未找到应用根节点 #root');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
