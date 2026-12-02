import { Outlet } from 'react-router-dom';
import { Suspense } from 'react';
import { ReadingProgress } from './ReadingProgress';
import { Header } from './Header';
import { Partners } from './Partners';
import { Footer } from './Footer';

export function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <ReadingProgress />
      <Header />
      <main className="flex-1">
        <Suspense fallback={<div className="min-h-[50vh]" role="status" aria-label="Loading page" />}>
          <Outlet />
        </Suspense>
      </main>
      <Partners />
      <Footer />
    </div>
  );
}
