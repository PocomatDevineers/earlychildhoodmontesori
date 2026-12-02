import * as motion from 'framer-motion/m';

import { SCHOOL_DETAILS, SCHOOL_MAP_URL, SITE_NAME } from '@/lib/constants';
import { FOOTER_PROGRAM_LINKS, FOOTER_QUICK_LINKS } from '@/lib/constants/navigation';
import { Brand, Container, Icon, SiteLink } from '../Common';

const fadeUp = {
  hidden: { opacity: 0, y: 25 },
  visible: { opacity: 1, y: 0 },
};

export function Footer() {
  return (
    <footer className="relative isolate overflow-hidden bg-[#263c72] text-[#e8edf7]">
      {/* Decorative background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 50, repeat: Infinity, ease: 'linear' }}
          className="absolute -right-24 -top-28 text-[300px] leading-none text-white/[0.025]"
        >
          ✳
        </motion.div>

        <motion.div
          animate={{ y: [0, -15, 0], rotate: [0, 5, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -left-20 bottom-20 h-72 w-72 rounded-full bg-[#a8c89a]/10 blur-3xl"
        />

        <div className="absolute right-0 top-0 h-full w-full bg-[radial-gradient(circle_at_80%_20%,rgba(246,214,169,0.07),transparent_35%)]" />
      </div>

      <Container className="relative">
        {/* ================= FOOTER MAIN ================= */}
        <div className="py-14 md:py-20">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={{
              visible: {
                transition: {
                  staggerChildren: 0.12,
                },
              },
            }}
            className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-[1.7fr_1fr_1.15fr_1.5fr] lg:gap-10"
          >
            {/* BRAND */}
            <motion.div variants={fadeUp}>
              <Brand light />

              <p className="mt-5 max-w-[340px] text-[15px] leading-relaxed text-[#d6dff0]">
                Nurturing curious minds through child-centered Montessori
                education. A little place where big dreams begin and little
                discoveries become lifelong adventures.
              </p>

              {/* Decorative tags */}
              <div className="mt-6 flex flex-wrap gap-2">
                {['🌱 Explore', '🎨 Create', '✨ Grow'].map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-white/10 bg-white/[0.07] px-3 py-2 text-xs font-medium text-white/85"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </motion.div>

            {/* QUICK LINKS */}
            <motion.div variants={fadeUp}>
              <h3 className="mb-5 flex items-center gap-3 font-serif text-lg font-bold text-white">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f6d6a9] text-[#263c72]">
                  <Icon name="arrow" size={17} />
                </span>
                Quick Links
              </h3>

              <ul className="space-y-3">
                {FOOTER_QUICK_LINKS.map((item) => (
                  <li key={item.path}>
                    <SiteLink
                      to={item.path}
                      className="group flex items-center gap-2 text-sm text-[#d6dff0] transition-all duration-300 hover:translate-x-1.5 hover:text-[#f6d6a9]"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-[#a8c89a] transition-all group-hover:scale-150 group-hover:bg-[#f6d6a9]" />
                      {item.label}
                    </SiteLink>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* PROGRAMS */}
            <motion.div variants={fadeUp}>
              <h3 className="mb-5 flex items-center gap-3 font-serif text-lg font-bold text-white">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e9f2e4] text-[#263c72]">
                  <Icon name="book" size={17} />
                </span>
                Our Programs
              </h3>

              <ul className="space-y-3">
                {FOOTER_PROGRAM_LINKS.map((item) => (
                  <li key={item.path}>
                    <SiteLink
                      to={item.path}
                      className="group flex items-center gap-2 text-sm text-[#d6dff0] transition-all duration-300 hover:translate-x-1.5 hover:text-[#f6d6a9]"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-[#a8c89a] transition-all group-hover:scale-150 group-hover:bg-[#f6d6a9]" />
                      {item.label}
                    </SiteLink>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* CONTACT */}
            <motion.div variants={fadeUp}>
              <h3 className="mb-5 flex items-center gap-3 font-serif text-lg font-bold text-white">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f6d6a9] text-[#263c72]">
                  <Icon name="phone" size={17} />
                </span>
                Get in Touch
              </h3>

              <div className="space-y-3">
                {/* Address */}
                <a
                  href={SCHOOL_MAP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.05] p-3.5 transition-all duration-300 hover:border-[#f6d6a9]/30 hover:bg-white/[0.09]"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f6d6a9] text-[#263c72] transition-transform group-hover:scale-105">
                    <Icon name="pin" size={18} />
                  </span>

                  <div className="min-w-0">
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-white/50">
                      Our location
                    </p>
                    <p className="text-sm leading-relaxed text-[#d6dff0] transition group-hover:text-white">
                      {SCHOOL_DETAILS.address.short}
                    </p>
                  </div>
                </a>

                {/* Phone */}
                <a
                  href={SCHOOL_DETAILS.phoneLink}
                  className="group flex gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.05] p-3.5 transition-all duration-300 hover:border-[#a8c89a]/30 hover:bg-white/[0.09]"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e9f2e4] text-[#263c72] transition-transform group-hover:scale-105">
                    <Icon name="phone" size={18} />
                  </span>

                  <div className="min-w-0">
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-white/50">
                      Call us
                    </p>
                    <p className="text-sm text-[#d6dff0] transition group-hover:text-white">
                      {SCHOOL_DETAILS.phone}
                    </p>
                  </div>
                </a>

                {/* Email */}
                <a
                  href={`mailto:${SCHOOL_DETAILS.email}`}
                  className="group flex gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.05] p-3.5 transition-all duration-300 hover:border-[#d9b8e8]/30 hover:bg-white/[0.09]"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f4e9f7] text-[#263c72] transition-transform group-hover:scale-105">
                    <Icon name="mail" size={18} />
                  </span>

                  <div className="min-w-0">
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-white/50">
                      Email us
                    </p>
                    <p className="break-all text-sm text-[#d6dff0] transition group-hover:text-white">
                      {SCHOOL_DETAILS.email}
                    </p>
                  </div>
                </a>

                {/* Working hours */}
                <div className="flex gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.05] p-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e8efff] text-[#263c72]">
                    <Icon name="clock" size={18} />
                  </span>

                  <div className="min-w-0">
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-white/50">
                      School hours
                    </p>
                    <p className="text-sm leading-relaxed text-[#d6dff0]">
                      {SCHOOL_DETAILS.workingDays}
                      <br />
                      {SCHOOL_DETAILS.workingHours}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* ================= CONTRIBUTORS ================= */}
        <div className="border-t border-white/10 py-8 md:py-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative overflow-hidden rounded-[28px] border border-white/[0.08] bg-white/[0.045] px-5 py-7 md:px-8 md:py-9"
          >
            {/* Contributors decorative */}
            <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[#f6d6a9]/[0.06]" />

            <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              {/* Left */}
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <span className="text-xl">✨</span>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f6d6a9]">
                    Crafted with care
                  </p>
                </div>

                <h3 className="font-serif text-xl font-bold text-white md:text-2xl">
                  Meet the contributors
                </h3>

                <p className="mt-2 max-w-[420px] text-sm leading-relaxed text-[#c8d3e6]">
                  Made with dedication, creativity and a shared vision for
                  nurturing the next generation.
                </p>
              </div>

              {/* Contributor names */}
              <div className="flex flex-wrap gap-3 md:justify-end">
                {[
                  'Manoj Sunar',
                  'Mayank Gurung',
                  'Kritagya Kumar Manandhar',
                ].map((name, index) => {
                  const initials = name
                    .split(' ')
                    .filter(Boolean)
                    .map((word) => word[0])
                    .slice(0, 2)
                    .join('')
                    .toUpperCase();

                  const colors = [
                    'bg-[#f6d6a9] text-[#263c72]',
                    'bg-[#e9f2e4] text-[#263c72]',
                    'bg-[#e8efff] text-[#263c72]',
                  ];

                  return (
                    <motion.div
                      key={name}
                      whileHover={{ y: -4 }}
                      transition={{ duration: 0.25 }}
                      className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.07] px-3 py-3 transition-colors hover:bg-white/[0.12]"
                    >
                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold ${colors[index]}`}
                      >
                        {initials}
                      </span>

                      <span className="max-w-[180px] text-sm font-semibold leading-snug text-white">
                        {name}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>

        {/* ================= COPYRIGHT ================= */}
        <div className="border-t border-white/10 py-5">
          <div className="flex flex-col gap-3 text-xs text-[#c0cbe0] md:flex-row md:items-center md:justify-between md:text-sm">
            <p className="text-center md:text-left">
              {SITE_NAME.copyright}
            </p>

            <p className="text-center text-[#aebbd3] md:text-right">
              Made with <span className="text-[#f6d6a9]">♥</span> for little
              learners
            </p>
          </div>
        </div>
      </Container>
    </footer>
  );
}