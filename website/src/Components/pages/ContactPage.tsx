import { useEffect, useRef, useState, type FormEvent } from 'react';

import { SCHOOL_DETAILS } from '@/data/schoolDetails';
import { buildMailto } from '@/lib/utils/mailto';
import { Button, Container, Icon, Input, PageBanner, Textarea } from "../Common"
import { SCHOOL_MAP_EMBED_URL, SCHOOL_MAP_URL } from '@/lib/constants';
import { JourneySection } from '../Sections';

/* ── Form state shape ── */
interface FormState {
  name: string;
  phone: string;
  email: string;
  message: string;
}

const INITIAL_FORM: FormState = {
  name: '',
  phone: '',
  email: '',
  message: '',
};

export default function ContactPage() {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [notice, setNotice] = useState('');

  const mapRef = useRef<HTMLIFrameElement>(null);

  // Native lazy loading can start the Google Maps request several screens early.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (!('IntersectionObserver' in window)) {
      map.src = SCHOOL_MAP_EMBED_URL;
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      map.src = SCHOOL_MAP_EMBED_URL;
    });
    observer.observe(map);
    return () => observer.disconnect();
  }, []);

  const queryReason =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('reason')
      : null;

  /* ── Generic change handler ── */
  function handleChange(
    field: keyof FormState,
  ) {
    return (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((prev) => ({ ...prev, [field]: event.target.value }));
      if (notice) setNotice('');
    };
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const subject = queryReason || `Website inquiry from ${form.name}`;
    const body = `Name: ${form.name}\nPhone: ${form.phone}\nEmail: ${form.email}\n\nMessage:\n${form.message}`;
    setNotice('Your email app will open with the message. Please send it there to finish.');
    window.location.href = buildMailto({ to: SCHOOL_DETAILS.email, subject, body });
  }

  return (
    <>
      <PageBanner
        title="Contact Us"
        description="We would love to hear from you. Reach out to our team anytime — we are here to help your family."
      />

      <section className="relative overflow-hidden bg-[#fffaf3] pb-20 pt-12 sm:pb-24 sm:pt-16">
        {/* Background decorations */}
        <div className="pointer-events-none absolute -left-32 top-20 h-72 w-72 rounded-full bg-[#f6dfc9]/30 blur-3xl" />
        <div className="pointer-events-none absolute -right-32 bottom-20 h-80 w-80 rounded-full bg-[#e8efdf]/50 blur-3xl" />

        <Container className="relative !w-[min(100%-20px,1320px)]">
          {/* Intro */}
          <div className="mb-12 max-w-3xl sm:mb-16">
            <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#ead9c8] bg-white/80 px-4 py-2 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-[#e58b67]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8f4f2c] sm:text-xs">
                Get in Touch
              </span>
            </span>

            <h2 className="font-serif text-3xl font-bold leading-tight tracking-tight text-[#263c72] sm:text-4xl lg:text-5xl">
              We Would Love to
              <span className="relative ml-2 inline-block text-[#a8481f]">
                Hear from You
                <span className="absolute -bottom-1 left-0 h-[3px] w-full rounded-full bg-[#f2c7a9]" />
              </span>
            </h2>

            <p className="mt-5 max-w-2xl text-sm leading-7 text-[#77736d] sm:text-base sm:leading-8">
              Whether you have questions about admissions, our programs or
              school life, our friendly team is always happy to help. Visit
              us at Tulsi Marg, Ranipauwa, Pokhara — or reach out anytime.
            </p>
          </div>

          {/* Main layout */}
          <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-2 lg:gap-10">
            {/* ── Details ── */}
            <div className="min-w-0">
              {/* Campus image */}
              <div className="group relative mb-6 overflow-hidden rounded-[28px] border border-[#eee2d4] bg-white p-2 shadow-[0_15px_45px_rgba(74,52,34,0.07)]">
                <div className="relative overflow-hidden rounded-[22px]">
                  <picture>
                    <source
                      type="image/avif"
                      srcSet="/assets/school-campus-320.avif 320w, /assets/school-campus-560.avif 560w, /assets/school-campus-700.avif 700w"
                      sizes="(min-width: 1340px) 574px, (min-width: 1024px) calc(50vw - 96px), (min-width: 640px) calc(100vw - 86px), calc(100vw - 78px)"
                    />
                    <img
                      src="/assets/school-campus-700.webp"
                      srcSet="/assets/school-campus-320.webp 320w, /assets/school-campus-560.webp 560w, /assets/school-campus-700.webp 700w"
                      sizes="(min-width: 1340px) 574px, (min-width: 1024px) calc(50vw - 96px), (min-width: 640px) calc(100vw - 86px), calc(100vw - 78px)"
                      width={700}
                      height={500}
                      loading="eager"
                      fetchPriority="high"
                      alt="Early Childhood Montessori campus"
                      className="aspect-[16/9] w-full object-cover object-[center_28%] transition duration-700 group-hover:scale-[1.03]"
                    />
                  </picture>

                  <div className="absolute inset-0 bg-gradient-to-t from-[#172b50]/70 via-transparent to-transparent" />

                  <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-7">
                    <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 backdrop-blur-md">
                      <span className="h-2 w-2 rounded-full bg-[#f6d6a9]" />
                      <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-white sm:text-xs">
                        Visit Our Campus
                      </span>
                    </div>

                    <h3 className="mt-3 text-xl font-bold text-white sm:text-2xl">
                      A welcoming place to grow
                    </h3>

                    <p className="mt-1 text-sm text-white/80">
                      Early Childhood Montessori & Academy
                    </p>
                  </div>
                </div>
              </div>

              {/* Information cards */}
              <div className="grid gap-3">
                <InfoCard
                  tone="address"
                  icon="pin"
                  title="Address"
                  body={
                    <>
                      {SCHOOL_DETAILS.address.line1}
                      <br />
                      {SCHOOL_DETAILS.address.line2}
                    </>
                  }
                  small={`Plus Code: ${SCHOOL_DETAILS.address.plusCode}`}
                />

                <InfoCard
                  tone="phone"
                  icon="phone"
                  title="Phone"
                  body={
                    <a
                      href={SCHOOL_DETAILS.phoneLink}
                      className="transition hover:text-[#77946b] hover:underline"
                    >
                      {SCHOOL_DETAILS.phone}
                    </a>
                  }
                  small={`Call us ${SCHOOL_DETAILS.workingDays}, ${SCHOOL_DETAILS.workingHours}`}
                />

                <InfoCard
                  tone="email"
                  icon="mail"
                  title="Email"
                  body={
                    <a
                      href={`mailto:${SCHOOL_DETAILS.email}`}
                      className="transition hover:text-[#8f4f2c] hover:underline"
                    >
                      {SCHOOL_DETAILS.email}
                    </a>
                  }
                  small={
                    <a
                      href={`mailto:${SCHOOL_DETAILS.secondaryEmail}`}
                      className="transition hover:text-[#8f4f2c] hover:underline"
                    >
                      {SCHOOL_DETAILS.secondaryEmail}
                    </a>
                  }
                />

                <InfoCard
                  tone="hours"
                  icon="clock"
                  title="Working Hours"
                  body={`${SCHOOL_DETAILS.workingDays}: ${SCHOOL_DETAILS.workingHours}`}
                  small={SCHOOL_DETAILS.weekendClosed}
                />
              </div>

              {/* Map */}
              <div className="mt-6 overflow-hidden rounded-[26px] border border-[#eee2d4] bg-white p-2 shadow-[0_10px_35px_rgba(74,52,34,0.05)]">
                <iframe
                  title="Map showing Early Childhood Montessori School in Ranipauwa, Pokhara"
                  ref={mapRef}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                  className="block h-[230px] w-full rounded-[20px] border-0 sm:h-[280px]"
                />
              </div>

              <a
                href={SCHOOL_MAP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl border border-[#d8e1f2] bg-white px-4 text-center text-sm font-semibold text-[#263c72] shadow-sm transition hover:-translate-y-0.5 hover:border-[#263c72] hover:bg-[#edf2ff] hover:shadow-md"
              >
                <Icon name="pin" size={18} />
                Open in Google Maps — Early Childhood Montessori School
              </a>
            </div>

            {/* ── Form ── */}
            <div
              id="message"
              className="scroll-mt-5 rounded-[28px] border border-[#eee2d4] bg-white p-5 shadow-[0_15px_50px_rgba(74,52,34,0.06)] sm:p-8 lg:p-9"
            >
              {/* Form header */}
              <div className="mb-8 border-b border-[#f0e5d9] pb-6">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fff0e7] text-[#d87957]">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    className="h-7 w-7"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l2.3-3.1A8.5 8.5 0 1 1 21 11.5Z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8 10h8M8 14h5"
                    />
                  </svg>
                </div>

                <h3 className="font-serif text-2xl font-bold tracking-tight text-[#263c72] sm:text-3xl">
                  Send Us a Message
                </h3>

                <p className="mt-3 text-sm leading-7 text-[#77736d] sm:text-base">
                  Have a question or want to learn more about our school?
                  Fill out the form below and we will be happy to assist.
                </p>

                <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#edf4e8] px-3.5 py-2">
                  <span className="h-2 w-2 rounded-full bg-[#77946b]" />
                  <span className="text-xs font-semibold text-[#396435]">
                    We typically reply within one business day.
                  </span>
                </div>
              </div>

              <form className="grid gap-5" onSubmit={submit}>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <Input
                    label="Full Name"
                    name="name"
                    value={form.name}
                    onChange={handleChange('name')}
                    placeholder="Your full name"
                    autoComplete="name"
                    required
                  />

                  <Input
                    label="Phone Number"
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={handleChange('phone')}
                    placeholder="+977-98XXXXXXXX"
                    autoComplete="tel"
                    required
                  />
                </div>

                <Input
                  label="Email Address"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange('email')}
                  placeholder="your@email.com"
                  autoComplete="email"
                  required
                />

                <Textarea
                  label="Message"
                  name="message"
                  value={form.message}
                  onChange={handleChange('message')}
                  placeholder="Tell us about your child and what you would like to know..."
                  rows={4}
                  required
                  className="min-h-[130px] rounded-[18px]"
                />

                <Button
                  type="submit"
                  className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-[#263c72] font-semibold text-white shadow-[0_8px_20px_rgba(38,60,114,0.18)] transition hover:-translate-y-0.5 hover:bg-[#1e315f] hover:shadow-lg active:scale-[0.98]"
                >
                  Send Message <Icon name="send" size={18} />
                </Button>

                {notice && (
                  <p
                    role="status"
                    className="animate-notice-enter rounded-2xl border border-[#d9e6d3] bg-[#edf4e8] p-4 text-sm leading-6 text-[#45683d]"
                  >
                    {notice}
                  </p>
                )}
              </form>

              <div className="mt-6 border-t border-[#f0e5d9] pt-5">
                <small className="block text-center text-sm leading-7 text-[#6b5b4d]">
                  Prefer email? Contact us directly at
                </small>

                <a
                  href={`mailto:${SCHOOL_DETAILS.email}`}
                  className="mt-2 flex items-center justify-center gap-2 text-center text-sm font-semibold text-[#263c72] transition hover:text-[#a8481f] hover:underline"
                >
                  <Icon name="mail" size={16} />
                  {SCHOOL_DETAILS.email}
                </a>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <JourneySection />
    </>
  );
}

/* ── Info cards ── */
const TONE_STYLES = {
  address: 'bg-[#e5f4ff] text-[#55aaf2]',
  phone: 'bg-[#edfaed] text-[#83b849]',
  email: 'bg-[#fffaf0] text-[#f4b52d]',
  hours: 'bg-[#fff0ef] text-[#fa6e4a]',
} as const;

interface InfoCardProps {
  tone: keyof typeof TONE_STYLES;
  icon: 'pin' | 'phone' | 'mail' | 'clock';
  title: string;
  body: React.ReactNode;
  small?: React.ReactNode;
}

function InfoCard({ tone, icon, title, body, small }: InfoCardProps) {
  return (
    <div className="group flex min-h-[92px] items-start gap-4 rounded-[22px] border border-[#eee2d4] bg-white px-4 py-4 shadow-[0_5px_20px_rgba(74,52,34,0.03)] transition duration-300 hover:-translate-y-0.5 hover:border-[#e5c9b4] hover:shadow-[0_10px_28px_rgba(74,52,34,0.06)] sm:px-5">
      <span
        className={`grid h-12 w-12 flex-none place-items-center rounded-2xl ${TONE_STYLES[tone]} transition duration-300 group-hover:scale-105`}
      >
        <Icon name={icon} size={21} />
      </span>

      <div className="min-w-0 flex-1 pt-0.5">
        <h3 className="mb-1 text-sm font-bold tracking-wide text-[#263c72] sm:text-[15px]">
          {title}
        </h3>

        <div className="text-sm leading-6 text-[#555f70]">
          {body}
        </div>

        {small && (
          <div className="mt-1.5 text-xs leading-5 text-[#6b5b4d]">
            {small}
          </div>
        )}
      </div>
    </div>
  );
}