import { useState, useMemo } from 'react';

import type { TeamGroup } from '@/types';
import type { StaffUser } from '@/types/staff';
import { Container, PageBanner } from '../Common';
import { StaffCard, TeamTabs } from '../team';
import { useListStaff } from '@/hooks/usePublicApi';

// Map API role -> group id (these are the canonical group ids used across the app)
const ROLE_TO_GROUP: Record<string, TeamGroup> = {
  ADMIN: 'admins',
  TEACHER: 'teachers',
  OPERATOR: 'operators',
};

const GROUP_ORDER: TeamGroup[] = ['admins', 'teachers', 'operators'];

const GROUP_LABELS: Record<TeamGroup, string> = {
  admins: 'Admins',
  teachers: 'Teachers',
  operators: 'Operators',
};

function initialGroup(groups: TeamGroup[]): TeamGroup {
  const group = new URLSearchParams(window.location.search).get('group') as TeamGroup | null;
  return group && groups.includes(group) ? group : groups[0] ?? 'admins';
}

export default function TeamPage() {
  const { data, isLoading, error } = useListStaff();

  // Build grouped staff from real API data
  const groupedStaff = useMemo(() => {
    const groups: Record<string, StaffUser[]> = {
      admins: [],
      teachers: [],
      operators: [],
    };

    (data?.staff ?? []).forEach((member) => {
      const group = ROLE_TO_GROUP[member.role];
      if (group) groups[group].push(member);
    });

    return groups;
  }, [data]);

  // Only show groups that actually have members (real data driven)
  const availableGroups = useMemo(
    () => GROUP_ORDER.filter((g) => groupedStaff[g]?.length > 0),
    [groupedStaff],
  );

  const [activeGroup, setActiveGroup] = useState<TeamGroup>(() => initialGroup(availableGroups));

  // Keep active group valid if data changes and current group becomes empty
  const safeActiveGroup = availableGroups.includes(activeGroup)
    ? activeGroup
    : availableGroups[0];

  function selectGroup(group: TeamGroup, focus = false) {
    setActiveGroup(group);
    const url = new URL(window.location.href);
    url.searchParams.set('group', group);
    window.history.replaceState({}, '', url);
    if (focus) document.getElementById(`team-tab-${group}`)?.focus();
  }

  if (isLoading) {
    return (
      <>
        <PageBanner
          variant="pink"
          title="Our Team"
          description="The dedicated educators and staff who bring the Montessori philosophy to life for every child, every day."
        />
        <section className="relative overflow-hidden bg-[#fffdf9] pb-16 pt-10 md:pt-14">
          <Container>
            <div className="mx-auto max-w-3xl rounded-[28px] border border-[#eee7df] bg-white p-10 text-center shadow-[0_12px_40px_-20px_rgba(38,60,114,0.12)]">
              <div className="mx-auto mb-5 h-12 w-12 animate-spin rounded-full border-4 border-[#e8e2d9] border-t-[#263c72]" />
              <p className="m-0 text-lg font-medium text-[#263c72]">
                Loading team members...
              </p>
            </div>
          </Container>
        </section>
      </>
    );
  }

  if (error) {
    return (
      <>
        <PageBanner
          variant="pink"
          title="Our Team"
          description="The dedicated educators and staff who bring the Montessori philosophy to life for every child, every day."
        />
        <section className="relative overflow-hidden bg-[#fffdf9] pb-16 pt-10 md:pt-14">
          <Container>
            <div className="mx-auto max-w-3xl rounded-[28px] border border-red-100 bg-white p-10 text-center shadow-sm">
              <p className="m-0 text-lg leading-relaxed text-red-500">
                Failed to load team members. Please try again later.
              </p>
            </div>
          </Container>
        </section>
      </>
    );
  }

  // No staff at all — render nothing team-related
  if (!data?.staff?.length) {
    return (
      <>
        <PageBanner
          variant="pink"
          title="Our Team"
          description="The dedicated educators and staff who bring the Montessori philosophy to life for every child, every day."
        />
        <section className="relative overflow-hidden bg-[#fffdf9] pb-16 pt-10 md:pt-14">
          <Container>
            <div className="mx-auto max-w-3xl rounded-[28px] border border-[#eee7df] bg-white p-10 text-center shadow-sm">
              <p className="m-0 text-lg text-[#7b8494]">
                No team members available at the moment.
              </p>
            </div>
          </Container>
        </section>
      </>
    );
  }

  return (
    <>
      <PageBanner
        variant="pink"
        title="Our Team"
        description="The dedicated educators and staff who bring the Montessori philosophy to life for every child, every day."
      />

      {/* ── Team Introduction ── */}
      <section className="relative overflow-hidden bg-[#fffdf9] px-5 pb-10 pt-10 md:px-12 md:pb-16 md:pt-16">
        {/* Decorative background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 top-10 h-72 w-72 rounded-full bg-[#f4d9bb]/35 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 bottom-0 h-80 w-80 rounded-full bg-[#dce8d8]/40 blur-3xl"
        />

        <Container className="relative grid grid-cols-1 items-center gap-8 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] lg:gap-14">
          {/* Introduction text */}
          <div className="animate-{fade}" data-reveal>
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#d9a16f]/20 bg-[#f5e9dc] px-4 py-2 text-xs font-semibold tracking-wide text-[#9b6847] md:text-sm">
              <span className="h-2 w-2 rounded-full bg-[#d9a16f]" />
              The People Behind Our Care
            </span>

            <h2 className="mb-6 font-lora text-[29px] font-normal leading-tight text-[#263c72] md:text-[36px] lg:text-[42px]">
              Our staff are guided by the
              <br />
              <span className="font-semibold text-[#d58a64]">Principles</span> of –
            </h2>

            <p className="text-[15px] leading-8 text-[#596579] md:text-base lg:text-lg">
              It is a common fact that the future of the student lies in the hands of their teacher.
              <br />
              We have a team of competent and dedicated teachers, holding a diploma in the
              Montessori method and well qualified in their respective study areas.
              <br />
              Our staff attend to each child's individual needs and fulfill their responsibility
              properly.
              <br />
              We work together to make our school a place where we enjoy our work.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <span className="rounded-full bg-[#e7f0e4] px-4 py-2 text-xs font-medium text-[#4e805b] md:text-sm">
                <span className="mr-2">✦</span>Dedicated Educators
              </span>
              <span className="rounded-full bg-[#e8efff] px-4 py-2 text-xs font-medium text-[#3159a8] md:text-sm">
                <span className="mr-2">✦</span>Child-Centered
              </span>
              <span className="rounded-full bg-[#f5e9dc] px-4 py-2 text-xs font-medium text-[#9b6847] md:text-sm">
                <span className="mr-2">✦</span>Montessori Inspired
              </span>
            </div>
          </div>

          {/* Decorative illustration */}
          <div className="relative justify-self-center">
            <div className="absolute inset-8 rounded-full bg-[#f2e6d5] blur-2xl" />
            <div className="relative rounded-[32px] border border-white/80 bg-gradient-to-br from-[#f6ead9] to-[#e8efff] p-6 shadow-[0_20px_50px_-20px_rgba(38,60,114,0.16)] md:p-8">
              <svg
                className="h-auto w-[230px] animate-[cap-float_8s_ease-in-out_infinite] text-[#263c72] md:w-[min(100%,410px)] [animation-play-state:paused] ambient-active:[animation-play-state:running]"
                viewBox="0 0 360 280"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M8 86 184 11l169 75-169 76L8 86Z" />
                <path d="m92 143 92 42 104-47v86l-104 47-92-45v-83Z" />
                <path d="M37 102h12v91c10 14 15 34 17 50-8 9-19 13-28 11-7 0-13-3-18-7 1-20 7-42 17-55v-90Z" />
              </svg>

              <div className="mt-3 text-center">
                <p className="m-0 font-serif text-lg font-semibold text-[#263c72] md:text-xl">
                  Growing Together
                </p>
                <p className="m-0 mt-1 text-xs text-[#788399] md:text-sm">
                  Inspiring little learners every day
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ── Team Members ── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#f5f1e9] via-[#faf8f4] to-[#fffdf9] px-5 pb-20 pt-14 md:px-12 md:pb-24 md:pt-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 top-20 h-72 w-72 rounded-full bg-[#dce8d8]/40 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 bottom-10 h-72 w-72 rounded-full bg-[#e8efff]/50 blur-3xl"
        />

        <Container className="relative">
          {/* Section heading */}
          <div className="mb-10 text-center md:mb-14">
            <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#263c72]/10 bg-white/70 px-4 py-2 text-xs font-semibold tracking-wide text-[#263c72] backdrop-blur md:text-sm">
              <span className="h-2 w-2 rounded-full bg-[#d9a16f]" />
              Meet the People
            </span>

            <h2 className="mb-3 font-serif text-3xl font-bold leading-tight text-[#263c72] md:text-4xl lg:text-5xl">
              Get to know our team
            </h2>

            <p className="mx-auto max-w-xl text-sm leading-relaxed text-[#6b7280] md:text-base">
              Dedicated Team Members
            </p>

            <div className="mx-auto mt-5 h-1 w-20 rounded-full bg-[#d9a16f]" />
          </div>

          {/* Tabs */}
          <div className="mb-10 rounded-[24px] border border-[#e9e2d9] bg-white/80 p-3 shadow-[0_10px_30px_-18px_rgba(38,60,114,0.15)] backdrop-blur md:mb-12 md:p-5">
            <TeamTabs
              groups={availableGroups.map((id) => ({ id, label: GROUP_LABELS[id] }))}
              active={safeActiveGroup}
              onSelect={selectGroup}
            />
          </div>

          {/* Team cards */}
          {availableGroups.map((groupId) => (
            <div
              key={groupId}
              className="animate-panel-enter"
              role="tabpanel"
              id={`team-panel-${groupId}`}
              aria-labelledby={`team-tab-${groupId}`}
              hidden={safeActiveGroup !== groupId}
              tabIndex={0}
            >
              <div className="mx-auto grid max-w-[1100px] grid-cols-1 gap-6 md:grid-cols-2 md:gap-7 lg:grid-cols-3 lg:gap-10">
                {groupedStaff[groupId].map((member) => (
                  <StaffCard key={member._id} member={member} />
                ))}
              </div>
            </div>
          ))}
        </Container>
      </section>
    </>
  );
}