import { useState, type FormEvent } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { ApplicationField } from './ApplicationField';
import type { ApplicationField as FieldName } from '@/types/common';
import { GENDER_OPTIONS } from '@/lib/constants/site';
import { ApplicationErrors } from '@/types';
import { todayISO } from '@/lib/utils';
import { useCreateAdmission, useListPrograms } from '@/hooks/usePublicApi';


const REQUIRED_FIELDS: Array<[FieldName, string]> = [
  ['childName', "Enter your child's full name."],
  ['birthDate', "Choose your child's date of birth."],
  ['gender', 'Choose a gender option.'],
  ['program', 'Choose a program.'],
  ['guardianName', "Enter the parent or guardian's full name."],
  ['phone', 'Enter a 10-digit phone number.'],
  ['email', 'Enter your email address.'],
  ['address', 'Enter your home address.'],
];

const inputClass =
  "block min-h-[49px] w-full rounded border-[1.5px] border-[#283349] bg-white px-3.5 py-2.5 text-base text-brand-ink transition focus:border-brand-blue focus:shadow-[0_0_0_4px_rgba(40,60,130,0.08)] focus:outline-none [&[aria-invalid='true']]:border-[#b62c36] [&[aria-invalid='true']]:bg-[#fff8f8] [&[aria-invalid='true']]:animate-field-nudge md:min-h-[54px] disabled:cursor-not-allowed disabled:opacity-60";

export function EnrollmentForm() {
  const [errors, setErrors] = useState<ApplicationErrors>({});
  const [submittedName, setSubmittedName] = useState<string | null>(null);
  const today = todayISO();

  const createAdmission = useCreateAdmission();
  const {
    data: programsData,
    isLoading: programsLoading,
    isError: programsError,
    refetch: reloadPrograms,
  } = useListPrograms({
    // The API client times out after 15 seconds. Retry a transient failure once.
    retry: (failures, error) =>
      failures === 0 && (error.status === 0 || error.status === 408 || error.status >= 500),
  });

  const programs = programsData?.data ?? [];
  const loadFailed = programsError && programs.length === 0;
  const isSubmitting = createAdmission.isPending;

  function controlProps(name: FieldName) {
    return {
      id: `application-${name}`,
      name,
      'aria-invalid': errors[name] ? (true as const) : undefined,
      'aria-describedby': errors[name] ? `application-${name}-error` : undefined,
    };
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const form = event.currentTarget;
    const values = new FormData(form);
    const value = (name: FieldName) => String(values.get(name) || '').trim();

    const nextErrors: ApplicationErrors = {};
    REQUIRED_FIELDS.forEach(([name, message]) => {
      if (!value(name)) nextErrors[name] = message;
    });

    const birthDate = value('birthDate');
    if (birthDate && birthDate > today) {
      nextErrors.birthDate = 'The date of birth cannot be in the future.';
    }

    const phone = value('phone');
    if (phone && !/^[0-9]{10}$/.test(phone)) {
      nextErrors.phone = 'Use exactly 10 digits, without spaces or the country code.';
    }

    const emailInput = form.elements.namedItem('email') as HTMLInputElement;
    if (value('email') && !emailInput.validity.valid) {
      nextErrors.email = 'Enter a valid email address.';
    }

    const gender = value('gender');
    if (gender && !GENDER_OPTIONS.includes(gender as (typeof GENDER_OPTIONS)[number])) {
      nextErrors.gender = 'Choose a gender option from the list.';
    }

    const program = value('program');
    if (program && !programs.some((p) => p.name === program)) {
      nextErrors.program = 'Choose a program from the list.';
    }

    setErrors(nextErrors);
    setSubmittedName(null);

    const firstError = Object.keys(nextErrors)[0] as FieldName | undefined;
    if (firstError) {
      (form.elements.namedItem(firstError) as HTMLElement)?.focus();
      return;
    }

    const payload = {
      childInfo: {
        fullName: value('childName'),
        dateOfBirth: new Date(`${value('birthDate')}T00:00:00.000Z`).toISOString(),
        gender: value('gender'),
        applyingForProgram: program,
      },
      guardianInfo: {
        fullName: value('guardianName'),
        phoneNumber: value('phone'),
        email: value('email'),
        homeAddress: value('address'),
      },
      additionalInfo: {
        previousSchool: value('previousSchool'),
        medicalConditions: value('medicalConditions') || 'None',
        referralSource: value('referral'),
      },
    };

    createAdmission.mutate(payload, {
      onSuccess: () => {
        setSubmittedName(payload.childInfo.fullName);
        form.reset();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
    });
  }

  if (submittedName) {
    return (
      <div className="rounded-md border border-[#c7e5c9] bg-[#effaf0] p-8 text-center">
        <CheckCircle2 size={48} className="mx-auto mb-4 text-[#2f8a3d]" />
        <h2 className="mb-2 font-lora text-2xl font-bold text-[#1f5a2a]">Application submitted</h2>
        <p className="mb-4 text-[#3f6a47]">
          Thank you! We've received the application for <strong>{submittedName}</strong>. Our
          admissions team will contact you within two business days.
        </p>
        <button
          type="button"
          onClick={() => setSubmittedName(null)}
          className="rounded-md border border-[#2f8a3d] px-4 py-2 text-sm font-semibold text-[#2f8a3d] hover:bg-[#2f8a3d] hover:text-white"
        >
          Submit another application
        </button>
      </div>
    );
  }

  return (
    <form
      className="min-w-0"
      onSubmit={submit}
      noValidate
      onChange={(event) => {
        const target = event.target;
        if (target instanceof HTMLInputElement || target instanceof HTMLSelectElement) {
          const name = target.name as FieldName;
          setErrors((prev) => ({ ...prev, [name]: undefined }));
        }
      }}
    >
      <fieldset className="m-0 mb-14 border-0 p-0 md:mb-[76px]" disabled={isSubmitting}>
        <legend className="mb-7 w-full p-0 font-lora text-2xl font-medium text-brand-blue md:mb-10 md:text-[32px]">
          Child's Information
        </legend>

        <ApplicationField name="childName" label="Full Name" error={errors.childName}>
          <input {...controlProps('childName')} required maxLength={120} autoComplete="off" className={inputClass} />
        </ApplicationField>

        <ApplicationField name="birthDate" label="Date of Birth" error={errors.birthDate}>
          <input {...controlProps('birthDate')} type="date" required max={today} autoComplete="off" className={`${inputClass} [color-scheme:light]`} />
        </ApplicationField>

        <ApplicationField name="gender" label="Gender" error={errors.gender}>
          <select {...controlProps('gender')} required defaultValue="" className={inputClass}>
            <option value="" disabled>Select gender</option>
            {GENDER_OPTIONS.map((option) => <option key={option}>{option}</option>)}
          </select>
        </ApplicationField>

        <ApplicationField name="program" label="Applying for Program" error={errors.program}>
          <select
            {...controlProps('program')}
            required
            defaultValue=""
            disabled={isSubmitting || programs.length === 0}
            className={inputClass}
          >
            <option value="" disabled>
              {programsLoading
                ? 'Loading programs…'
                : loadFailed
                ? 'Programs unavailable'
                : programs.length === 0
                ? 'No programs available'
                : 'Select a program'}
            </option>
            {programs.map((p) => <option key={p._id} value={p.name}>{p.name}</option>)}
          </select>
          {loadFailed && (
            <p role="alert" className="mt-2 text-sm text-[#a52530]">
              We couldn’t load the programs.{' '}
              <button
                type="button"
                className="font-semibold underline"
                onClick={() => void reloadPrograms()}
              >
                Try again
              </button>
            </p>
          )}
        </ApplicationField>
      </fieldset>

      <fieldset className="m-0 mb-14 border-0 p-0 md:mb-[76px]" disabled={isSubmitting}>
        <legend className="mb-7 w-full p-0 font-lora text-2xl font-medium text-brand-blue md:mb-10 md:text-[32px]">
          Parents / Guardian Information
        </legend>

        <ApplicationField name="guardianName" label="Full Name" error={errors.guardianName}>
          <input {...controlProps('guardianName')} required maxLength={120} autoComplete="name" className={inputClass} />
        </ApplicationField>

        <ApplicationField name="phone" label="Phone Number" error={errors.phone}>
          <input {...controlProps('phone')} type="tel" inputMode="numeric" required pattern="[0-9]{10}" maxLength={10} autoComplete="tel-national" title="Enter exactly 10 digits" className={inputClass} />
        </ApplicationField>

        <ApplicationField name="email" label="Email address" error={errors.email}>
          <input {...controlProps('email')} type="email" required maxLength={160} autoComplete="email" className={inputClass} />
        </ApplicationField>

        <ApplicationField name="address" label="Home address" error={errors.address}>
          <input {...controlProps('address')} required maxLength={250} autoComplete="street-address" className={inputClass} />
        </ApplicationField>
      </fieldset>

      <fieldset className="m-0 mb-11 border-0 p-0" disabled={isSubmitting}>
        <legend className="mb-7 w-full p-0 font-lora text-2xl font-medium text-brand-blue md:mb-10 md:text-[32px]">
          Additional Information
        </legend>

        <ApplicationField name="previousSchool" label="Previous School (if any)">
          <input {...controlProps('previousSchool')} maxLength={160} className={inputClass} />
        </ApplicationField>

        <ApplicationField name="medicalConditions" label="Medical Conditions">
          <input {...controlProps('medicalConditions')} maxLength={400} className={inputClass} />
        </ApplicationField>

        <ApplicationField name="referral" label="How did you hear about us?">
          <input {...controlProps('referral')} maxLength={160} className={inputClass} />
        </ApplicationField>
      </fieldset>

      {Object.values(errors).some(Boolean) && (
        <p role="alert" className="animate-notice-enter mb-3 text-sm text-[#a52530]">
          Please check the highlighted fields before submitting.
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting || programs.length === 0}
        className="relative isolate flex min-h-[52px] w-full items-center justify-center gap-2 overflow-hidden rounded-md bg-brand-blue px-5 py-3 font-lora text-base font-bold text-white transition hover:-translate-y-0.5 hover:bg-brand-blue-dark hover:shadow-lg active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-none md:text-xl"
      >
        {isSubmitting ? (
          <><Loader2 size={20} className="animate-spin" />Submitting…</>
        ) : (
          'Submit Application'
        )}
      </button>

      <small className="mt-3 block text-center text-[13px] leading-relaxed text-[#536079]">
        Your application is sent directly to our admissions team.
      </small>
    </form>
  );
}