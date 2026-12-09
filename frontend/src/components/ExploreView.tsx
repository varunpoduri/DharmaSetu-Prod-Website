import React from 'react';
import { Icon } from './Icon';
import type { I18nContent } from '../types';
import { isLive, pathToRoute, routeToPath } from '../routes';
import { Badge, IconMedallion, SacredIcon, SectionHeading, type SacredIconName } from './sacred';
import { useContentVersion } from '../contexts/ContentVersion';

interface ExploreViewProps {
  t: I18nContent;
}

interface ExploreItem {
  title: string;
  description: string;
  icon: SacredIconName;
  /** Internal route, e.g. `/yatras`. */
  path: string;
  /** Pre-redesign copy, shown when the Old content version is selected. */
  oldTitle?: string;
  oldDescription: string;
  /** Pre-redesign card watermark (was an emoji), as a SacredIcon. Old version only. */
  oldWatermark: SacredIconName;
}

const ITEMS: ExploreItem[] = [
  {
    title: 'Teertha Yatra',
    description: 'The 12 Jyotirlingas, state sanctuaries and planning for pilgrimages.',
    icon: 'compass-mandala',
    path: '/yatras',
    oldDescription: 'Explore the 12 Jyotirlingas, state sanctuaries, and plan holy pilgrimages.',
    oldWatermark: 'compass-mandala',
  },
  {
    title: 'Dharma Gurukul',
    description: 'Read the scriptures and Vedas, and ask the AI Guru.',
    icon: 'palm-leaf-manuscript',
    path: '/knowledge',
    oldDescription: 'Read the ancient scriptures, Vedas, and consult the AI Guru.',
    oldWatermark: 'book-open-ornate',
  },
  {
    title: 'Mantra and Japa',
    description: 'Chant mantras and keep count of your japa with a digital mala.',
    icon: 'mala',
    path: '/chantingZone',
    oldTitle: 'Mantra Yoga & Japa',
    oldDescription: 'Chant divine mantras with Japa mala tracking, streaks & punya points.',
    oldWatermark: 'mala',
  },
  {
    title: 'Chakra Sanctuary',
    description: 'Guided meditations for each of the seven chakras.',
    icon: 'mandala',
    path: '/chakraSanctuary',
    oldDescription: 'Balance your life energy centers with specialized chakra meditations.',
    oldWatermark: 'meditation',
  },
  {
    title: 'Satsang Community',
    description: 'Discuss spiritual paths, ask questions and share reflections.',
    icon: 'sangha',
    path: '/satsang',
    oldDescription: 'Discuss spiritual paths, ask questions, and share sacred thoughts.',
    oldWatermark: 'pranam',
  },
  {
    title: 'Dharma Mart',
    description: 'Pooja essentials and sacred items for worship at home.',
    icon: 'cart-thali',
    path: '/mart',
    oldDescription: 'Procure pure, lab-tested, temple-sourced pooja essentials.',
    oldWatermark: 'diya',
  },
  {
    title: 'Paroksha Seva',
    description: 'Book poojas and sevas at temples across India, performed in your name.',
    icon: 'diya',
    path: '/divyaMarga',
    oldDescription: 'Book poojas and sevas at temples across India, performed in your name.',
    oldWatermark: 'sparkle',
  },
  {
    title: 'Dharma Uddhar',
    description: 'Support the restoration of historic and neglected temples.',
    icon: 'gopuram',
    path: '/restorationSanctuary',
    oldDescription: 'Participate in rebuilding or restoring historical, neglected temples.',
    oldWatermark: 'temple',
  },
];

export const ExploreView: React.FC<ExploreViewProps> = () => {
  const { isOld } = useContentVersion();
  const navigateHash = (path: string) => {
    window.location.hash = path;
  };

  return (
    <section aria-labelledby="explore-title" className="min-h-screen bg-ds-parchment px-4 py-12 md:px-8 md:py-16">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          as="h1"
          id="explore-title"
          eyebrow={
            isOld ? (
              <span className="inline-flex items-center gap-2">
                <SacredIcon name="om" size={18} className="text-ds-gold-ink" />
                All sections
              </span>
            ) : (
              'All sections'
            )
          }
          title="Explore Dharma Setu"
          subtitle={
            isOld
              ? 'Access the wider spiritual infrastructure — chants, scriptures, communities, and sacred commerce.'
              : 'Chanting, scriptures, seva, community and pooja essentials, gathered in one place.'
          }
        />

        <ul className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ITEMS.map(item => {
            const { view, id } = pathToRoute(item.path);
            const live = isLive(view, id);
            return (
              <li key={item.title} className="flex">
                <a
                  href={routeToPath(view, id)}
                  onClick={e => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                    e.preventDefault();
                    navigateHash(item.path);
                  }}
                  className="ds-card group relative flex w-full flex-col items-center px-5 pb-5 pt-7 text-center transition-colors hover:border-ds-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-maroon"
                >
                  {isOld && (
                    <SacredIcon
                      name={item.oldWatermark}
                      size={44}
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-3 right-3 text-ds-gold-ink opacity-[0.08] transition-opacity duration-500 group-hover:opacity-[0.16]"
                    />
                  )}
                  <IconMedallion icon={item.icon} size="md" />
                  <h2 className="mt-4 font-display text-2xl font-semibold leading-tight text-ds-text">
                    {isOld ? item.oldTitle ?? item.title : item.title}
                  </h2>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-ds-text-muted">
                    {isOld ? item.oldDescription : item.description}
                  </p>
                  <span className="mt-5 flex min-h-6 items-center">
                    {live ? (
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ds-maroon">
                        {isOld ? 'Enter' : 'Open'}
                        <Icon name="arrow-right" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    ) : (
                      <Badge tone="neutral">Coming soon</Badge>
                    )}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};
