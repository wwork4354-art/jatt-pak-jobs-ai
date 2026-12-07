import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

try {
  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
    registerSW({
      immediate: true,
      onRegisterError() {
        // Silently ignore service worker registration restrictions inside preview iframes
      },
    });
  }
} catch {
  // Ignore runtime errors if service worker registration is blocked in embedded contexts
}

createRoot(document.getElementById('root')!).render(<App />);
