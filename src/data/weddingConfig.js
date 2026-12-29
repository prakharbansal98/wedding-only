/**
 * ============================================================
 *  WEDDING INVITATION — CENTRALIZED CONFIGURATION
 *  Variant: Wedding Only (Wedding-Only)
 * ============================================================
 */

const weddingConfig = {
  /* ──────────────────── COUPLE ──────────────────── */
  couple: {
    bride: {
      firstName: 'Shreya',
      lastName: '',
      fullName: 'Shreya',
    },
    groom: {
      firstName: 'Prakhar',
      lastName: '',
      fullName: 'Prakhar',
    },
    initials: 'S & P',
    tagline: 'Two souls, one beautiful journey',
    hashtag: '#PSForever',
  },

  /* ──────────────── FAMILIES (PAGE 06) ──────────────── */
  families: {
    bride: {
      role: 'BRIDE',
      name: 'SHREYA',
      parentRelation: 'Daughter of',
      parents: 'Ms. Ruchi Agarwal & Mr. Rohit Agarwal',
      grandparentRelation: 'Granddaughter of',
      grandparents: 'Mrs. Shashi Agarwal & Late Sh. Anand Kumar Agarwal',
      complimentsLabel: 'With Best Compliments From:',
      compliments: 'Mr. Kushagra Agarwal',
    },
    groom: {
      role: 'GROOM',
      name: 'PRAKHAR',
      parentRelation: 'Son of',
      parents: 'Ms. Renu Agarwal & Mr. Man Mohan',
      grandparentRelation: 'Grandson of',
      grandparents: 'Late Smt. Urmilla Agarwal & Late Sh. Harish Chandra Agarwal',
    },
  },

  /* ──────────────── PRE-WEDDING PHOTOS (PAGE 03) ──────────────── */
  about: {
    heading: 'A Few Moments Before Forever',
    moments: [
      {
        image: '/images/moment-1.jpg',
        alt: 'Shreya and Prakhar sitting together by the waves',
      },
      {
        image: '/images/moment-2.jpg',
        alt: 'Shreya and Prakhar walking hand in hand along the shoreline in black and white',
      },
      {
        image: '/images/moment-3.jpg',
        alt: 'Shreya and Prakhar seated on the beach looking at one another',
      },
    ],
  },

  /* ──────────────── WEDDING DETAILS ──────────────── */
  wedding: {
    date: '2027-02-04',
    countdownTarget: '2027-02-04T21:00:00+05:30',
    displayDate: '4 February 2027',
    shortDate: '4 Feb 2027',
    time: '9:00 PM onwards',
    weddingDayMessage: 'Today We Begin Forever — Happy Wedding Day!',
    venue: {
      name: 'The Krati Resort',
      address: 'The Krati Resort, Bareilly',
      city: 'Bareilly',
      description:
        'Surrounded by warm hospitality and serene celebration lawns in Bareilly — where our forever begins.',
      mapUrl: 'https://maps.google.com/?q=The+Krati+Resort+Bareilly',
    },
    venues: [
      {
        eventLabel: 'Wedding Ceremony · 4 February 2027 · 9:00 PM',
        name: 'The Krati Resort',
        address: 'The Krati Resort, Bareilly',
        city: 'Bareilly',
        mapUrl: 'https://maps.google.com/?q=The+Krati+Resort+Bareilly',
      },
    ],
  },

  /* ──────────────── EVENTS ──────────────── */
  events: [
    {
      name: 'Wedding',
      date: '4 February 2027',
      time: '9:00 PM',
      venue: 'The Krati Resort, Bareilly',
      description:
        'Under an open sky adorned with flowers, we take the sacred vows that will bind our hearts forever.',
      icon: 'Heart',
    },
  ],

  /* ──────────────── INVITATION MESSAGE ──────────────── */
  invitation: {
    heading: 'With Family Blessings',
    message:
      'Together with our families, Shreya & Prakhar request the honor of your presence at the celebration of our union.',
    closingLine: 'We would be honored to have you celebrate with us.',
    hashtag: '#PSForever',
  },

  /* ──────────────── CINEMATIC TEMPLE JOURNEY ──────────────── */
  cinematicJourney: {
    framesBase: '/frames',
    manifestUrl: '/frames/manifest.json',
    skylineUrl: '/frames/hero-skyline.json',
    poster: '/frames/poster.jpg',
    templeName: 'Rameswaram · Ramanathaswamy Temple',
    fps: 24,
    totalFrames: 1210,
    duration: 50.416667,
    chapters: [
      {
        id: 'beginning',
        number: '01',
        name: 'The beginning',
        startTime: 0,
        eyebrow: 'With full hearts & our families’ blessings',
        titleBride: 'Shreya',
        titleGroom: 'Prakhar',
        tagline: 'A love to come home to.\nA beginning to share with you.',
        dateDisplay: '4 FEBRUARY 2027',
        locationDisplay: 'Bareilly',
      },
      {
        id: 'countdown',
        number: '02',
        name: 'Countdown',
        startTime: 7,
        eyebrow: '4 February 2027 · 9:00 PM · Bareilly',
        title: 'Until We Say',
        subtitle: 'I Do.',
        copyNote:
          'With grateful hearts and our elders’ blessings, we count the moments towards forever.',
      },
      {
        id: 'light',
        number: '03',
        name: 'The light',
        startTime: 15.5,
        eyebrow: 'Shreya & Prakhar',
        title: 'A Few Moments',
        subtitle: 'Before Forever',
      },
      {
        id: 'gathering',
        number: '04',
        name: 'The gathering',
        startTime: 26.5,
        eyebrow: 'The sacred celebration',
        title: 'A celebration',
        subtitle: 'to come home to.',
        ctaText: 'The celebrations ↗',
      },
      {
        id: 'horizon',
        number: '05',
        name: 'Venue details',
        startTime: 37,
        eyebrow: 'Where our celebration awaits',
        title: 'Where We Gather',
        subtitle: 'in Bareilly.',
        copyNote:
          'Join us on 4 February 2027 at 9:00 PM as both families welcome you in Bareilly.',
        mapLinkText: 'Explore Destination ↗',
      },
      {
        id: 'promise',
        number: '06',
        name: 'The promise',
        startTime: 44,
        eyebrow: 'With Our Families’ Blessings',
        title: 'Our forever.',
        subtitle: 'Your presence.',
        detailsLinkText: 'View Wedding Details & Timings ↓',
      },
    ],
  },

  /* ──────────────── MEDIA ──────────────── */
  media: {
    musicFile: null,
    youtubeTrack: {
      videoId: 'eqqn1bPPp1M',
      title: 'Bol Na Halke Halke (Flute Version)',
      url: 'https://www.youtube.com/watch?v=eqqn1bPPp1M',
    },
  },

  /* ──────────────── DESIGN TOKENS ──────────────── */
  design: {
    colors: {
      primary: '#211f1a',
      secondary: '#f4f0e8',
      accent: '#d0b07a',
      accentLight: '#e1c394',
      text: '#211f1a',
      textLight: '#b8b2a5',
      white: '#f4f0e8',
      dark: '#14110e',
      overlay: 'rgba(23, 20, 14, 0.8)',
      line: '#d4cdc0',
    },
    fonts: {
      heading: "'Cormorant Garamond', Georgia, serif",
      body: "'DM Sans', Arial, sans-serif",
      script: "'Great Vibes', cursive",
    },
    borderRadius: '2px',
  },
};

export default weddingConfig;
