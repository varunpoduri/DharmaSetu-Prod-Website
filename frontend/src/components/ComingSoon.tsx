import React from 'react';
import { Icon } from './Icon';
import { MODULE_NAMES, PRIMARY_NAV, routeToPath } from '../routes';
import type { View } from '../types';
import { IconMedallion, OrnamentDivider, SacredIcon, type SacredIconName } from './sacred';
import { useContentVersion } from '../contexts/ContentVersion';

interface ComingSoonProps {
  view: string;
  id?: string | null;
  onNavigate: (view: View, id?: string | number) => void;
}

/** A line-art mark for each module that is not open yet. */
const MODULE_ICON: Record<string, SacredIconName> = {
  temples: 'temple',
  poojas: 'kalash',
  yatras: 'compass-mandala',
  yatraPlanner: 'compass-mandala',
  nearby: 'compass-mandala',
  events: 'calendar-panchang',
  satsang: 'sangha',
  chatRoom: 'sangha',
  chakraSanctuary: 'mandala',
  cosmos: 'navagraha',
  restorationSanctuary: 'gopuram',
  restorationSubmission: 'gopuram',
  stateSanctuary: 'gopuram',
  ecoInnovation: 'leaf-eco',
};

/** Icons for the live sections listed below the message. */
const LIVE_ICON: Record<string, SacredIconName> = {
  divyaMarga: 'diya',
  mart: 'cart-thali',
  knowledge: 'palm-leaf-manuscript',
  meditationZone: 'meditation',
};

/**
 * Shown for every module outside the MVP launch scope until temples and
 * partners are onboarded. Points visitors to the sections that are open.
 */
export const ComingSoon = ({ view, id, onNavigate }: ComingSoonProps) => {
  const name = (id && MODULE_NAMES[`${view}/${id}`]) || MODULE_NAMES[view] || 'This section';
  const liveModules = PRIMARY_NAV.filter(item => item.route !== 'home');
  const { isOld } = useContentVersion();

  return (
    <section aria-labelledby="coming-soon-title" className="flex min-h-[70vh] items-center justify-center bg-ds-parchment px-4 py-16">
      <div className="w-full max-w-xl text-center">
        <IconMedallion icon={MODULE_ICON[view] ?? 'diya'} size="lg" className="mx-auto" />
        <p className="ds-eyebrow mt-6">Coming soon</p>
        <h1 id="coming-soon-title" className="mt-2 font-cormorant text-4xl font-semibold text-ds-text sm:text-5xl">
          {name}
        </h1>
        <div className="mt-4 flex justify-center">
          <OrnamentDivider width={180} />
        </div>
        <p className="mx-auto mt-5 max-w-md leading-relaxed text-ds-text-muted">
          We are onboarding temples and partners for {name}. It will open here once they are ready.
          {isOld ? ' Meanwhile, these sections are live:' : ' These sections are open now:'}
        </p>

        <ul className="mt-8 grid grid-cols-1 gap-3 text-left sm:grid-cols-2">
          {liveModules.map(item => (
            <li key={item.route}>
              <a
                href={routeToPath(item.route)}
                onClick={e => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                  e.preventDefault();
                  onNavigate(item.route as View);
                }}
                className="group flex min-h-14 items-center gap-3 rounded-2xl border border-ds-border bg-white px-4 py-3 font-medium text-ds-text shadow-ds-1 transition-colors hover:border-ds-gold"
              >
                <SacredIcon name={LIVE_ICON[item.route] ?? 'om'} size={22} className="shrink-0 text-ds-gold-ink" />
                <span className="flex-1">{item.label}</span>
                <Icon name="arrow-right" className="h-4 w-4 text-ds-maroon transition-transform group-hover:translate-x-0.5" />
              </a>
            </li>
          ))}
        </ul>

        <a
          href="/"
          onClick={e => {
            if (e.metaKey || e.ctrlKey || e.shiftKey) return;
            e.preventDefault();
            onNavigate('home');
          }}
          className="btn-tertiary mt-6"
        >
          {isOld ? 'Back to Home' : 'Back to home'}
        </a>
      </div>
    </section>
  );
};
