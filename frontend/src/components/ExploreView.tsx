import React from 'react';
import { Icon } from './Icon';
import type { I18nContent } from '../types';
import { isLive, pathToRoute, routeToPath } from '../routes';
import { Badge, IconMedallion, SectionHeading, type SacredIconName } from './sacred';
import { FEATURES } from '../features';
import { FaqSection } from '../seo/FaqSection';
import { PAGE_FAQS } from '../seo/faqs';

interface ExploreViewProps {
  t: I18nContent;
}

interface ExploreItem {
  title: string;
  description: string;
  icon: SacredIconName;
  /** Internal route, e.g. `/yatras`. */
  path: string;
}

const ITEMS: ExploreItem[] = [
  {
    title: 'Teertha Yatra',
    description: 'The 12 Jyotirlingas, state sanctuaries and planning for pilgrimages.',
    icon: 'compass-mandala',
    path: '/yatras',
  },
  {
    title: 'Dharma Gurukul',
    description: FEATURES.aiGuru
      ? 'Read the scriptures and Vedas, and ask the AI Guru.'
      : 'Read the scriptures and Vedas.',
    icon: 'palm-leaf-manuscript',
    path: '/knowledge',
  },
  {
    title: 'Mantra and Japa',
    description: 'Chant mantras and keep count of your japa with a digital mala.',
    icon: 'mala',
    path: '/chantingZone',
  },
  {
    title: 'Chakra Sanctuary',
    description: 'Guided meditations for each of the seven chakras.',
    icon: 'mandala',
    path: '/chakraSanctuary',
  },
  {
    title: 'Satsang Community',
    description: 'Discuss spiritual paths, ask questions and share reflections.',
    icon: 'sangha',
    path: '/satsang',
  },
  {
    title: 'Dharma Mart',
    description: 'Pooja essentials and sacred items for worship at home.',
    icon: 'cart-thali',
    path: '/mart',
  },
  {
    title: 'Paroksha Seva',
    description: 'Book poojas and sevas at temples across India, performed in your name.',
    icon: 'diya',
    path: '/divyaMarga',
  },
  {
    title: 'Dharma Uddhar',
    description: 'Support the restoration of historic and neglected temples.',
    icon: 'gopuram',
    path: '/restorationSanctuary',
  },
];

export const ExploreView: React.FC<ExploreViewProps> = () => {
  const navigateHash = (path: string) => {
    window.location.hash = path;
  };

  return (
    <section aria-labelledby="explore-title" className="min-h-screen bg-ds-parchment px-4 py-12 md:px-8 md:py-16">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          as="h1"
          id="explore-title"
          eyebrow="All sections"
          title="Explore Dharma Setu"
          subtitle="Chanting, scriptures, seva, community and pooja essentials, gathered in one place."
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
                  <IconMedallion icon={item.icon} size="md" />
                  <h2 className="mt-4 font-display text-2xl font-semibold leading-tight text-ds-text">
                    {item.title}
                  </h2>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-ds-text-muted">
                    {item.description}
                  </p>
                  <span className="mt-5 flex min-h-6 items-center">
                    {live ? (
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ds-maroon">
                        Open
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

        {/* Questions (same Q&As as the FAQPage structured data) */}
        <FaqSection faqs={PAGE_FAQS.explore} className="mt-20" />
      </div>
    </section>
  );
};
