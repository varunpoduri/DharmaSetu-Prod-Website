import React from 'react';
import { Icon } from './Icon';
import { MODULE_NAMES, PRIMARY_NAV, routeToPath } from '../routes';
import type { View } from '../types';

interface ComingSoonProps {
  view: string;
  id?: string | null;
  onNavigate: (view: View, id?: string | number) => void;
}

/**
 * Shown for every module outside the MVP launch scope (Paroksha Seva,
 * Dharma Mart, Dharma Gurukul and Meditation Zone) until temples and
 * partners are onboarded.
 */
export const ComingSoon = ({ view, id, onNavigate }: ComingSoonProps) => {
  const name = (id && MODULE_NAMES[`${view}/${id}`]) || MODULE_NAMES[view] || 'This section';
  const liveModules = PRIMARY_NAV.filter(item => item.route !== 'home');

  return (
    <section className="min-h-[70vh] flex items-center justify-center px-4 py-16 bg-[#FAF5ED]">
      <div className="max-w-xl w-full text-center">
        <div className="mx-auto mb-6 w-16 h-16 rounded-full flex items-center justify-center bg-[#6B1717]/10 border border-[#D4AF37]/50 text-[#6B1717]">
          <Icon name="diya" className="w-8 h-8" />
        </div>
        <p className="text-xs uppercase tracking-[0.25em] text-[#8C6D35] font-serif font-semibold mb-2">Coming soon</p>
        <h1 className="font-cormorant text-4xl font-bold text-[#3B0F0F] mb-4">{name}</h1>
        <p className="text-[#5C4A3A] font-serif leading-relaxed mb-10">
          We are onboarding temples and partners for {name}. It will open here once they are ready.
          Meanwhile, these sections are live:
        </p>

        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
          {liveModules.map(item => (
            <li key={item.route}>
              <a
                href={routeToPath(item.route)}
                onClick={e => { e.preventDefault(); onNavigate(item.route as View); }}
                className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-white border border-[#E8DFC9] hover:border-[#6B1717]/50 hover:shadow-md transition-all font-serif font-semibold text-[#3B0F0F]"
              >
                <span>{item.label}</span>
                <Icon name="arrow-right" className="w-4 h-4 text-[#6B1717]" />
              </a>
            </li>
          ))}
        </ul>

        <a
          href="/"
          onClick={e => { e.preventDefault(); onNavigate('home'); }}
          className="inline-block mt-8 text-sm font-serif font-semibold text-[#6B1717] underline underline-offset-4"
        >
          Back to Home
        </a>
      </div>
    </section>
  );
};
