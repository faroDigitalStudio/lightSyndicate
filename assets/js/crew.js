// One roster for the directory, individual pages, homepage and requests.
// Events are crew inquiries. Set sendLight to false on a profile to opt out of personal video requests.
window.lightSyndicate = {
  // The first form receives bookings and general inquiries. Video requests have their own form.
  formspark: 'https://submit-form.com/lWAB18A2F',
  sendLightFormspark: 'https://submit-form.com/V66jX2ARN',
  ga4: '', // Set the G- measurement ID on launch.
  sendLight: true,

  // Above this daily attendance, ask for a footprint before showing a headcount.
  // The time per one-on-one show includes changeovers and breaks.
  planning: { askAbove: 10000, minutesPerShow: 10 },

  // Divide attendance across simultaneous areas to choose a team for each.
  // Each mixed entry lists seated artists, minimum roamers, maximum roamers.
  crews: [
    { upTo: 100,      roaming: [1,1], lounge: [1,1], mixed: [1,1,1] },
    { upTo: 500,      roaming: [1,2], lounge: [1,2], mixed: [1,1,2] },
    { upTo: 2000,     roaming: [2,3], lounge: [2,2], mixed: [1,2,3] },
    { upTo: Infinity, roaming: [3,4], lounge: [2,3], mixed: [2,2,4] }
  ],

  // Choose up to three. The full vocabulary is available in the directory.
  styles: {
    movement: ['Smooth', 'Sharp', 'Geometric', 'Intricate'],
    energy: ['Mellow', 'Hypnotic', 'Playful', 'Intense'],
    musicality: ['Rhythmic', 'Melodic', 'Percussive', 'Freeform']
  },
  artists: [
    { id: '314', name: '3.14' },
    { id: 'alifaith', name: 'forestflowfairy', aliases: ['Alifaith'] },
    { id: 'artemis', name: 'Artemis' },
    { id: 'bambii', name: 'bambii' }, // Check stylized spelling.
    { id: 'cristina-mz', name: 'Cristina Mz' },
    { id: 'dannythibs', name: 'dannythibs' },
    { id: 'dis-mike', name: 'Outlaw' },
    { id: 'double-jinx', name: 'Double.Jinx' },
    { id: 'flowwithkatie', name: 'FlowWithKatie' },
    { id: 'gabbazabba', name: 'gabbazabba' },
    { id: 'isthatneutron', name: 'isthatneutron' },
    { id: 'jacejukes', name: 'JaceJukes' },
    { id: 'jaydagremlin', name: 'JayDaGremlin' },
    { id: 'karleyfaith444', name: 'karleyfaith444' },
    { id: 'majinbuugeng', name: 'MajinBuuGeng' },
    { id: 'og-wiggles', name: 'O.G. Wiggles' },
    { id: 'orbithunter', name: 'OrbitHunter' },
    { id: 'skatterdoe', name: 'skatterdoe' },
    { id: 'sleightwave', name: 'Sleightwave', style: 'Gloving',
      traits: ['Smooth', 'Hypnotic', 'Rhythmic'],
      // Numbered MP4s in assets/videos/artists/sleightwave/ follow the title order.
      // The first three shows have Instagram backups. The fourth is local only.
      localShows: 4,
      titles: ['Lost Signal', 'What Does It Mean To You', 'Gooey', 'Silent Flirt'],
      reels: [
        { code: 'Ddo1Xt-RIji' },
        { code: 'DdZGt6JxJ8G' },
        { code: 'DdVTdPtxWy7' }
      ],
      photo: 'assets/img/artists/pfp.jpg',
      photoFallbacks: ['assets/img/artists/sleightwave.jpg', 'assets/img/artists/sleightwave.webp'],
      alt: 'Sleightwave tracing a pattern with amber lights on his fingertips.',
      handle: '@sleightwave',
      links: { Instagram: 'https://www.instagram.com/sleightwave/' },
      clips: [
        'https://www.tiktok.com/@sleightwave/video/7688780988695989518',
        'https://www.tiktok.com/@sleightwave/video/7661530542634044702',
        'https://www.tiktok.com/@sleightwave/video/7686513708092099854'
      ]
    },
    { id: 'sorry', name: 'sorry' },
    { id: 'space-man', name: 'Space Man' },
    { id: 'temporal', name: 'TemporalAlche…' }, // Full name cut off in Discord.
    { id: 'tetwrists', name: 'TetWrists' },
    { id: 'thatdumpyfrog', name: 'ThatDumpyFrog' },
    { id: 'whimsy-willie', name: 'whimsy willie' }
  ]
};
