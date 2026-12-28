import {
  Home,
  Flag,
  Eye,
  Repeat,
  CheckSquare,
  Bell,
  Settings,
  User,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  key: string;
  href: string;
  icon: LucideIcon;
  labelKey: string;
  badgeKey?: 'unreadNotifications';
}

export const PRIMARY_NAV: NavItem[] = [
  { key: 'home', href: '/', icon: Home, labelKey: 'home' },
  { key: 'goals', href: '/goals', icon: Flag, labelKey: 'goals' },
  { key: 'vision', href: '/vision', icon: Eye, labelKey: 'vision' },
  { key: 'habits', href: '/habits', icon: Repeat, labelKey: 'habits' },
  { key: 'tasks', href: '/tasks', icon: CheckSquare, labelKey: 'tasks' },
  {
    key: 'notifications',
    href: '/notifications',
    icon: Bell,
    labelKey: 'notifications',
    badgeKey: 'unreadNotifications',
  },
  { key: 'settings', href: '/settings', icon: Settings, labelKey: 'settings' },
  { key: 'account', href: '/account', icon: User, labelKey: 'account' },
];

const TITLE_MAP: [RegExp, string][] = [
  [/^\/goals\/new$/, 'titles.goalNew'],
  [/^\/goals\/[^/]+$/, 'titles.goalDetail'],
  [/^\/goals$/, 'goals'],
  [/^\/vision\/new$/, 'titles.visionNew'],
  [/^\/vision\/[^/]+$/, 'titles.visionDetail'],
  [/^\/vision$/, 'vision'],
  [/^\/habits\/new$/, 'titles.habitNew'],
  [/^\/habits\/[^/]+$/, 'titles.habitDetail'],
  [/^\/habits$/, 'habits'],
  [/^\/tasks\/new$/, 'titles.taskNew'],
  [/^\/tasks\/[^/]+$/, 'titles.taskDetail'],
  [/^\/tasks$/, 'tasks'],
  [/^\/notifications$/, 'notifications'],
  [/^\/settings$/, 'settings'],
  [/^\/account$/, 'account'],
];

export function resolvePageTitleKey(pathname: string): string {
  if (pathname === '/' || pathname === '') return 'home';
  for (const [re, key] of TITLE_MAP) {
    if (re.test(pathname)) return key;
  }
  return 'home';
}
