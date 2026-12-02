import type { IconName } from '@/types/common';

export interface Feature {
  icon: IconName;
  title: string;
  detail: string;
}

export const FEATURES: Feature[] = [
  { icon: 'heart', title: 'Child-Centered Learning', detail: 'Each child learns at their own pace in a nurturing environment' },
  { icon: 'users', title: 'Experienced Teachers', detail: 'Certified Montessori educators passionate about early childhood' },
  { icon: 'sparkle', title: 'Hands-On Materials', detail: 'Authentic Montessori materials that engage all senses' },
  { icon: 'book', title: 'Holistic Development', detail: 'Focus on cognitive, social, emotional, and physical growth' },
  { icon: 'timer', title: 'Flexible Schedule', detail: 'Full-day and half-day programs available' },
  { icon: 'award', title: 'Proven Method', detail: '20+ years of educational excellence' },
];

export const WELCOME_PHOTOS = [
  { image: 'welcome-1.webp', alt: 'A child exploring pink Montessori blocks', position: 'center 35%' },
  { image: 'welcome-2.webp', alt: 'Children learning together with their teacher', position: 'center 35%' },
  { image: 'welcome-3.webp', alt: 'Books and learning resources in our classroom', position: 'center' },
  { image: 'welcome-4.jpg', alt: 'Children drawing and coloring in their classroom', position: 'center 18%' },
] as const;

export const PARTNER_LOGOS = [
  {
    href: 'https://pocomat.com/pocomatdevineers-home',
    src: 'pocomat-devineers-logo-120.webp',
    srcSet: 'pocomat-devineers-logo-180.webp',
    alt: 'Pocomat Devineers logo',
    ariaLabel: 'Visit Pocomat Devineers',
  },
  {
    href: 'https://pocomat.com/computeracademy-home',
    src: 'pocomat-computer-logo-120.webp',
    srcSet: 'pocomat-computer-logo-180.webp',
    alt: 'Pocomat Computer Academy logo',
    ariaLabel: 'Visit Pocomat Computer Academy',
  },
] as const;
