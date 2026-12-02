import * as motion from 'framer-motion/m';
import { asset } from '@/lib/utils';
import { Container, Icon, SectionHeading } from '../Common';
import { JourneySection } from '../Sections/JourneySection';

const fadeUp = {
  hidden: { opacity: 0, y: 35 },
  visible: { opacity: 1, y: 0 },
};

const missionItems = [
  'Provide quality Montessori education',
  'Foster creativity and critical thinking',
  "Develop children's social and emotional skills",
  'Build strong partnerships with parents',
  'Create a safe and inclusive learning environment',
];

export default function AboutPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-brand-cream py-14 text-brand-ink md:py-20">
        {/* Decorative background */}
        <div className="pointer-events-none absolute -left-24 top-20 h-64 w-64 rounded-full bg-[#f4d9bb]/30 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-20 h-72 w-72 rounded-full bg-[#dce8d8]/40 blur-3xl" />

        <Container>
          <motion.div
            initial={{ opacity: 1, y: 0 }}
            animate="visible"
            variants={fadeUp}
            transition={{ duration: 0.7 }}
          >
            <SectionHeading
              title="About Early Childhood Montessori &amp; Academy"
              subtitle="Dedicated to providing quality early childhood education in Ranipauwa, Pokhara-11 since 2005."
              as="h1"
              showLine
              className="mb-12"
            />
          </motion.div>

          {/* About section */}
          <div className="grid grid-cols-1 items-center gap-10 px-5 md:px-12 lg:grid-cols-2 lg:gap-16">
            {/* Image */}
            <motion.div
              initial={{ opacity: 1, x: 0 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="relative"
            >
              <div className="absolute -left-4 -top-4 h-24 w-24 rounded-tl-[40px] border-l-[5px] border-t-[5px] border-[#e6a47c] md:-left-6 md:-top-6 md:h-32 md:w-32" />

              <div className="absolute -bottom-5 -right-5 h-28 w-28 rounded-full bg-[#dfead8] md:h-36 md:w-36" />

              <div className="relative overflow-hidden rounded-[28px] border-[6px] border-white shadow-[0_20px_50px_rgba(38,60,114,0.12)]">
                <picture>
                  <source
                    type="image/avif"
                    srcSet={`${asset('school-campus-320.avif')} 320w, ${asset('school-campus-560.avif')} 560w, ${asset('school-campus-700.avif')} 700w`}
                    sizes="(min-width: 1024px) calc((100vw - 280px) / 2), (min-width: 768px) calc(100vw - 156px), (min-width: 640px) calc(100vw - 100px), calc(100vw - 92px)"
                  />
                  <img
                    src={asset('school-campus-700.webp')}
                    srcSet={`${asset('school-campus-320.webp')} 320w, ${asset('school-campus-560.webp')} 560w, ${asset('school-campus-700.webp')} 700w`}
                    sizes="(min-width: 1024px) calc((100vw - 280px) / 2), (min-width: 768px) calc(100vw - 156px), (min-width: 640px) calc(100vw - 100px), calc(100vw - 92px)"
                    width={700}
                    height={500}
                    loading="eager"
                    fetchPriority="high"
                    alt="Early Childhood Montessori school building and courtyard"
                    className="w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                  />
                </picture>
              </div>

              {/* Since badge */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4, duration: 0.5 }}
                className="absolute -bottom-4 left-5 rounded-2xl border border-white/70 bg-white/95 px-5 py-3 shadow-lg backdrop-blur-sm md:-bottom-6 md:left-8"
              >
                <p className="m-0 font-serif text-2xl font-bold text-brand-blue">
                  Since 2005
                </p>
                <p className="m-0 text-xs text-[#6b7280]">
                  Growing young minds
                </p>
              </motion.div>
            </motion.div>

            {/* Text content */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={{
                hidden: {},
                visible: {
                  transition: { staggerChildren: 0.15 },
                },
              }}
              className="relative"
            >
              <motion.div variants={fadeUp} transition={{ duration: 0.6 }}>
                <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#f4e4d5] px-4 py-2 text-xs font-semibold tracking-wide text-[#7a3f24] md:text-sm">
                  <Icon name="sun" size={16} />
                  Our Story
                </span>

                <h2 className="mb-6 font-serif text-2xl font-bold leading-tight text-[#263c72] md:text-4xl">
                  A place where little minds{' '}
                  <span className="text-[#b14b25]">grow big.</span>
                </h2>
              </motion.div>

              <motion.p
                variants={fadeUp}
                transition={{ duration: 0.6 }}
                className="mb-5 text-[15px] leading-8 text-[#4b5563] md:text-lg"
              >
                Early Childhood Montessori &amp; Academy is dedicated to providing
                quality early childhood education. We believe that children learn
                best through exploration, creativity, and meaningful experiences.
              </motion.p>

              <motion.p
                variants={fadeUp}
                transition={{ duration: 0.6 }}
                className="mb-5 text-[15px] leading-8 text-[#4b5563] md:text-lg"
              >
                Our Montessori-inspired curriculum encourages children to become
                independent thinkers while developing respect, responsibility,
                and compassion. We strive to create a nurturing environment where
                every child feels loved, respected, and inspired to reach their
                full potential.
              </motion.p>

              <motion.p
                variants={fadeUp}
                transition={{ duration: 0.6 }}
                className="text-[15px] leading-8 text-[#4b5563] md:text-lg"
              >
                Our child-friendly educational approach (
                <strong className="font-semibold text-brand-blue">
                  बालमैत्री वातावरण शिक्षा
                </strong>
                ) helps children develop academically, socially, emotionally, and
                physically through hands-on experiences.
              </motion.p>

              {/* Values */}
              <motion.div
                variants={fadeUp}
                transition={{ duration: 0.6 }}
                className="mt-8 flex flex-wrap gap-3"
              >
                {[
                  { label: 'Explore', icon: 'sun', bg: '#fff0df' },
                  { label: 'Create', icon: 'leaf', bg: '#e7f0e4' },
                  { label: 'Grow', icon: 'heart', bg: '#e9edff' },
                ].map((value) => (
                  <span
                    key={value.label}
                    style={{ backgroundColor: value.bg }}
                    className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-[#374151]"
                  >
                    
                    {value.label}
                  </span>
                ))}
              </motion.div>
            </motion.div>
          </div>

          {/* Mission and Vision */}
          <div className="mt-20 px-5 md:mt-28 md:px-12">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={fadeUp}
              transition={{ duration: 0.7 }}
            >
              <div className="mb-12 text-center">
                <span className="mb-3 inline-flex rounded-full bg-[#e9edff] px-4 py-2 text-xs font-semibold tracking-wide text-brand-blue md:text-sm">
                  WHAT GUIDES US
                </span>
                <h2 className="font-serif text-2xl font-bold text-[#263c72] md:text-4xl">
                  Our Mission &amp; Vision
                </h2>
                <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#64748b] md:text-base">
                  Our purpose and aspirations shape every learning experience,
                  helping us create a better future for every child.
                </p>
              </div>
            </motion.div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
              {/* Vision card */}
              <motion.article
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.7 }}
                whileHover={{ y: -6 }}
                className="group relative overflow-hidden rounded-[28px] border border-white/60 bg-[#e8efff] p-7 shadow-[0_10px_35px_rgba(38,60,114,0.06)] md:p-10"
              >
                <div className="absolute -right-14 -top-14 h-48 w-48 rounded-full bg-white/40 transition-transform duration-500 group-hover:scale-125" />

                <div className="relative z-10">
                  <div className="mb-7 flex items-center justify-between">
                    <div className="grid h-16 w-16 place-items-center rounded-2xl bg-white text-[#3159a8] shadow-sm md:h-[72px] md:w-[72px]">
                      <Icon name="sun" size={32} />
                    </div>
                    <span className="font-serif text-5xl font-bold text-[#3159a8]/10 md:text-7xl">
                      01
                    </span>
                  </div>

                  <h3 className="mb-5 font-serif text-2xl font-bold text-[#263c72] md:text-3xl">
                    Our Vision
                  </h3>

                  <p className="m-0 text-[15px] leading-8 text-[#455675] md:text-lg">
                    To become a leading child-centered educational institution
                    that inspires young learners to become confident,
                    responsible, and lifelong learners.
                  </p>

                  <div className="mt-8 h-1.5 w-16 rounded-full bg-[#6e8dc9] transition-all duration-300 group-hover:w-28" />
                </div>
              </motion.article>

              {/* Mission card */}
              <motion.article
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.7, delay: 0.15 }}
                whileHover={{ y: -6 }}
                className="group relative overflow-hidden rounded-[28px] border border-white/60 bg-[#e7f0e4] p-7 shadow-[0_10px_35px_rgba(56,100,70,0.06)] md:p-10"
              >
                <div className="absolute -right-14 -top-14 h-48 w-48 rounded-full bg-white/40 transition-transform duration-500 group-hover:scale-125" />

                <div className="relative z-10">
                  <div className="mb-7 flex items-center justify-between">
                    <div className="grid h-16 w-16 place-items-center rounded-2xl bg-white text-[#4e805b] shadow-sm md:h-[72px] md:w-[72px]">
                      <Icon name="leaf" size={32} />
                    </div>
                    <span className="font-serif text-5xl font-bold text-[#4e805b]/10 md:text-7xl">
                      02
                    </span>
                  </div>

                  <h3 className="mb-5 font-serif text-2xl font-bold text-[#355b40] md:text-3xl">
                    Our Mission
                  </h3>

                  <ul className="m-0 list-none space-y-4 p-0">
                    {missionItems.map((item, index) => (
                      <motion.li
                        key={item}
                        initial={{ opacity: 0, x: 15 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{
                          duration: 0.4,
                          delay: index * 0.08,
                        }}
                        className="flex items-start gap-3 text-[14px] leading-relaxed text-[#45634c] md:text-[16px]"
                      >
                        <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white text-[#4e805b]">
                          <Icon name="check" size={14} />
                        </span>
                        <span>{item}</span>
                      </motion.li>
                    ))}
                  </ul>

                  <div className="mt-8 h-1.5 w-16 rounded-full bg-[#83a68a] transition-all duration-300 group-hover:w-28" />
                </div>
              </motion.article>
            </div>
          </div>
        </Container>
      </section>

      <JourneySection secondary="Admission Info" />
    </>
  );
}
