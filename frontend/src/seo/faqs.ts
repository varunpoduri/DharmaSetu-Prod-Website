/**
 * Frequently asked questions, keyed by internal view (see routes.ts).
 *
 * One source for three outputs, so they always say the same thing:
 *   - the visible FAQ section on the page (components use <FaqSection faqs={PAGE_FAQS.view} />),
 *   - the FAQPage JSON-LD for that page (schemas.ts),
 *   - the pre-rendered HTML fallback crawlers read (vite.config.ts).
 *
 * Rules: answers are direct (one to three sentences), factual, and describe how
 * the site actually works today. No invented policies, timelines or prices.
 * Pure data, no browser APIs: vite.config.ts imports this at build time.
 */

export interface Faq {
  q: string;
  a: string;
}

export const PAGE_FAQS: Record<string, Faq[]> = {
  home: [
    {
      q: 'What is Dharma Setu?',
      a: 'Dharma Setu brings the practice of Sanatana Dharma online. You can book sevas at temples through Paroksha Seva, buy pooja essentials in the Dharma Mart, read the scriptures in Dharma Gurukul and practise in the Meditation Zone.',
    },
    {
      q: 'Which sections are open now?',
      a: 'Paroksha Seva, Dharma Mart, Dharma Gurukul, the Meditation and Chanting Zones, Daily Sadhana, the Vedic Scriptures library, the daily Panchang and the Satsang Community are open. Other sections show Coming soon until temples and partners are onboarded.',
    },
    {
      q: 'How does a Paroksha Seva work?',
      a: 'Choose a seva and share the name, gotra and date for the sankalpa, and an address for the prasad. The temple pandit accepts the request and performs the seva, and you can follow each stage under My sankalpas.',
    },
    {
      q: 'Do I need an account?',
      a: 'No account is needed to read, chant, meditate or check the Panchang. To book a seva you sign in, so that the sankalpa is saved to your account.',
    },
    {
      q: 'Which languages can I use?',
      a: 'Many pages can be switched between English, Hindi and Telugu from the language menu in the header.',
    },
  ],

  divyaMarga: [
    {
      q: 'What is a Paroksha Seva?',
      a: 'A Paroksha Seva is a pooja, abhishekam, homa or other seva performed at a temple on your behalf while you are elsewhere. The sankalpa is taken in your name and gotra, and the prasad is posted to your home.',
    },
    {
      q: 'How is my sankalpa done?',
      a: 'When you book, you give the devotee’s name, gotra and the date, and optionally the rashi and nakshatra. These details go to the temple pandit, who takes the sankalpa in that name when performing the seva.',
    },
    {
      q: 'When is my seva confirmed?',
      a: 'A seva is confirmed only when the temple pandit accepts your request. Until then it shows as Requested under My sankalpas.',
    },
    {
      q: 'When do I receive the prasad?',
      a: 'After the seva is performed, the prasad is sent to the address you gave, and My sankalpas shows when it has been sent and delivered. Each seva lists what is included, such as a prasad box or sacred thread.',
    },
    {
      q: 'How can I follow my booking?',
      a: 'Open My sankalpas. Each booking moves through Requested, Accepted, Being performed, Performed, Record shared, Prasad sent and Delivered.',
    },
    {
      q: 'Do I need to sign in to book?',
      a: 'Yes. Booking a seva asks you to sign in, so the sankalpa and its progress are saved to your account.',
    },
  ],

  knowledge: [
    {
      q: 'What is Dharma Gurukul?',
      a: 'Dharma Gurukul is the learning section of Dharma Setu: a library of source texts of Sanatana Dharma in Sanskrit with translation, suggested reading for where to begin, and guided courses in preparation.',
    },
    {
      q: 'Which texts can I read here?',
      a: 'The library covers the Vedas, Upanishads, Gitas, Itihasas and Puranas. Texts that are ready can be read now; others are listed under In preparation while they are checked.',
    },
    {
      q: 'Where should a beginner start?',
      a: 'The Suggested reading section groups a few texts into short reading paths, each with a line on what it covers. Open any title to read it in Sanskrit with translation.',
    },
    {
      q: 'Are the courses open?',
      a: 'Not yet. Our teachers are preparing the courses; until they open, the source texts are available under Sacred texts.',
    },
    {
      q: 'How is this different from Vedic Scriptures?',
      a: 'Dharma Gurukul is for reading the texts themselves. The Vedic Scriptures section gives overviews of the four Vedas and related literature, and that content is pending scholar review.',
    },
  ],

  meditationZone: [
    {
      q: 'What is in the Meditation Zone?',
      a: 'Guided mantra and dhyana tracks you can choose by day of the week, deity, purpose or festival, a meditation timer, and a record of your own practice.',
    },
    {
      q: 'Why choose a track by day of the week?',
      a: 'In Hindu tradition each weekday is associated with a deity, for example Monday with Shiva, Tuesday with Hanuman and Sunday with Surya. The By Day section suggests tracks for that day’s deity.',
    },
    {
      q: 'How long should I meditate?',
      a: 'The timer offers 5, 10, 20, 30 or 60 minutes. Daily Sadhana suggests sitting for ten minutes, in silence or with a soft drone.',
    },
    {
      q: 'Do I need to sign in?',
      a: 'No. Your favourite tracks and your session history are kept in this browser on your device.',
    },
    {
      q: 'Does it work offline?',
      a: 'The meditation timer works offline. Tracks need a connection to load.',
    },
  ],

  chantingZone: [
    {
      q: 'What is a mala of 108?',
      a: 'A japa mala is a string of 108 beads used to count repetitions of a mantra; one pass around it is one round of 108. The counter here is set to 108 by default and also offers 11, 21, 51 and 1008.',
    },
    {
      q: 'How do I count japa here?',
      a: 'Choose a chant, then tap the bead for each repetition, or press the Space bar. When you reach the count, the mala is marked complete.',
    },
    {
      q: 'Does a completed mala count in Daily Sadhana?',
      a: 'Yes. Completing a round of 108 or more marks today’s japa as done in Daily Sadhana.',
    },
    {
      q: 'What does Recite & Verify do?',
      a: 'It lets you record yourself chanting, play it back and compare it with the full chant. The recording stays in your browser.',
    },
    {
      q: 'Is there a mode for children?',
      a: 'Yes. Kids mode has Chant Along, Repeat & Learn and Spelling practice, with levels and a daily streak to encourage regular practice.',
    },
  ],

  dailySadhana: [
    {
      q: 'What is Daily Sadhana?',
      a: 'Four short practices for each day: light the diya, chant one round of japa, read the verse of the day, and sit in meditation. Do them in any order; each one you finish lights a lamp.',
    },
    {
      q: 'How is my streak counted?',
      a: 'Your streak is the number of consecutive days with at least one practice, ending today, or yesterday if you have not started today.',
    },
    {
      q: 'What are the milestones?',
      a: 'First lamp, First mala, First sitting, Seven days in a row, and A mandala of days, which is reached after practising on 48 days.',
    },
    {
      q: 'Where is my record kept?',
      a: 'Your daily record is kept in this browser on your device. If you are signed in, your account’s streak is counted too.',
    },
    {
      q: 'How do japa and meditation get marked done?',
      a: 'A round of 108 in the Chanting Zone marks japa as done, and a session of a minute or more in the Meditation Zone marks meditation as done.',
    },
  ],

  panchang: [
    {
      q: 'What is a Panchang?',
      a: 'A Panchang is the Hindu almanac. Its five limbs (pancha anga) are tithi, vara (weekday), nakshatra, yoga and karana, which together describe the character of a day.',
    },
    {
      q: 'What is a tithi?',
      a: 'A tithi is a lunar day: the time the Moon takes to move 12 degrees ahead of the Sun. A lunar month has 30 tithis, 15 in the waxing Shukla paksha and 15 in the waning Krishna paksha.',
    },
    {
      q: 'What is a nakshatra?',
      a: 'A nakshatra is one of 27 lunar mansions, each spanning 13°20′ of the sidereal zodiac. The day’s nakshatra is the one the Moon occupies.',
    },
    {
      q: 'How is the Panchang calculated here?',
      a: 'From the positions of the Sun and Moon, computed with standard astronomical formulas and the Lahiri (Chitrapaksha) ayanamsha. Tithi, nakshatra, yoga and karana are taken at sunrise in New Delhi (IST).',
    },
    {
      q: 'Are the times right for my city?',
      a: 'They are approximate and calculated for New Delhi. Elsewhere in India sunrise and muhurta times differ by a few minutes to over an hour, so for vratas and ceremonies follow your local panchang or priest.',
    },
    {
      q: 'What is Rahu kaal?',
      a: 'Rahu kaal is one eighth of the daytime, set by the weekday, that is traditionally avoided for beginning new work.',
    },
  ],

  explore: [
    {
      q: 'What can I find on Dharma Setu?',
      a: 'Temple sevas through Paroksha Seva, pooja essentials in the Dharma Mart, scriptures in Dharma Gurukul, mantra and japa in the Chanting Zone, guided meditation, Daily Sadhana, a daily Panchang and the Satsang Community.',
    },
    {
      q: 'Why do some sections say Coming soon?',
      a: 'Those sections open as temples and partners are onboarded. Sections that are ready show Open.',
    },
    {
      q: 'Where should I start?',
      a: 'Daily Sadhana is a good first step: four short practices that take you through the Chanting Zone, the verse of the day and the Meditation Zone.',
    },
    {
      q: 'How do I book a seva at a temple?',
      a: 'Go to Paroksha Seva, choose a seva and share the details for the sankalpa. The temple pandit accepts the request and performs the seva in your name.',
    },
  ],

  privacy: [
    {
      q: 'What data does Dharma Setu collect?',
      a: 'Account details such as your name, email address and phone number; spiritual details you choose to share, such as gotra, nakshatra, rashi and Ishta Devata; and booking details such as sankalpa notes and the address for prasad.',
    },
    {
      q: 'Is my data sold?',
      a: 'No. The policy states that your spiritual activity is never sold, used for advertising or brokered.',
    },
    {
      q: 'How do I export or delete my data?',
      a: 'From Settings you can export your data as a JSON file or delete your account and history.',
    },
    {
      q: 'Does the site use cookies?',
      a: 'It uses essential cookies for sign-in sessions and security, and your browser’s local storage for offline use and preferences.',
    },
    {
      q: 'Whom do I contact about my data?',
      a: 'Write to the Data Protection Office at privacy@dharmasetu.com.',
    },
  ],
};

/** FAQs for a view, or an empty list. */
export const faqsFor = (view: string): Faq[] => PAGE_FAQS[view] ?? [];
