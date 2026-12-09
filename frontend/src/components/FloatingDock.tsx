import React from 'react';
import { Icon } from './Icon';
import { useHashRouter } from '../hooks/useHashRouter';
import { useModal } from '../contexts/ModalContext';
import { useAuth } from '../contexts/AuthContext';
import { navigate } from '../routes';
import { SacredIcon } from './sacred';
import { useContentVersion } from '../contexts/ContentVersion';

interface DockItem {
  label: string;
  /** Route this item represents, used for the active state. Empty for modal tools. */
  view: string;
  icon: React.ReactNode;
  action: () => void;
}

/**
 * Mobile bottom bar: a solid parchment strip with a hairline rule.
 * Panchang and AI Guru live here on mobile so nothing floats over page content.
 */
export const FloatingDock = () => {
  const { view: currentView } = useHashRouter();
  const { openModal } = useModal();
  const { currentUser } = useAuth();
  const { isOld } = useContentVersion();

  const isActive = (view: string) => {
    if (!view) return false;
    if (view === 'home') return currentView === 'home' || (currentView as string) === '';
    return currentView === view;
  };

  const items: DockItem[] = [
    { label: 'Home', view: 'home', icon: <SacredIcon name="griha" size={22} />, action: () => navigate('home') },
    { label: 'Seva', view: 'divyaMarga', icon: <SacredIcon name="diya" size={22} />, action: () => navigate('divyaMarga') },
    { label: 'AI Guru', view: '', icon: <SacredIcon name="guru" size={22} />, action: () => openModal('aiGuruChat') },
    { label: 'Panchang', view: 'panchang', icon: <SacredIcon name="calendar-panchang" size={22} />, action: () => navigate('panchang') },
    {
      label: isOld ? 'You' : currentUser ? 'Profile' : 'Sign in',
      view: 'settings',
      icon: <Icon name="user-circle" className="h-[22px] w-[22px]" />,
      action: () => (currentUser ? navigate('settings') : openModal('login')),
    },
  ];

  return (
    <nav
      aria-label="Quick navigation"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-ds-border bg-ds-parchment pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="mx-auto flex max-w-md items-stretch justify-around px-1">
        {items.map(item => {
          const active = isActive(item.view);
          return (
            <li key={item.label} className="flex-1">
              <button
                type="button"
                onClick={item.action}
                aria-current={active ? 'page' : undefined}
                className={`relative flex min-h-[60px] w-full cursor-pointer flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium transition-colors ${
                  active ? 'text-ds-maroon' : 'text-ds-text-muted hover:text-ds-text'
                }`}
              >
                {active && <span aria-hidden="true" className="absolute inset-x-5 top-0 h-[2px] rounded-full bg-ds-gold" />}
                <span className={active ? 'text-ds-maroon' : 'text-ds-gold-ink'}>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
