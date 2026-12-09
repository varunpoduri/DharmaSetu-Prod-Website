import React, { useMemo, useState } from 'react';
import { I18nContent, Language, Sloka } from '../types';
import { OrnamentDivider, SacredCard, SacredIcon } from './sacred';
import { BTN_SECONDARY, BTN_TERTIARY, linkTo } from './Section';

/*
 * A short, checked set of verses for the Home page. Each carries the
 * Devanagari text, a simplified transliteration (no diacritics, per the UI
 * style guide), a plain English rendering and an exact source reference.
 * Additions made in recitation (Om, the vyahritis) are noted, not merged.
 */
interface Verse {
    text: string;
    transliteration: string;
    meaning: string;
    source: string;
    note?: string;
}

const VERSES: Verse[] = [
    {
        text: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन ।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ॥',
        transliteration: "karmanye vadhikaraste ma phaleshu kadachana\nma karma-phala-hetur bhur ma te sango 'stv akarmani",
        meaning: 'Your right is to the action alone, never to its fruits. Do not let the fruit of action be your motive, and do not cling to inaction.',
        source: 'Bhagavad Gita 2.47',
    },
    {
        text: 'ॐ भूर्भुवः स्वः ।\nतत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि ।\nधियो यो नः प्रचोदयात् ॥',
        transliteration: 'om bhur bhuvah svah\ntat savitur varenyam bhargo devasya dhimahi\ndhiyo yo nah prachodayat',
        meaning: 'We meditate on the adorable radiance of the divine Savitr. May it inspire our understanding.',
        source: 'Rigveda 3.62.10 (Gayatri mantra)',
        note: 'The opening words, the vyahritis, are added in daily recitation.',
    },
    {
        text: 'असतो मा सद्गमय ।\nतमसो मा ज्योतिर्गमय ।\nमृत्योर्माऽमृतं गमय ॥',
        transliteration: 'asato ma sad gamaya\ntamaso ma jyotir gamaya\nmrityor ma amritam gamaya',
        meaning: 'Lead me from the unreal to the real. Lead me from darkness to light. Lead me from death to immortality.',
        source: 'Brihadaranyaka Upanishad 1.3.28',
    },
    {
        text: 'त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम् ।\nउर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय माऽमृतात् ॥',
        transliteration: "tryambakam yajamahe sugandhim pushti-vardhanam\nurvarukam iva bandhanan mrityor mukshiya ma 'mritat",
        meaning: 'We worship the three-eyed one, fragrant, who nourishes all. As a ripe cucumber is freed from its stalk, may we be freed from death, and not from immortality.',
        source: 'Rigveda 7.59.12 (Maha Mrityunjaya mantra)',
    },
    {
        text: 'यदा यदा हि धर्मस्य ग्लानिर्भवति भारत ।\nअभ्युत्थानमधर्मस्य तदात्मानं सृजाम्यहम् ॥',
        transliteration: 'yada yada hi dharmasya glanir bhavati bharata\nabhyutthanam adharmasya tadatmanam srijamy aham',
        meaning: 'Whenever dharma declines and adharma rises, O Bharata, then I bring myself forth.',
        source: 'Bhagavad Gita 4.7',
    },
    {
        text: 'ईशा वास्यमिदं सर्वं यत्किञ्च जगत्यां जगत् ।\nतेन त्यक्तेन भुञ्जीथा मा गृधः कस्यस्विद्धनम् ॥',
        transliteration: 'isha vasyam idam sarvam yat kincha jagatyam jagat\ntena tyaktena bhunjitha ma gridhah kasya svid dhanam',
        meaning: 'All this, whatever moves in this moving world, is pervaded by the Lord. Find joy in letting go, and do not covet the wealth of anyone.',
        source: 'Isha Upanishad 1',
    },
    {
        text: 'पत्रं पुष्पं फलं तोयं यो मे भक्त्या प्रयच्छति ।\nतदहं भक्त्युपहृतमश्नामि प्रयतात्मनः ॥',
        transliteration: 'patram pushpam phalam toyam yo me bhaktya prayacchati\ntad aham bhakty-upahritam ashnami prayatatmanah',
        meaning: 'Whoever offers me a leaf, a flower, a fruit or water with devotion, that offering of love from a pure heart I accept.',
        source: 'Bhagavad Gita 9.26',
    },
    {
        text: 'मातृदेवो भव । पितृदेवो भव ।\nआचार्यदेवो भव । अतिथिदेवो भव ॥',
        transliteration: 'matri-devo bhava, pitri-devo bhava\nacharya-devo bhava, atithi-devo bhava',
        meaning: 'Honour your mother as divine. Honour your father as divine. Honour your teacher as divine. Honour your guest as divine.',
        source: 'Taittiriya Upanishad 1.11.2',
    },
    {
        text: 'उद्धरेदात्मनात्मानं नात्मानमवसादयेत् ।\nआत्मैव ह्यात्मनो बन्धुरात्मैव रिपुरात्मनः ॥',
        transliteration: 'uddhared atmanatmanam natmanam avasadayet\natmaiva hy atmano bandhur atmaiva ripur atmanah',
        meaning: 'Lift yourself by your own self, and do not let yourself sink. The self alone is its own friend, and the self alone is its own enemy.',
        source: 'Bhagavad Gita 6.5',
    },
    {
        text: 'उत्तिष्ठत जाग्रत प्राप्य वरान्निबोधत ।\nक्षुरस्य धारा निशिता दुरत्यया दुर्गं पथस्तत्कवयो वदन्ति ॥',
        transliteration: 'uttishthata jagrata prapya varan nibodhata\nkshurasya dhara nishita duratyaya durgam pathas tat kavayo vadanti',
        meaning: 'Arise, awake, and learn by going to the wise. Sharp as the edge of a razor and hard to cross is that path, say the seers.',
        source: 'Katha Upanishad 1.3.14',
    },
];

/** Index of today's verse: changes at local midnight, same for everyone on a given date. */
const todaysIndex = () => {
    const now = new Date();
    const day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000);
    return day % VERSES.length;
};

interface SlokaOfTheDayProps {
    /** Kept for compatibility with older callers; the verse set is curated here. */
    sloka?: Sloka;
    t?: I18nContent;
    currentLanguage?: Language;
}

const NavButton: React.FC<{ dir: 'prev' | 'next'; onClick: () => void }> = ({ dir, onClick }) => (
    <button
        type="button"
        onClick={onClick}
        aria-label={dir === 'prev' ? 'Previous verse' : 'Next verse'}
        className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-ds-border bg-white text-ds-maroon transition-colors hover:border-ds-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-maroon"
    >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d={dir === 'prev' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
        </svg>
    </button>
);

export const SlokaOfTheDay: React.FC<SlokaOfTheDayProps> = () => {
    const today = useMemo(todaysIndex, []);
    const [index, setIndex] = useState(today);
    const verse = VERSES[index];
    const step = (by: number) => setIndex(i => (i + by + VERSES.length) % VERSES.length);
    const firstLine = verse.transliteration.split('\n')[0];
    const youtube = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${firstLine} chanting`)}`;

    return (
        <SacredCard ornament as="article" className="mx-auto max-w-3xl px-5 py-10 sm:px-12 sm:py-12">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-ds-gold-ink">
                {index === today ? "Today's verse" : `Verse ${index + 1} of ${VERSES.length}`}
            </p>

            <div aria-live="polite">
                <p
                    lang="sa"
                    className="mt-6 whitespace-pre-line font-['Noto_Serif_Devanagari','Noto_Sans_Devanagari',serif] text-[1.35rem] leading-[1.9] text-ds-text sm:text-[1.65rem]"
                >
                    {verse.text}
                </p>
                <p className="mx-auto mt-4 max-w-xl whitespace-pre-line text-[15px] italic leading-relaxed text-ds-text-muted">
                    {verse.transliteration}
                </p>

                <OrnamentDivider width={140} className="mx-auto my-7" />

                <p className="mx-auto max-w-xl font-cormorant text-xl leading-snug text-ds-text sm:text-[1.4rem]">{verse.meaning}</p>
            </div>

            <div className="mt-6 flex items-center justify-center gap-4">
                <NavButton dir="prev" onClick={() => step(-1)} />
                <p className="flex min-w-0 items-center gap-2 text-sm font-medium text-ds-gold-ink">
                    <SacredIcon name="scroll" size={18} className="shrink-0" />
                    <cite className="not-italic">{verse.source}</cite>
                </p>
                <NavButton dir="next" onClick={() => step(1)} />
            </div>
            {verse.note ? <p className="mt-2 text-xs text-ds-text-muted">{verse.note}</p> : null}

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <a href={youtube} target="_blank" rel="noopener noreferrer" className={BTN_SECONDARY}>
                    <SacredIcon name="nada" size={18} />
                    Listen on YouTube
                    <span className="sr-only">(opens in a new tab)</span>
                </a>
                <a {...linkTo('chantingZone')} className={BTN_TERTIARY}>
                    Chant along in the Chanting Zone
                    <span aria-hidden="true">&rarr;</span>
                </a>
            </div>
          </div>
        </SacredCard>
    );
};
