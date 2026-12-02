import React from 'react';
import { prerenderToNodeStream } from 'react-dom/static';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LazyMotion, domAnimation } from 'framer-motion';
import { Toaster } from 'sonner';
import App from './App';

// Build-time rendering only. Public API data still loads in the browser.
// The static renderer waits for lazy routes, so no loading placeholder is sent.
export async function renderPage(pathname: string): Promise<string> {
  const client = new QueryClient();
  try {
    const page = (
      <React.StrictMode>
        <QueryClientProvider client={client}>
          <LazyMotion features={domAnimation} strict>
            <StaticRouter location={pathname}>
              <App />
            </StaticRouter>
          </LazyMotion>
          <Toaster position="top-center" richColors />
        </QueryClientProvider>
      </React.StrictMode>
    );
    const { prelude } = await prerenderToNodeStream(page);
    // Resolve lazy page modules, then serialize their completed tree without
    // streamed placeholder scripts that could move the footer after first paint.
    for await (const chunk of prelude) { void chunk; }
    const markup = renderToString(page);
    if (markup.includes('id="S:') || markup.includes('<!--$?-->') || markup.includes('<!--$!-->')) {
      throw new Error(`The initial HTML for ${pathname} contains an unresolved page`);
    }
    return markup;
  } finally {
    client.clear();
  }
}
