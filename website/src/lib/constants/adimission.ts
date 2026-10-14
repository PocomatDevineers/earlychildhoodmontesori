import type { IconName } from '@/types/common';

export interface Step {
  icon: IconName;
  title: string;
  text: string;
}

export const ENROLLMENT_STEPS: Step[] = [
  { icon: 'calendar', title: 'Schedule a Tour', text: 'Visit our school and observe our classrooms in action. Meet our teachers and see the Montessori method firsthand.' },
  { icon: 'file', title: 'Submit Application', text: 'Complete our enrollment application and provide required documentation including immunization records.' },
  { icon: 'users', title: 'Parent Interview', text: "Meet with our Head of School to discuss your child's needs and our program in detail." },
  { icon: 'check', title: 'Enrollment', text: "Once accepted, complete enrollment paperwork and secure your child's spot with a deposit." },
];

export const APPLICATION_NEXT_STEPS = [
  'We review your application within 2 business days.',
  'Our team schedules a short parent interview.',
  'You’ll receive a confirmation and enrollment packet.',
  'Welcome! Your child’s first day is scheduled.',
] as const;

export const FAQS: ReadonlyArray<readonly [string, string]> = [
  ['When can my child start?', 'We accept enrollments year-round with flexible start dates. Most families begin at the start of our school year in September or January.'],
  ['Do you offer financial assistance?', 'Yes, we offer limited need-based financial aid. We also accept various childcare subsidies and offer payment plans.'],
  ['What should my child wear?', 'Comfortable, practical clothing that allows for movement and exploration. We recommend clothes that your child can manage independently.'],
  ['What is your teacher to student ratio?', 'We maintain low ratios: 1:3 for infants, 1:4 for toddlers, and 1:8 for preschoolers, exceeding state requirements.'],
  ['Do you provide meals?', 'We provide healthy morning and afternoon snacks. Families provide lunch for full-day students, and we encourage nutritious, balanced meals.'],
  ['What happens if my child misses school?', 'We understand that illness and family events happen. Please notify us of absences. Tuition is not prorated for absences.'],
];