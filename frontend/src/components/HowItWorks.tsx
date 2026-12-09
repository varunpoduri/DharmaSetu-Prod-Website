import React from 'react';
import { IconMedallion, SectionHeading, type SacredIconName } from './sacred';
import { CONTAINER, SECTION_PAD, linkTo } from './Section';

interface Step {
    title: string;
    description: string;
    icon: SacredIconName;
}

/* The Paroksha Seva booking flow, in the order a devotee goes through it. */
const STEPS: Step[] = [
    {
        title: 'Choose a seva',
        description: 'Browse abhishekams, homas and archanas by temple or by purpose, and pick a date.',
        icon: 'temple',
    },
    {
        title: 'Give your sankalpa',
        description: 'Share the name, gotra and nakshatra the priest will recite during the ritual.',
        icon: 'sankalpa',
    },
    {
        title: 'The seva is performed',
        description: 'A priest at the temple performs the seva in your name on the chosen day.',
        icon: 'pandit',
    },
    {
        title: 'Follow it in My bookings',
        description: 'See each stage as it happens, including prasad dispatch where the seva includes it.',
        icon: 'prasad',
    },
];

/** "How Paroksha Seva works": a real four-step sequence on the dark pink band. */
export const HowItWorks: React.FC = () => (
    <section id="how-it-works" aria-labelledby="how-it-works-title" className={`relative overflow-hidden bg-ds-darkpink ${SECTION_PAD}`}>
        <div className={CONTAINER}>
            <SectionHeading
                id="how-it-works-title"
                tone="dark"
                eyebrow="How it works"
                title="How a seva reaches the temple"
                subtitle="Paroksha means beyond sight. You take part in a temple ritual from wherever you are."
            />

            <ol className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
                {STEPS.map((step, i) => (
                    <li key={step.title} className="relative flex flex-col items-center text-center">
                        {/* Thin connecting rule between steps on wide screens */}
                        {i < STEPS.length - 1 ? (
                            <span aria-hidden="true" className="absolute left-[calc(50%+48px)] top-8 hidden h-px w-[calc(100%-64px)] bg-ds-gold/30 lg:block" />
                        ) : null}
                        <IconMedallion icon={step.icon} tone="darkpink" size="md" />
                        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.24em] text-ds-gold">Step {i + 1}</p>
                        <h3 className="mt-2 font-cormorant text-2xl font-semibold leading-tight text-ds-ivory">{step.title}</h3>
                        <p className="mt-2 max-w-[16rem] text-[15px] leading-relaxed text-[#EADFCB]">{step.description}</p>
                    </li>
                ))}
            </ol>

            <div className="mt-14 flex justify-center">
                <a
                    {...linkTo('divyaMarga')}
                    className="inline-flex min-h-11 items-center justify-center rounded-full bg-ds-parchment px-8 text-[15px] font-semibold text-ds-maroon transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-gold"
                >
                    Book a seva
                </a>
            </div>
        </div>
    </section>
);
