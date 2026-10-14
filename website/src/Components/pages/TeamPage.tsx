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
        <section className="pb-16 pt-7">
          <Container>
            <p className="text-center text-lg">Loading team members...</p>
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
        <section className="pb-16 pt-7">
          <Container>
            <p className="text-center text-lg text-red-500">
              Failed to load team members. Please try again later.
            </p>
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
        <section className="pb-16 pt-7">
          <Container>
            <p className="text-center text-lg text-gray-500">
              No team members available at the moment.
            </p>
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

      <section className="pb-2.5 pt-4 px-5 md:pb-12 md:pt-8 md:px-12">
        <Container className="grid grid-cols-1 items-center gap-7 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] lg:gap-11">
          <div className="animate-{fade}" data-reveal>
            <h2 className="mb-5 font-lora text-[29px] font-normal leading-tight md:text-[28px] lg:text-[40px]">
              Our staff are guided by the
              <br />
              <span className="text-brand-blue">Principles</span> of –
            </h2>
            <p className="text-[15px] leading-relaxed md:text-sm lg:text-lg xl:text-[19px]">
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
          </div>
          <div className="justify-self-center">
            <svg
              className="h-auto w-[230px] animate-[cap-float_8s_ease-in-out_infinite] text-black md:w-[min(100%,410px)] [animation-play-state:paused] ambient-active:[animation-play-state:running]"
              viewBox="0 0 360 280"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M8 86 184 11l169 75-169 76L8 86Z" />
              <path d="m92 143 92 42 104-47v86l-104 47-92-45v-83Z" />
              <path d="M37 102h12v91c10 14 15 34 17 50-8 9-19 13-28 11-7 0-13-3-18-7 1-20 7-42 17-55v-90Z" />
            </svg>
          </div>
        </Container>
      </section>

      <section className="pb-16 pt-7">
        <Container>
          <div className="text-center">
            <h2 className="inline-block rounded-full bg-brand-blue px-5 py-1.5 text-[22px] font-normal leading-tight text-white md:text-[36px]">
              Get to know our team
            </h2>
            <p className="m-0 text-[23px] leading-snug md:text-[35px]">Dedicated Team Members</p>
          </div>

          <TeamTabs
            groups={availableGroups.map((id) => ({ id, label: GROUP_LABELS[id] }))}
            active={safeActiveGroup}
            onSelect={selectGroup}
          />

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
              <div className="mx-auto grid max-w-[1100px] grid-cols-1 gap-6 md:grid-cols-2 md:gap-7 lg:grid-cols-3 lg:gap-12">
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