import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { LazyMotion, domAnimation } from 'framer-motion';
import App from './App';

import './styles/index.css';
import { queryClient } from './lib/apiClient/query-client';

const application = (
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <LazyMotion features={domAnimation} strict>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </LazyMotion>
      <Toaster position="top-center" richColors />
    </QueryClientProvider>
  </React.StrictMode>
);

const root = document.getElementById('root')!;
const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
if (root.dataset.prerendered === pathname) {
  if (window.location.pathname !== pathname) {
    window.history.replaceState(window.history.state, '', `${pathname}${window.location.search}${window.location.hash}`);
  }
  ReactDOM.hydrateRoot(root, application);
} else {
  // Keep normal client rendering for development and all other routes.
  root.replaceChildren();
  root.removeAttribute('data-prerendered');
  ReactDOM.createRoot(root).render(application);
}
