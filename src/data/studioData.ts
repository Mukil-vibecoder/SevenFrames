export interface PhilosophyFrame {
  number: string;
  title: string;
  tagline: string;
  editorialNote: string;
  codeWord: string;
  accentColor: '#D5FF3F' | '#444BFF' | '#F1F0E9';
}

export interface ProductionItem {
  id: string;
  number: string;
  title: string;
  category: string;
  status: 'PLAYABLE' | 'IN DEVELOPMENT' | 'IN CONCEPT';
  description: string;
  imageSrc: string;
  imageAlt: string;
  externalUrl?: string;
  actionLabel: string;
  revealMessage?: string;
  wordplay: string;
}

export const STUDIO_COPY = {
  brand: 'SEVENFRAMES',
  brandFull: 'SEVENFRAMES STUDIOS',
  tagline: 'OUT OF FRAME. INTO PLAY.',
  signature: 'CRAFTED BY MUKIL.',
  penFightUrl: 'https://play-penfight.vercel.app/',
  contactEmail: 'sevenframes01@gmail.com',
};

export const PHILOSOPHY_FRAMES: PhilosophyFrame[] = [
  {
    number: '01',
    title: 'IMAGINATION',
    tagline: 'Where impossible ideas begin.',
    editorialNote:
      'Before engines or rules exist, there is an unguarded spark: turning an ordinary classroom desk into a stadium of kinetic tension.',
    codeWord: 'FRAME THE UNEXPECTED.',
    accentColor: '#D5FF3F',
  },
  {
    number: '02',
    title: 'CONCEPT',
    tagline: 'Turning thoughts into playable visions.',
    editorialNote:
      'We strip away noise until only the purest tactile loop remains. Ideas are tested for surprise long before production assets lock.',
    codeWord: "IDEAS DON'T SIT STILL.",
    accentColor: '#444BFF',
  },
  {
    number: '03',
    title: 'DESIGN',
    tagline: 'Giving every world its identity.',
    editorialNote:
      'Silhouette, perspective, sound, and camera angle build emotion in the first two seconds. Every pixel earns its place in the frame.',
    codeWord: 'PIXELS WITH A PURPOSE.',
    accentColor: '#F1F0E9',
  },
  {
    number: '04',
    title: 'ENGINEERING',
    tagline: 'Building what once existed only in imagination.',
    editorialNote:
      'Deterministic physics, responsive WebGL shaders, and low-latency multiplayer architecture make wild ideas feel razor-sharp.',
    codeWord: 'NOT ANOTHER FRAMEWORK.',
    accentColor: '#D5FF3F',
  },
  {
    number: '05',
    title: 'EXPERIMENTATION',
    tagline: 'Breaking patterns. Discovering possibilities.',
    editorialNote:
      'We prototype ruthlessly, bend rules, and break our own templates until something genuinely electric emerges.',
    codeWord: 'LESS ORDINARY. MORE EXTRAORDINARY.',
    accentColor: '#444BFF',
  },
  {
    number: '06',
    title: 'PLAY',
    tagline: 'The moment everything comes alive.',
    editorialNote:
      'When human instinct collides with kinetic craft, hesitation vanishes. Pure focus, laughter, and rivalry take over.',
    codeWord: 'PRESS PLAY ON THE IMPOSSIBLE.',
    accentColor: '#D5FF3F',
  },
  {
    number: '07',
    title: 'EXPERIENCE',
    tagline: 'What remains after the game ends.',
    editorialNote:
      'We build worlds that echo long after the browser closes—an atmosphere, a moment, a memory built inside your imagination.',
    codeWord: 'BUILT IN OUR IMAGINATION. RELEASED INTO YOURS.',
    accentColor: '#F1F0E9',
  },
];

/**
 * Productions catalog.
 * Production 002 and 003 keep clean placeholder identities for easy future replacement.
 */
export const PRODUCTIONS: ProductionItem[] = [
  {
    id: 'pen-fight',
    number: '001',
    title: 'PEN FIGHT',
    category: '3D MULTIPLAYER GAME',
    status: 'PLAYABLE',
    description:
      'An ordinary classroom. An extraordinary battlefield. Pen Fight transforms the familiar chaos of classroom pen battles into a competitive 3D gaming experience.',
    imageSrc: '/src/assets/images/pen_fight_showcase_1797424367565.jpg',
    imageAlt: '3D classroom desk arena with pens in high-tension combat',
    externalUrl: 'https://play-penfight.vercel.app/',
    actionLabel: 'ENTER THE GAME',
    wordplay: 'WE MAKE THE UNIMAGINED, PLAYABLE.',
  },
  {
    id: 'the-next-frame',
    number: '002',
    title: 'THE NEXT FRAME',
    category: 'UPCOMING PRODUCTION',
    status: 'IN DEVELOPMENT',
    description:
      "Some worlds are waiting to be discovered. This one hasn't revealed itself yet.",
    imageSrc: '/src/assets/images/next_frame_installation_1797424927573.jpg',
    imageAlt: 'Monolithic dark frame illuminated by a vertical cobalt light slit',
    actionLabel: 'PROBE SIGNAL',
    revealMessage: "Every story has its moment. This one's still being written.",
    wordplay: 'THE ONLY LIMIT IS THE FRAME.',
  },
  {
    id: 'beyond-the-frame',
    number: '003',
    title: 'BEYOND THE FRAME',
    category: 'EXPERIMENTAL CONCEPT',
    status: 'IN CONCEPT',
    description:
      'An idea in motion. A world taking shape. Something different is being created.',
    imageSrc: '/src/assets/images/beyond_frame_sculpture_1797424929222.jpg',
    imageAlt: 'Suspended refractive glass slabs with lime and cobalt edge dispersion',
    actionLabel: 'INSPECT CONCEPT',
    revealMessage: 'Not every idea is ready to be played. Some are still becoming.',
    wordplay: 'WE THINK OUTSIDE THE BOX. THEN BUILD THE BOX.',
  },
];

export const WORDPLAY_BANK = [
  'FRAME THE UNEXPECTED.',
  'OUT OF FRAME. INTO PLAY.',
  'PIXELS WITH A PURPOSE.',
  'WE MAKE THE UNIMAGINED, PLAYABLE.',
  'LESS ORDINARY. MORE EXTRAORDINARY.',
  'NOT ANOTHER FRAMEWORK.',
  "IDEAS DON'T SIT STILL.",
  'BUILT IN OUR IMAGINATION. RELEASED INTO YOURS.',
  'THE ONLY LIMIT IS THE FRAME.',
  'PRESS PLAY ON THE IMPOSSIBLE.',
  'WE THINK OUTSIDE THE BOX. THEN BUILD THE BOX.',
];
