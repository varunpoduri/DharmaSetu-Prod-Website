import React from 'react';
import { IconMedallion, SectionHeading } from '../sacred';
import { getScriptureTopic, groupTopics, SCRIPTURE_GROUPS } from '../../data/scriptures';
import { FOCUS_RING, GoFn, RouteLink } from './shared';

/**
 * The library beyond the four Vedas, shown on /vedic-scriptures below the Veda cards.
 * One block per group: an overview card with its medallion, then every page in the group.
 */
export const ScriptureLibraryHub = ({ onGo }: { onGo: GoFn }) => (
  <div className="mt-16">
    <SectionHeading
      eyebrow="Beyond the four Samhitas"
      title="The wider library"
      subtitle="The Upanishads and Vedanta, the sciences and limbs attached to the Veda, the Agamas of temple worship, the six schools of philosophy, and the epics and Puranas."
    />

    <div className="mt-10 space-y-8">
      {SCRIPTURE_GROUPS.map((group) => {
        const overview = getScriptureTopic(group.slugs[0]);
        const pages = groupTopics(group.id).slice(1);
        return (
          <section
            key={group.id}
            id={group.id}
            aria-labelledby={`group-${group.id}-title`}
            className="scroll-mt-6 overflow-hidden rounded-2xl border border-ds-border bg-white shadow-[0_1px_2px_rgba(66,43,28,0.04),0_10px_28px_-16px_rgba(66,43,28,0.18)]"
          >
            <div className={`grid gap-0 ${pages.length ? 'lg:grid-cols-[minmax(0,22rem)_1fr]' : ''}`}>
              {/* Group card */}
              <div className={`relative flex flex-col gap-3 bg-ds-ivory p-6 sm:p-7 ${pages.length ? 'border-b border-ds-border lg:border-b-0 lg:border-r' : ''}`}>
                <span aria-hidden="true" className="pointer-events-none absolute inset-x-8 top-0 flex items-center justify-center">
                  <span className="h-px w-full bg-gradient-to-r from-transparent via-ds-gold to-transparent" />
                  <span className="absolute h-1.5 w-1.5 -translate-y-px rotate-45 bg-ds-gold" />
                </span>
                <div className="flex items-center gap-4">
                  <IconMedallion icon={group.icon} size="md" className="shrink-0" />
                  <div className="min-w-0">
                    <h3 id={`group-${group.id}-title`} className="font-cormorant text-2xl font-semibold leading-tight text-ds-text sm:text-[1.75rem]">
                      {group.name}
                    </h3>
                    <p lang="sa" className="font-deva text-base text-ds-maroon">{group.devanagari}</p>
                  </div>
                </div>
                <p className="text-[15px] leading-relaxed text-ds-text-muted">{group.blurb}</p>
                {overview && (
                  <RouteLink
                    view="library"
                    id={overview.slug}
                    onGo={onGo}
                    className={`mt-auto inline-flex w-full items-center justify-center gap-2 rounded-full bg-ds-maroon px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-ds-maroon-hover sm:w-auto sm:self-start ${FOCUS_RING}`}
                  >
                    {pages.length ? `Read the ${overview.shortName ?? overview.name} overview` : `Read ${overview.name}`}
                    <span aria-hidden="true">→</span>
                  </RouteLink>
                )}
              </div>

              {/* Pages in the group */}
              {pages.length > 0 && (
                <ul className="grid content-start gap-x-4 gap-y-1 p-4 sm:grid-cols-2 sm:p-6 xl:grid-cols-3">
                  {pages.map((t) => (
                    <li key={t.slug}>
                      <RouteLink
                        view="library"
                        id={t.slug}
                        onGo={onGo}
                        className={`group flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-ds-parchment ${FOCUS_RING}`}
                      >
                        <IconMedallion icon={t.icon} size="sm" className="shrink-0" />
                        <span className="min-w-0">
                          <span className="block font-cormorant text-lg font-semibold leading-snug text-ds-text group-hover:text-ds-maroon">{t.name}</span>
                          <span lang="sa" className="block truncate font-deva text-[13px] text-ds-text-muted">{t.devanagari}</span>
                        </span>
                      </RouteLink>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        );
      })}
    </div>
  </div>
);
