import {
  Home,
  Pill,
  ClipboardList,
  AlertTriangle,
  Calendar,
  FileText,
  Users,
  Settings,
  MoreHorizontal,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  match?: RegExp; // optional broader match
}

export const PRIMARY_NAV: NavItem[] = [
  { href: "/today", label: "Today", icon: Home, match: /^\/today/ },
  { href: "/medications", label: "Meds", icon: Pill, match: /^\/medications/ },
  { href: "/reports", label: "Reports", icon: FileText, match: /^\/reports/ },
];

export const SECONDARY_NAV: NavItem[] = [
  { href: "/log", label: "Daily log", icon: ClipboardList, match: /^\/log/ },
  { href: "/incidents", label: "Incidents", icon: AlertTriangle, match: /^\/incidents/ },
  { href: "/appointments", label: "Appointments", icon: Calendar, match: /^\/appointments/ },
  { href: "/children", label: "Children", icon: Users, match: /^\/children/ },
  { href: "/settings", label: "Settings", icon: Settings, match: /^\/settings/ },
];

export const MORE_NAV: NavItem = {
  href: "#more",
  label: "More",
  icon: MoreHorizontal,
};

export function isActive(pathname: string, item: NavItem) {
  if (item.match) return item.match.test(pathname);
  return pathname === item.href || pathname.startsWith(item.href + "/");
}
