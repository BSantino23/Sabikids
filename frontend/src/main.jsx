import { StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

function Startup({ onMounted }) {
  useEffect(onMounted, [onMounted]);
  return <App />;
}

export function mountApp({ onMounted, onError }) {
  const root = createRoot(document.getElementById('root'), {
    onUncaughtError: onError,
  });
  root.render(
    <StrictMode>
      <Startup onMounted={onMounted} />
    </StrictMode>,
  );
}
