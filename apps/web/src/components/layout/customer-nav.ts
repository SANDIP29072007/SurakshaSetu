import {
  Home,
  ShieldCheck,
  BookOpen,
  LayoutGrid,
  UserCheck,
  CreditCard,
  HeartPulse,
  FilePlus2,
  Bell,
  Bot,
} from 'lucide-react';
import { NavItem } from './PortalShell';

export const CUSTOMER_NAV: NavItem[] = [
  { href: '/customer', label: 'Dashboard', icon: Home },
  { href: '/customer/policies', label: 'My Policies', icon: ShieldCheck },
  { href: '/customer/understand', label: 'Understand Insurance', icon: BookOpen },
  { href: '/customer/explore', label: 'Explore Insurance', icon: LayoutGrid },
  { href: '/customer/verify-agent', label: 'Verify Agent', icon: UserCheck },
  { href: '/customer/payments', label: 'Premium Payments', icon: CreditCard },
  { href: '/customer/health', label: 'Policy Health', icon: HeartPulse },
  { href: '/customer/claims', label: 'Start a Claim', icon: FilePlus2 },
  { href: '/customer/notifications', label: 'Notifications', icon: Bell },
  { href: '/customer/understand', label: 'AI Assistant', icon: Bot },
];
