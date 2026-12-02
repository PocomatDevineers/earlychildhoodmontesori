import { asset } from '@/lib/utils';
import { FEATURES, WELCOME_PHOTOS } from '@/lib/constants';
import { useListTestimonials } from '@/hooks/usePublicApi';
import { Container, Icon, SectionHeading, SiteLink } from '../Common';
import { JourneySection, ProgramCards, TestimonialsCarousel } from '../Sections';
import * as motion from 'framer-motion/m';

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0 },
};

const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

// Reusable scroll reveal
function Reveal({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.7,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export default function HomePage() {
  const { data, isLoading, error } = useListTestimonials();

  const testimonials = (data?.data ?? []).filter(
    (t) => t.status === 'approved' && t.consentToPublish,
  );

  return (
    <>
      {/* ================= HERO ================= */}
      <section className="relative isolate overflow-hidden bg-[#fff8ed]">
        {/* Background decorations */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <motion.div
            animate={{ rotate: [0, 10, 0], y: [0, -12, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -left-20 top-20 h-64 w-64 rounded-full bg-[#fce4d6] opacity-60 blur-[2px]"
          />

          <motion.div
            animate={{ y: [0, 15, 0], rotate: [0, -10, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute right-0 top-0 h-72 w-72 rounded-full bg-[#dce9ff] opacity-20 blur-[2px]"
          />

          <div className="absolute bottom-0 left-0 h-40 w-full bg-gradient-to-t from-[#fff8ed] to-transparent" />
        </div>

        <Container className="relative">
          <div className="grid min-h-0 items-center gap-10 py-10 sm:gap-12 sm:py-14 lg:py-20 xl:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] xl:gap-10 2xl:gap-16">
            {/* Hero text */}
            <motion.div
              initial={{ opacity: 1, x: 0 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="relative z-10 mx-auto w-full max-w-[680px] xl:mx-0"
            >
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.6 }}
                className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#f0d9b8] bg-white/80 px-4 py-2 shadow-sm"
              >
                <span className="text-xl">🌱</span>
                <span className="text-sm font-semibold tracking-wide text-[#4d6b3f]">
                  A LITTLE PLACE FOR BIG DREAMS
                </span>
              </motion.div>

              <h1 className="font-serif text-[clamp(45px,7vw,84px)] font-bold leading-[1.05] tracking-tight text-[#263c72]">
                Growing
                <span className="relative inline-block text-[#bf4f24]">
                  {' '}
                  curious
                  <motion.span
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.7, delay: 0.7 }}
                    className="absolute -bottom-1 left-0 h-2 w-full origin-left rounded-full bg-[#f5c77e]"
                  />
                </span>
                <br />
                little minds.
              </h1>

              <motion.p
                initial={{ opacity: 1, y: 0 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.6 }}
                className="mt-7 max-w-[520px] text-lg leading-relaxed text-[#596578] md:text-xl"
              >
                Where little hands explore, big ideas bloom, and every child
                discovers the joy of learning at their own pace.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.6 }}
                className="mt-9 flex flex-wrap gap-4"
              >
                <SiteLink
                  to="/contact?reason=School%20visit#message"
                  className="group inline-flex items-center justify-center gap-2 rounded-full bg-[#b94a1f] px-7 py-4 font-semibold text-white shadow-[0_8px_20px_rgba(229,139,103,0.25)] transition hover:-translate-y-1 hover:bg-[#a4401b] hover:shadow-lg"
                >
                  Come visit us
                  <span className="transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </SiteLink>

                <SiteLink
                  to="/programs"
                  className="inline-flex items-center justify-center rounded-full border-2 border-[#263c72]/15 bg-white px-7 py-4 font-semibold text-[#263c72] transition hover:-translate-y-1 hover:border-[#263c72] hover:shadow-lg"
                >
                  Explore programs
                </SiteLink>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.9 }}
                className="mt-10 flex items-center gap-3"
              >
                <div className="flex -space-x-3">
                  {WELCOME_PHOTOS.slice(0, 3).map((photo, i) => (
                    <img
                      key={i}
                      src={asset(photo.image)}
                      alt=""
                      className="h-11 w-11 rounded-full border-[3px] border-[#fff8ed] object-cover"
                    />
                  ))}
                </div>

                <div>
                  <p className="text-sm font-bold text-[#263c72]">
                    A community that cares
                  </p>
                  <p className="text-xs text-[#4b5563]">
                    Happy children. Happy families.
                  </p>
                </div>
              </motion.div>
            </motion.div>

            {/* Hero image */}
            <div className="relative mx-auto w-full max-w-[760px] px-2 sm:px-4 xl:max-w-none xl:px-0">
              <motion.div
                initial={{ opacity: 1, scale: 1, y: 0 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.3 }}
                className="relative"
              >
                {/* Decorative frame */}
                <div className="absolute -inset-2 rotate-2 rounded-[28px] bg-[#f6d6a9] sm:-inset-3 sm:rounded-[36px] lg:-inset-4 lg:rounded-[42px]" />

                <div className="relative overflow-hidden rounded-[24px] border-4 border-white bg-[#f6f0e6] shadow-[0_25px_70px_rgba(39,60,114,0.18)] sm:rounded-[32px] sm:border-[6px] lg:rounded-[38px] lg:border-[8px]">
                  <picture>
                    <source
                      type="image/avif"
                      srcSet={`${asset('home-hero-480.avif')} 480w, ${asset('home-hero-768.avif')} 768w, ${asset('home-hero.avif')} 1000w`}
                      sizes="(min-width: 1024px) 566px, (min-width: 640px) 566px, calc(100vw - 54px)"
                    />
                    <img
                      src={asset('home-hero.webp')}
                      srcSet={`${asset('home-hero-480.webp')} 480w, ${asset('home-hero-768.webp')} 768w, ${asset('home-hero.webp')} 1000w`}
                      sizes="(min-width: 1024px) 566px, (min-width: 640px) 566px, calc(100vw - 54px)"
                      width={1000}
                      height={563}
                      loading="eager"
                      fetchPriority="high"
                      decoding="async"
                      alt="Children learning and exploring in the Montessori classroom"
                      className="block h-auto max-h-[72vh] min-h-[300px] w-full object-contain sm:min-h-[400px] lg:min-h-[500px] xl:min-h-[580px] 2xl:min-h-[640px]"
                    />
                  </picture>
                </div>

                {/* Floating decoration */}
                <motion.div
                  animate={{ y: [0, -12, 0], rotate: [0, 8, 0] }}
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="absolute -left-2 top-6 flex h-11 w-11 items-center justify-center rounded-xl bg-[#a8c89a] text-xl shadow-lg sm:-left-5 sm:top-10 sm:h-14 sm:w-14 sm:text-2xl lg:-left-7 lg:h-16 lg:w-16 lg:text-3xl"
                >
                  🌿
                </motion.div>

                <motion.div
                  animate={{ y: [0, 10, 0], rotate: [0, -8, 0] }}
                  transition={{
                    duration: 5,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="absolute -right-2 top-1/3 flex h-11 w-11 items-center justify-center rounded-full bg-[#f8ce78] text-xl shadow-lg sm:-right-4 sm:h-14 sm:w-14 sm:text-2xl lg:-right-5 lg:h-16 lg:w-16 lg:text-3xl"
                >
                  ☀️
                </motion.div>

                <motion.div
                  animate={{ y: [0, -8, 0], rotate: [0, 5, 0] }}
                  transition={{
                    duration: 5.5,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="absolute -bottom-4 left-1 max-w-[calc(100%-1rem)] rounded-xl border-2 border-white bg-[#fff] px-3 py-2 shadow-lg sm:-bottom-5 sm:-left-3 sm:rounded-2xl sm:border-4 sm:px-4 sm:py-3 lg:-bottom-6 lg:-left-4 lg:px-5 lg:py-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl sm:text-3xl">🎨</span>
                    <div>
                      <p className="font-serif font-bold text-[#263c72]">
                        Learn by doing
                      </p>
                      <p className="text-xs text-[#697586]">
                        Play. Explore. Grow.
                      </p>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  animate={{ rotate: [0, 15, 0], scale: [1, 1.08, 1] }}
                  transition={{ duration: 5, repeat: Infinity }}
                  className="absolute -bottom-3 -right-1 text-3xl sm:-bottom-4 sm:-right-2 sm:text-4xl lg:-right-3 lg:text-5xl"
                >
                  ✳
                </motion.div>
              </motion.div>
            </div>
          </div>
        </Container>
      </section>

      {/* ================= INTRO / PHILOSOPHY ================= */}
      <section className="relative overflow-hidden bg-[#fff] px-5 py-20 md:px-10 md:py-28">
        <Container>
          <Reveal>
            <div className="mb-14 text-center">
              <span className="mb-4 inline-block rounded-full bg-[#edf4e8] px-4 py-2 text-sm font-bold text-[#6b8c5e]">
                OUR PHILOSOPHY
              </span>

              <h2 className="mx-auto max-w-[900px] font-serif text-[clamp(35px,5vw,65px)] font-bold leading-tight text-[#263c72]">
                Every child is a little world waiting to{' '}
                <span className="text-[#e58b67]">discover.</span>
              </h2>
            </div>
          </Reveal>

          <div className="mx-auto max-w-[1150px]">
            <div className="grid items-center gap-12 lg:grid-cols-[1fr_280px] lg:gap-20">
              <Reveal>
                <div className="relative rounded-[30px] bg-[#fff8ed] p-8 md:p-12">
                  <span className="absolute -left-3 -top-5 text-5xl text-[#f5c77e]">
                    ✳
                  </span>

                  <p className="mb-5 font-serif text-xl font-bold italic text-[#e58b67] md:text-2xl">
                    "Radiance on undiscovered movement"
                  </p>

                  <blockquote className="font-serif text-lg leading-relaxed text-[#455267] md:text-2xl">
                    ECEC Montessori gives your child a strong basis in the most
                    formative and important years for developing into a
                    responsible, happy and fulfilled person.
                  </blockquote>

                  <div className="mt-7 flex items-center gap-3">
                    <div className="h-1 w-12 rounded-full bg-[#e58b67]" />
                    <strong className="text-sm text-[#263c72] md:text-base">
                      Dr. Maria Montessori (1870–1952)
                    </strong>
                  </div>
                </div>
              </Reveal>

              <Reveal delay={0.2}>
                <div className="relative mx-auto w-full max-w-[230px]">
                  <div className="absolute inset-0 rotate-6 rounded-[30px] bg-[#dce9ff]" />

                  <img
                    src={asset('montessori-portrait.webp')}
                    width={230}
                    height={267}
                    loading="lazy"
                    decoding="async"
                    alt="Maria Montessori"
                    className="relative mx-auto w-full rounded-[30px] bg-[#f6f0e6] object-contain"
                  />

                  <div className="absolute -bottom-5 -right-5 rounded-full bg-[#f6d6a9] p-4 text-2xl">
                    📚
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </Container>
      </section>

      {/* ================= WELCOME ================= */}
      <section className="overflow-hidden bg-[#f1f6ed] px-5 py-20 md:px-10 md:py-24">
        <Container>
          <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
            {/* Text */}
            <Reveal>
              <div>
                <span className="mb-4 inline-block rounded-full bg-white px-4 py-2 text-sm font-bold text-[#6b8c5e]">
                  WELCOME TO ECEC
                </span>

                <h2 className="mb-7 font-serif text-[clamp(36px,5vw,62px)] font-bold leading-tight text-[#263c72]">
                  Childhood is not a race.
                  <span className="text-[#e58b67]">
                    {' '}
                    It's an adventure.
                  </span>
                </h2>

                <p className="mb-5 text-lg leading-relaxed text-[#596578]">
                  For over 25 years, we've been providing exceptional Montessori
                  education to children from infancy through kindergarten. Our
                  carefully prepared environments encourage independence,
                  creativity, and a lifelong love of learning.
                </p>

                <p className="mb-8 text-lg leading-relaxed text-[#596578]">
                  Founded on the principles of Dr. Maria Montessori, we respect
                  each child as a unique individual and support their natural
                  development through hands-on exploration and discovery.
                </p>

                <SiteLink
                  to="/about"
                  className="group inline-flex items-center gap-3 rounded-full bg-[#263c72] px-7 py-4 font-semibold text-white transition hover:-translate-y-1 hover:bg-[#354e8b] hover:shadow-lg"
                >
                  Discover our story
                  <span className="transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </SiteLink>
              </div>
            </Reveal>

            {/* Images */}
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="grid grid-cols-2 gap-4"
            >
              {WELCOME_PHOTOS.map((photo, i) => (
                <motion.div
                  key={photo.image}
                  variants={fadeUp}
                  transition={{
                    duration: 0.7,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={{ y: -8, scale: 1.02 }}
                  className={`group relative overflow-hidden rounded-[28px] bg-white p-2 shadow-sm ${
                    i % 2 === 0 ? 'translate-y-0' : 'translate-y-8'
                  }`}
                >
                  <img
                    src={asset(photo.image)}
                    alt={photo.alt}
                    style={{ objectPosition: photo.position }}
                    loading="lazy"
                    decoding="async"
                    className="h-[190px] w-full rounded-[22px] object-cover transition-transform duration-700 group-hover:scale-105 md:h-[250px]"
                  />

                  <div className="pointer-events-none absolute inset-2 rounded-[22px] bg-gradient-to-t from-[#263c72]/10 to-transparent" />
                </motion.div>
              ))}
            </motion.div>
          </div>
        </Container>
      </section>

      {/* ================= FEATURES ================= */}
      <section className="relative overflow-hidden bg-[#fff8ed] px-5 py-20 md:px-10 md:py-28">
        <Container>
          <Reveal>
            <SectionHeading
              title="Little steps. Big discoveries."
              subtitle="A learning environment that helps children become confident, independent and joyful learners."
              className="mb-14"
            />
          </Reveal>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {FEATURES.map((feature, index) => {
              const colors = [
                'bg-[#fff0e6]',
                'bg-[#e9f2e4]',
                'bg-[#e8efff]',
                'bg-[#fff4d9]',
                'bg-[#f4e9f7]',
                'bg-[#e5f5f1]',
              ];

              return (
                <motion.article
                  key={feature.title}
                  variants={fadeUp}
                  transition={{
                    duration: 0.65,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={{ y: -8, scale: 1.02 }}
                  className={`group relative overflow-hidden rounded-[28px] ${colors[index % colors.length]} p-7 md:p-9`}
                >
                  <motion.div
                    whileHover={{ rotate: 10, scale: 1.1 }}
                    className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-[#263c72] shadow-sm"
                  >
                    <Icon name={feature.icon} size={28} />
                  </motion.div>

                  <h3 className="mb-3 mt-6 font-serif text-2xl font-bold text-[#263c72]">
                    {feature.title}
                  </h3>

                  <p className="text-base leading-relaxed text-[#596578]">
                    {feature.detail}
                  </p>

                  <div className="absolute -bottom-10 -right-10 h-28 w-28 rounded-full bg-white/40 transition-transform duration-500 group-hover:scale-150" />
                </motion.article>
              );
            })}
          </motion.div>
        </Container>
      </section>

      {/* ================= PROGRAMS ================= */}
      <section className="overflow-hidden bg-white px-5 py-20 md:px-10 md:py-28">
        <Container>
          <Reveal>
            <SectionHeading
              title="A wonderful journey at every age"
              subtitle="Age-appropriate environments designed to nurture every stage of your child's development."
              className="mb-14"
            />
          </Reveal>

          <Reveal delay={0.1}>
            <ProgramCards />
          </Reveal>
        </Container>
      </section>

      {/* ================= TESTIMONIALS ================= */}
      <section className="relative isolate overflow-hidden bg-[#263c72] px-5 py-20 text-white md:px-10 md:py-28">
        {/* Decorations */}
        <motion.div
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
          className="pointer-events-none absolute -left-20 top-0 text-[250px] leading-none text-white/[0.04]"
        >
          ✳
        </motion.div>

        <motion.div
          animate={{ y: [0, 15, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -right-16 bottom-0 text-[220px] leading-none text-white/[0.04]"
        >
          ☁
        </motion.div>

        <Container>
          <Reveal>
            <SectionHeading
              title="Little hearts. Big happy stories."
              subtitle="The most beautiful part of our journey is the families who walk alongside us."
              className="mb-14 [&_h2]:text-white [&_p]:text-white/70"
            />
          </Reveal>

          {isLoading ? (
            <p className="text-center text-white/70">
              Loading testimonials…
            </p>
          ) : error ? (
            <p className="text-center text-white/70">
              Unable to load testimonials right now.
            </p>
          ) : testimonials.length === 0 ? (
            <p className="text-center text-white/70">
              No testimonials yet — check back soon.
            </p>
          ) : (
            <Reveal>
              <TestimonialsCarousel testimonials={testimonials} />
            </Reveal>
          )}
        </Container>
      </section>

      {/* ================= FINAL CTA ================= */}
      <section className="overflow-hidden bg-[#fff8ed] px-5 py-20 md:px-10 md:py-28">
        <Container>
          <Reveal>
            <div className="relative overflow-hidden rounded-[35px] bg-[#f6d6a9] px-7 py-16 text-center md:px-16 md:py-20">
              <motion.div
                animate={{ rotate: [0, 10, 0] }}
                transition={{ duration: 5, repeat: Infinity }}
                className="absolute left-8 top-8 text-4xl md:left-16 md:top-12 md:text-6xl"
              >
                🌼
              </motion.div>

              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute bottom-8 right-8 text-4xl md:bottom-12 md:right-16 md:text-6xl"
              >
                🌈
              </motion.div>

              <div className="relative z-10 mx-auto max-w-[750px]">
                <h2 className="mb-5 font-serif text-[clamp(36px,5vw,65px)] font-bold leading-tight text-[#263c72]">
                  Let's make childhood magical.
                </h2>

                <p className="mx-auto mb-8 max-w-[600px] text-lg leading-relaxed text-[#455267] md:text-xl">
                  Come see our little world of discovery, creativity and joyful
                  learning. We would love to welcome your family.
                </p>

                <SiteLink
                  to="/contact?reason=School%20visit#message"
                  className="group inline-flex items-center gap-3 rounded-full bg-[#263c72] px-8 py-4 font-semibold text-white shadow-lg transition hover:-translate-y-1 hover:bg-[#354e8b]"
                >
                  Schedule a school visit
                  <span className="transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </SiteLink>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* ================= JOURNEY ================= */}
      <JourneySection secondary="Admission Info" />
    </>
  );
}
