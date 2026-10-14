import type { ReactNode } from 'react';

export type IconName =
  | 'pin' | 'map-pin' | 'phone' | 'clock' | 'mail' | 'heart' | 'users' | 'sparkle'
  | 'book' | 'award' | 'timer' | 'calendar' | 'file' | 'check' | 'leaf' | 'arrow'
  | 'send' | 'menu' | 'close' | 'sun';

export interface NavItem {
  label: string;
  path: string;
}

export interface SiteLinkProps {
  to: string;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  'aria-label'?: string;
}

export type ApplicationField =
  | 'childName' | 'birthDate' | 'gender' | 'program' | 'guardianName'
  | 'phone' | 'email' | 'address' | 'previousSchool'
  | 'medicalConditions' | 'referral';

export type ApplicationErrors = Partial<Record<ApplicationField, string>>;

export type TeamGroup = 'admins' | 'teachers' | 'operators';