import { createRoot } from 'react-dom/client';

import { setBaseUrl } from '@workspace/api-client-react';
import App from './App';

// When the frontend is hosted separately from the API (e.g. Vercel + Render),
// VITE_API_URL points at the API origin, e.g. https://pyde-api.onrender.com
if (import.meta.env.VITE_API_URL) setBaseUrl(import.meta.env.VITE_API_URL);
import { ErrorBoundary } from '@/components/error-boundary';

import './index.css';

createRoot(document.getElementById('root')!, {
  // Keeps caught errors off reportError(), which would raise the dev overlay.
  onCaughtError: (error, errorInfo) => {
    console.error(error, errorInfo.componentStack);
  },
}).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>,
);
