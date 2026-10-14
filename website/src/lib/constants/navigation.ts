import type { NavItem } from '@/types/common';

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Programs', path: '/programs' },
  { label: 'Admissions', path: '/admissions' },
  { label: 'Team', path: '/team' },
  { label: 'Gallery', path: '/gallery' },
  { label: 'Events', path: '/events' },
  { label: 'Blog', path: '/blog' },
  { label: 'Contact', path: '/contact' },
];

export const FOOTER_QUICK_LINKS: NavItem[] = [
  { label: 'About Us', path: '/about' },
  { label: 'Our Programs', path: '/programs' },
  { label: 'Admissions', path: '/admissions' },
  { label: 'Our Team', path: '/team' },
  { label: 'Enroll Your Child', path: '/enroll' },
  { label: 'Gallery', path: '/gallery' },
  { label: 'Contact', path: '/contact' },
  { label: 'Blog', path: '/blog' },
  { label: 'Events', path: '/events' },
];

export const FOOTER_PROGRAM_LINKS: NavItem[] = [
  { label: 'Infant Program (12-36 months)', path: '/programs#infant' },
  { label: 'Toddler Program (18-36 months)', path: '/programs#prenursery' },
  { label: 'Preschool (3-6 years)', path: '/programs#nursery' },
];