import {
  LayoutGrid,
  MessageCircle,
  Users,
  Compass,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { NavItem } from './PortalShell';

export const AGENT_NAV: NavItem[] = [
  { href: '/agent', label: 'Agent Dashboard', icon: LayoutGrid },
  { href: '/agent/whatsapp', label: 'WhatsApp Simulator', icon: MessageCircle },
  { href: '/agent/customers', label: 'My Customers', icon: Users },
  { href: '/agent/explore', label: 'Explore Plans', icon: Compass },
  { href: '/agent/verify', label: 'Verify Agent', icon: ShieldCheck },
  { href: '/agent/performance', label: 'Performance', icon: TrendingUp },
];

