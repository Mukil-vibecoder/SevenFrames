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
    editorialNote: 'Every world starts long before rules or engines arrive.',
    codeWord: 'UNBOUND SPARK',
    accentColor: '#D5FF3F',
  },
  {
    number: '02',
    title: 'CONCEPT',
    tagline: 'Turning thoughts into playable visions.',
    editorialNote: 'Raw atmosphere distilled into a single tactile loop.',
    codeWord: 'PURE TENSION',
    accentColor: '#444BFF',
  },
  {
    number: '03',
    title: 'DESIGN',
    tagline: 'Giving every world its identity.',
    editorialNote: 'Silhouette, light, and angle speaking in two seconds flat.',
    codeWord: 'SHARP SILHOUETTE',
    accentColor: '#F1F0E9',
  },
  {
    number: '04',
    title: 'ENGINEERING',
    tagline: 'Building what once existed only in imagination.',
    editorialNote: 'Responsive physics and custom shaders carrying the weight.',
    codeWord: 'LIVE SYSTEMS',
    accentColor: '#D5FF3F',
  },
  {
    number: '05',
    title: 'EXPERIMENTATION',
    tagline: 'Breaking patterns. Discovering possibilities.',
    editorialNote: 'We bend our own rules until something electric sticks.',
    codeWord: 'ODD BY DESIGN',
    accentColor: '#444BFF',
  },
  {
    number: '06',
    title: 'PLAY',
    tagline: 'The moment everything comes alive.',
    editorialNote: 'The exact instant hesitation turns into instinct.',
    codeWord: 'KINETIC PULSE',
    accentColor: '#D5FF3F',
  },
  {
    number: '07',
    title: 'EXPERIENCE',
    tagline: 'What remains after the game ends.',
    editorialNote: 'An echo that lingers long after the tab closes.',
    codeWord: 'LASTING ECHO',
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
      'An ordinary classroom. An extraordinary battlefield. Classic desk duels reimagined in 3D.',
    imageSrc: '/src/assets/images/pen_fight_showcase_1797424367565.jpg',
    imageAlt: '3D classroom desk arena with pens in high-tension combat',
    externalUrl: 'https://play-penfight.vercel.app/',
    actionLabel: 'ENTER THE GAME',
    wordplay: 'ORDINARY DESK. EXTRAORDINARY DUEL.',
  },
  {
    id: 'the-next-frame',
    number: '002',
    title: 'THE NEXT FRAME',
    category: 'UPCOMING PRODUCTION',
    status: 'IN DEVELOPMENT',
    description:
      "Some worlds wait in shadow before they reveal themselves.",
    imageSrc: '/src/assets/images/next_frame_installation_1797424927573.jpg',
    imageAlt: 'Monolithic dark frame illuminated by a vertical cobalt light slit',
    actionLabel: 'PROBE SIGNAL',
    revealMessage: "Every story has its moment. This one's still being written.",
    wordplay: 'STILL LOADING REALITY.',
  },
  {
    id: 'beyond-the-frame',
    number: '003',
    title: 'BEYOND THE FRAME',
    category: 'EXPERIMENTAL CONCEPT',
    status: 'IN CONCEPT',
    description:
      'An idea in motion. Form taking shape before its rules exist.',
    imageSrc: '/src/assets/images/beyond_frame_sculpture_1797424929222.jpg',
    imageAlt: 'Suspended refractive glass slabs with lime and cobalt edge dispersion',
    actionLabel: 'INSPECT CONCEPT',
    revealMessage: 'Not every idea is ready to be played. Some are still becoming.',
    wordplay: 'SHAPE BEFORE FORM.',
  },
];
