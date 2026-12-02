import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import * as motion from 'framer-motion/m';
import { AnimatePresence } from 'framer-motion';

import { NAV_ITEMS } from '@/lib/constants/navigation';
import { cn } from '@/lib/utils';
import { Brand, Container, Icon, SiteLink } from '../Common';
import { SCHOOL_DETAILS } from '@/data/schoolDetails';

export function Header() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const drawerRef = useRef<HTMLElement>(null);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);

    requestAnimationFrame(() => {
      drawerRef.current?.querySelector<HTMLAnchorElement>('a')?.focus();
    });

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1200px)');
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const isActive = (path: string) =>
    pathname === path || (path === '/admissions' && pathname === '/enroll');

  return (
    <header
      className={cn(
        'sticky top-0 z-50 bg-[#fffaf2] transition-all duration-300',
        scrolled &&
          'shadow-[0_8px_30px_rgba(38,60,114,0.08)]',
      )}
    >
      {/* ================= TOP BAR ================= */}
      <div className="hidden bg-[#263c72] text-white 2xl:block">
        <Container className="flex min-h-[42px] items-center justify-between gap-3 py-1.5 text-[12px] lg:gap-4 lg:text-[13px]">
          <div className="flex min-w-0 items-center gap-5">
            <span className="inline-flex items-center gap-2 truncate">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10">
                <Icon name="pin" size={13} />
              </span>
              <span className="truncate">{SCHOOL_DETAILS.address.short}</span>
            </span>

            <a
              href={`mailto:${SCHOOL_DETAILS.email}`}
              className="hidden truncate text-white/80 transition hover:text-[#f6d6a9] lg:inline"
            >
              {SCHOOL_DETAILS.email}
            </a>
          </div>

          <div className="flex flex-none items-center gap-5">
            <a
              href={SCHOOL_DETAILS.phoneLink}
              className="inline-flex items-center gap-2 whitespace-nowrap transition hover:text-[#f6d6a9]"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10">
                <Icon name="phone" size={13} />
              </span>
              {SCHOOL_DETAILS.phone}
            </a>

            <span className="hidden items-center gap-2 whitespace-nowrap text-white/80 lg:inline-flex">
              <Icon name="clock" size={14} />
              {SCHOOL_DETAILS.compactHours}
            </span>
          </div>
        </Container>
      </div>

      {/* ================= MAIN NAVBAR ================= */}
      <div
        className={cn(
          'border-b border-[#eee5d6] bg-[#fffaf2]/95 backdrop-blur-xl transition-all duration-300',
          scrolled && 'bg-[#fffaf2]/95',
        )}
      >
        <Container className="flex min-h-[64px] items-center justify-between gap-2 py-2 sm:min-h-[72px] sm:gap-3 xl:min-h-[78px] 2xl:min-h-[84px]">
          {/* Brand */}
          <motion.div
            initial={{ opacity: 1, x: 0 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="min-w-0 shrink-0"
          >
            <Brand />
          </motion.div>

          {/* ================= DESKTOP NAV ================= */}
          <nav
            className="hidden min-w-0 flex-1 items-center justify-center gap-0.5 min-[1200px]:flex 2xl:gap-1"
            aria-label="Main navigation"
          >
            {NAV_ITEMS.map((item, index) => {
              const active = isActive(item.path);

              return (
                <motion.div
                  key={item.path}
                  initial={{ opacity: 1, y: 0 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.4,
                    delay: index * 0.05,
                  }}
                >
                  <SiteLink
                    to={item.path}
                    className={cn(
                       'group relative flex items-center whitespace-nowrap rounded-full px-2 py-2 text-[11px] font-semibold transition-all duration-300 min-[1360px]:px-2.5 min-[1360px]:text-[12px] 2xl:px-3.5 2xl:text-[13px]', 
                      active
                        ? 'bg-[#e9f2e4] text-[#263c72]'
                        : 'text-[#526071] hover:bg-[#fff0e6] hover:text-[#d87854]',
                    )}
                  >
                    {item.label}

                    <motion.span
                      className="absolute bottom-1.5 left-1/2 h-1 rounded-full bg-[#e58b67]"
                      initial={{ width: 0 }}
                      animate={{
                        width: active ? '20px' : '0px',
                        x: '-50%',
                      }}
                      whileHover={{ width: '20px' }}
                      transition={{ duration: 0.25 }}
                    />
                  </SiteLink>
                </motion.div>
              );
            })}
          </nav>

          {/* Desktop CTA */}
          <motion.div
            initial={{ opacity: 1, x: 0 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="hidden shrink-0 min-[1200px]:block"
          >
            <SiteLink
              to="/contact?reason=School%20visit#message"
              className="group inline-flex items-center gap-1.5 rounded-full bg-[#b94a1f] px-2.5 py-2.5 text-[11px] font-bold text-white shadow-[0_4px_14px_rgba(229,139,103,0.2)] transition-all duration-300 hover:-translate-y-1 hover:bg-[#a4401b] hover:shadow-lg 2xl:gap-2 2xl:px-5 2xl:text-sm"
            >
              <span>Visit our school</span>
              <span className="transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </SiteLink>
          </motion.div>

          {/* ================= MOBILE MENU BUTTON ================= */}
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#e9e3d7] bg-white text-[#263c72] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#e9f2e4] active:scale-95 min-[1200px]:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-nav"
          >
            <Icon name={open ? 'close' : 'menu'} size={25} />
          </button>
        </Container>
      </div>

      {/* ================= MOBILE OVERLAY ================= */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 bg-[#263c72]/35 backdrop-blur-sm min-[1200px]:hidden"
            aria-hidden="true"
            onClick={() => setOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* ================= MOBILE DRAWER ================= */}
      <motion.aside
        id="mobile-nav"
        ref={drawerRef}
        initial={false}
        animate={open ? 'open' : 'closed'}
        variants={{
          open: {
            x: 0,
            transition: {
              type: 'spring',
              stiffness: 300,
              damping: 30,
            },
          },
          closed: {
            x: '100%',
            transition: {
              duration: 0.3,
              ease: 'easeInOut',
            },
          },
        }}
        className="fixed inset-y-0 right-0 z-50 flex h-[100dvh] w-[min(92vw,400px)] max-w-full flex-col overflow-hidden border-l border-[#eee5d6] bg-[#fffaf2] shadow-2xl min-[1200px]:hidden"
        aria-hidden={open ? undefined : true}
        inert={!open}
      >
        {/* Drawer decorative background */}
        <div className="pointer-events-none absolute -right-20 top-28 h-56 w-56 rounded-full bg-[#e9f2e4]/70" />
        <div className="pointer-events-none absolute -left-16 bottom-28 h-48 w-48 rounded-full bg-[#fff0e6]/80" />

        {/* Drawer Header */}
        <div className="relative flex shrink-0 items-center justify-between border-b border-[#eee5d6] px-4 py-3 sm:px-5 sm:py-4">
          <Brand />

          <button
            type="button"
            onClick={() => setOpen(false)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#e9f2e4] text-[#263c72] transition hover:bg-[#dce9d5] active:scale-95"
            aria-label="Close menu"
          >
            <Icon name="close" size={24} />
          </button>
        </div>

        {/* Contact info */}
        <div className="relative shrink-0 border-b border-[#eee5d6] bg-[#f1f6ed] px-3 py-2 sm:px-5 sm:py-3">
          <a
            href={SCHOOL_DETAILS.phoneLink}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#526071] transition hover:bg-white hover:text-[#263c72]"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#e58b67]">
              <Icon name="phone" size={15} />
            </span>
            {SCHOOL_DETAILS.phone}
          </a>

          <a
            href={`mailto:${SCHOOL_DETAILS.email}`}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#526071] transition hover:bg-white hover:text-[#263c72]"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#e58b67]">
              <Icon name="mail" size={15} />
            </span>
            <span className="truncate">{SCHOOL_DETAILS.email}</span>
          </a>
        </div>

        {/* Navigation Links */}
        <nav
          className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4 sm:px-4 sm:py-5"
          aria-label="Mobile navigation"
        >
          <p className="mb-4 px-3 text-xs font-bold uppercase tracking-[0.18em] text-[#a0a5af]">
            Explore our school
          </p>

          <motion.ul
            variants={{
              open: {
                transition: {
                  staggerChildren: 0.06,
                  delayChildren: 0.08,
                },
              },
              closed: {},
            }}
            className="space-y-1.5 sm:space-y-2"
          >
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.path);

              return (
                <motion.li
                  key={item.path}
                  variants={{
                    open: {
                      opacity: 1,
                      x: 0,
                    },
                    closed: {
                      opacity: 0,
                      x: 20,
                    },
                  }}
                >
                  <SiteLink
                    to={item.path}
                    onClick={() => setOpen(false)}
                    className={cn(
                       'flex min-h-11 items-center justify-between rounded-2xl px-3 py-3 text-sm font-semibold transition-all duration-300 sm:px-4 sm:py-3.5 sm:text-[15px]', 
                      active
                        ? 'bg-[#e9f2e4] text-[#263c72] shadow-sm'
                        : 'text-[#526071] hover:bg-white hover:text-[#e58b67]',
                    )}
                  >
                    <span>{item.label}</span>

                    <span
                      className={cn(
                        'flex h-8 w-8 items-center justify-center rounded-full transition',
                        active
                          ? 'bg-white text-[#e58b67]'
                          : 'bg-white/70 text-[#a0a5af]',
                      )}
                    >
                      <Icon name="arrow" size={15} />
                    </span>
                  </SiteLink>
                </motion.li>
              );
            })}
          </motion.ul>

          {/* Decorative element */}
          <div className="mt-5 rounded-[25px] bg-[#fff0e6] p-4 sm:mt-8 sm:p-5">
            <div className="mb-3 flex items-center gap-3">
              <span className="text-3xl">🌱</span>
              <p className="font-serif text-lg font-bold text-[#263c72]">
                Little steps, big dreams
              </p>
            </div>
            <p className="text-sm leading-relaxed text-[#697586]">
              Every child deserves a joyful beginning. Discover the Montessori
              experience with us.
            </p>
          </div>
        </nav>

        {/* Drawer CTA */}
        <div className="relative shrink-0 border-t border-[#eee5d6] bg-[#fffaf2] p-3 sm:p-5">
          <SiteLink
            to="/contact?reason=School%20visit#message"
            onClick={() => setOpen(false)}
            className="group flex w-full items-center justify-center gap-3 rounded-full bg-[#e58b67] px-6 py-4 text-sm font-bold text-white shadow-[0_6px_18px_rgba(229,139,103,0.25)] transition-all duration-300 hover:-translate-y-1 hover:bg-[#d87854] hover:shadow-lg"
          >
            Schedule a Visit
            <span className="transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </SiteLink>
        </div>
      </motion.aside>
    </header>
  );
}
