import { Route, Routes, useLocation } from 'react-router-dom';
import { lazy, useEffect } from 'react';

import { ROUTES, SITE_ORIGIN } from './routes/path';
import { useSiteMotion } from './hooks/useSiteMotion';
import { Layout } from './Components/layout';

const HomePage = lazy(() => import('./Components/pages/HomePage'));

const AboutPage = lazy(() => import('./Components/pages/AboutPage'));
const AdmissionsPage = lazy(() => import('./Components/pages/AdmissionPage'));
const BlogPage = lazy(() => import('./Components/pages/BlogPage'));
const ContactPage = lazy(() => import('./Components/pages/ContactPage'));
const EnrollmentPage = lazy(() => import('./Components/pages/EnrollmentPage'));
const GalleryPage = lazy(() => import('./Components/pages/GalleryPage'));
const NotFoundPage = lazy(() => import('./Components/pages/NotFoundPage'));
const ProgramsPage = lazy(() => import('./Components/pages/ProgramPage'));
const TeamPage = lazy(() => import('./Components/pages/TeamPage'));
const EventsPage = lazy(() => import('./Components/events/EventPage'));
const EventDetailsPage = lazy(() => import('./Components/events/EventDetailsPage'));


function AppRoutes() {
  const { pathname } = useLocation();
  useSiteMotion(pathname);

  // Keep the build-time canonical in sync with client-side navigation.
  useEffect(() => {
    const path = pathname.toLowerCase().replace(/\/+$/, '') || '/';
    const route = Object.values(ROUTES).find((value) => value === path);
    const link = document.head.querySelector<HTMLLinkElement>('#page-canonical');
    if (!route) {
      link?.remove();
      return;
    }
    const canonical = link ?? document.createElement('link');
    canonical.id = 'page-canonical';
    canonical.rel = 'canonical';
    canonical.href = SITE_ORIGIN + route;
    if (!link) document.head.append(canonical);
  }, [pathname]);

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path={ROUTES.HOME} element={<HomePage />} />
        <Route path={ROUTES.ABOUT} element={<AboutPage />} />
        <Route path={ROUTES.PROGRAMS} element={<ProgramsPage />} />
        <Route path={ROUTES.ADMISSIONS} element={<AdmissionsPage />} />
        <Route path={ROUTES.ENROLL} element={<EnrollmentPage />} />
        <Route path={ROUTES.TEAM} element={<TeamPage />} />
        <Route path={ROUTES.GALLERY} element={<GalleryPage />} />
        <Route path={ROUTES.EVENTS} element={<EventsPage />} />
        <Route path="/events/:id" element={<EventDetailsPage/>} />
        <Route path={ROUTES.BLOG} element={<BlogPage />} />
        <Route path={ROUTES.CONTACT} element={<ContactPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return <AppRoutes />;
}
