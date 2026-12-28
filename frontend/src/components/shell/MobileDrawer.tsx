'use client';

import { X } from 'lucide-react';
import { useEffect } from 'react';
import { usePathname } from '../../i18n/navigation';
import { Sidebar } from './Sidebar';

export function MobileDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();

  useEffect(() => {
    if (open) onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 md:hidden">
      <div
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative flex h-full w-64 flex-col bg-white shadow-xl dark:bg-neutral-900">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 z-10 rounded-md p-1 text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
          aria-label="Close menu"
        >
          <X className="h-4 w-4" />
        </button>
        <Sidebar onNavigate={onClose} />
      </aside>
    </div>
  );
}
