import {
  LayoutGrid,
  UserCheck,
  ShieldCheck,
  FileText,
  MessageCircle,
  ClipboardList,
} from 'lucide-react';
import { NavItem } from './PortalShell';

export const ADMIN_NAV: NavItem[] = [
  { href: '/admin', label: 'Dashboard', icon: LayoutGrid },
  { href: '/admin/agents', label: 'Agents', icon: UserCheck },
  { href: '/admin/operations', label: 'Operations Queue', icon: ShieldCheck },
  { href: '/admin/plans', label: 'Insurance Plans', icon: FileText },
  { href: '/admin/whatsapp', label: 'WhatsApp Hub', icon: MessageCircle },
  { href: '/admin/audit-logs', label: 'Audit Logs', icon: ClipboardList },
];

