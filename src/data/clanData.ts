export interface TeamMember {
  id: string;
  name: string;
  callsign: string;
  role: string;
  division: string;
  bio: string;
  image: string;
  whatsapp?: string;
}

export interface GroupAdmin {
  id: string;
  name: string;
  role: string;
  whatsapp: string;
}

export interface ClanProject {
  id: string;
  name: string;
  category: string;
  owner: string;
  description: string;
  logo: string;
  link: string;
}

export interface SiteContent {
  leaders: TeamMember[];
  groupAdmins: GroupAdmin[];
  projects: ClanProject[];
}

export interface CorePillar {
  index: string;
  title: string;
  description: string;
}

export interface SocialChannel {
  id: string;
  name: string;
  handle: string;
  href: string;
  description: string;
}

export const HERO_IMAGE = '/src/assets/images/hero_arena_bg_1798622017845.jpg';
export const ABOUT_BANNER_IMAGE = '/src/assets/images/about_squad_banner_1798622018605.jpg';

export const WHATSAPP_CONTACT_URL =
  'https://wa.me/94770000000?text=Hello%20DEMON%20CLAN%20TITANS%2C%20I%20would%20like%20to%20connect%20with%20the%20team.';

export function buildWhatsAppHref(number: string, message?: string): string {
  const digits = (number || '').replace(/\D/g, '');
  if (!digits) return '';
  const query = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${digits}${query}`;
}

export function isSafeHttpUrl(url: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const ROLE_OPTIONS = [
  'Assault',
  'Sniper',
  'Support',
  'Strategist',
  'Scout',
  'Flex',
] as const;

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'leader-1',
    name: 'Kaelen Veyra',
    callsign: 'DCT·APEX',
    role: 'Founder & Clan Commander',
    division: 'Executive Leadership',
    bio: 'Directs roster strategy, tournament entry calendars, and long-term clan partnerships across regional brackets.',
    // Paste Catbox URL here (e.g. https://files.catbox.moe/xxxxxx.jpg) or update via Admin Portal
    image: '/src/assets/images/admin_commander_1798622020435.jpg',
    whatsapp: '+94 77 000 0001',
  },
  {
    id: 'leader-2',
    name: 'Soren Malick',
    callsign: 'DCT·VECTOR',
    role: 'Head Strategist & IGL',
    division: 'Tactical Coaching',
    bio: 'Leads map review sessions, scrimmage debriefs, and structured callout protocols for active competitive squads.',
    // Paste Catbox URL here (e.g. https://files.catbox.moe/xxxxxx.jpg) or update via Admin Portal
    image: '/src/assets/images/admin_strategist_1798622018149.jpg',
    whatsapp: '+94 77 000 0002',
  },
  {
    id: 'leader-3',
    name: 'Mina Takahashi',
    callsign: 'DCT·CIPHER',
    role: 'Operations Admin',
    division: 'Match Scheduling',
    bio: 'Coordinates bracket logistics, player verification checks, and communication channels for every official event.',
    image: '/src/assets/images/admin_operations_1798622020877.jpg',
    whatsapp: '+94 77 000 0003',
  },
  {
    id: 'leader-4',
    name: 'Devon Hart',
    callsign: 'DCT·PULSE',
    role: 'Recruitment Manager',
    division: 'Talent Scouting',
    bio: 'Evaluates new applicant registrations, conducts trial matches, and guides incoming recruits through squad onboarding.',
    image: '/src/assets/images/admin_recruiter_1798622020162.jpg',
    whatsapp: '+94 77 000 0004',
  },
];

// Default 12 Group Admins (edit real names & WhatsApp numbers via Admin Portal or here)
export const DEFAULT_GROUP_ADMINS: GroupAdmin[] = Array.from({ length: 12 }, (_, idx) => {
  const num = String(idx + 1).padStart(2, '0');
  return {
    id: `admin-${num}`,
    name: `Group Admin ${num}`,
    role:
      idx === 0
        ? 'Main Group Owner'
        : idx === 1
          ? 'Co-Owner'
          : idx < 6
            ? 'Squad Admin'
            : 'Community Moderator',
    whatsapp: `+94 77 000 ${String(1001 + idx).padStart(4, '0')}`,
  };
});

// Default 12 Team Projects (paste Catbox logo URLs & project links via Admin Portal or here)
export const DEFAULT_PROJECTS: ClanProject[] = [
  {
    id: 'project-01',
    name: 'DCT Arena Hub',
    category: 'Web Platform',
    owner: 'Group Admin 01',
    description: 'Official DEMON CLAN TITANS initiative #01 — update logo URL (Catbox supported) and live project link from the Admin Portal.',
    logo: '',
    link: 'https://github.com',
  },
  {
    id: 'project-02',
    name: 'Titan Scrim Manager',
    category: 'Esports Tool',
    owner: 'Group Admin 02',
    description: 'Official DEMON CLAN TITANS initiative #02 — update logo URL (Catbox supported) and live project link from the Admin Portal.',
    logo: '',
    link: 'https://github.com',
  },
  {
    id: 'project-03',
    name: 'Clan Bracket Tracker',
    category: 'Tournament',
    owner: 'Group Admin 03',
    description: 'Official DEMON CLAN TITANS initiative #03 — update logo URL (Catbox supported) and live project link from the Admin Portal.',
    logo: '',
    link: 'https://github.com',
  },
  {
    id: 'project-04',
    name: 'Squad Roster Sync',
    category: 'Community',
    owner: 'Group Admin 04',
    description: 'Official DEMON CLAN TITANS initiative #04 — update logo URL (Catbox supported) and live project link from the Admin Portal.',
    logo: '',
    link: 'https://github.com',
  },
  {
    id: 'project-05',
    name: 'Match Replay Vault',
    category: 'Media Hub',
    owner: 'Group Admin 05',
    description: 'Official DEMON CLAN TITANS initiative #05 — update logo URL (Catbox supported) and live project link from the Admin Portal.',
    logo: '',
    link: 'https://github.com',
  },
  {
    id: 'project-06',
    name: 'Titans Storefront',
    category: 'Commerce',
    owner: 'Group Admin 06',
    description: 'Official DEMON CLAN TITANS initiative #06 — update logo URL (Catbox supported) and live project link from the Admin Portal.',
    logo: '',
    link: 'https://github.com',
  },
  {
    id: 'project-07',
    name: 'Tournament Alert Bot',
    category: 'Automation',
    owner: 'Group Admin 07',
    description: 'Official DEMON CLAN TITANS initiative #07 — update logo URL (Catbox supported) and live project link from the Admin Portal.',
    logo: '',
    link: 'https://github.com',
  },
  {
    id: 'project-08',
    name: 'Player Stats Board',
    category: 'Analytics',
    owner: 'Group Admin 08',
    description: 'Official DEMON CLAN TITANS initiative #08 — update logo URL (Catbox supported) and live project link from the Admin Portal.',
    logo: '',
    link: 'https://github.com',
  },
  {
    id: 'project-09',
    name: 'Voice Relay System',
    category: 'Comms',
    owner: 'Group Admin 09',
    description: 'Official DEMON CLAN TITANS initiative #09 — update logo URL (Catbox supported) and live project link from the Admin Portal.',
    logo: '',
    link: 'https://github.com',
  },
  {
    id: 'project-10',
    name: 'Highlight Clip Studio',
    category: 'Video',
    owner: 'Group Admin 10',
    description: 'Official DEMON CLAN TITANS initiative #10 — update logo URL (Catbox supported) and live project link from the Admin Portal.',
    logo: '',
    link: 'https://github.com',
  },
  {
    id: 'project-11',
    name: 'Clan Merch Catalog',
    category: 'Brand',
    owner: 'Group Admin 11',
    description: 'Official DEMON CLAN TITANS initiative #11 — update logo URL (Catbox supported) and live project link from the Admin Portal.',
    logo: '',
    link: 'https://github.com',
  },
  {
    id: 'project-12',
    name: 'Recruitment Gateway',
    category: 'Onboarding',
    owner: 'Group Admin 12',
    description: 'Official DEMON CLAN TITANS initiative #12 — update logo URL (Catbox supported) and live project link from the Admin Portal.',
    logo: '',
    link: 'https://github.com',
  },
];

export const DEFAULT_SITE_CONTENT: SiteContent = {
  leaders: TEAM_MEMBERS,
  groupAdmins: DEFAULT_GROUP_ADMINS,
  projects: DEFAULT_PROJECTS,
};

export const CORE_PILLARS: CorePillar[] = [
  {
    index: '01.',
    title: 'Unified Execution',
    description:
      'Every scrimmage and tournament match is played with shared timing, crisp comms, and zero solo-play ego.',
  },
  {
    index: '02.',
    title: 'Disciplined Growth',
    description:
      'Weekly review blocks turn raw mechanical skill into consistent, repeatable performance under pressure.',
  },
  {
    index: '03.',
    title: 'Fair Competition',
    description:
      'Verified player rosters and respectful conduct keep our community strong on every lobby and ladder.',
  },
  {
    index: '04.',
    title: 'Active Leadership',
    description:
      'Dedicated admins manage schedules, trials, and member support so players stay focused on winning.',
  },
];

export const ONBOARDING_STEPS: CorePillar[] = [
  {
    index: '01.',
    title: 'Submit Your Profile',
    description:
      'Complete the secure registration form with your username, full name, email, and active WhatsApp number.',
  },
  {
    index: '02.',
    title: 'Leadership Review',
    description:
      'Our recruitment team reviews your application details and confirms your preferred squad role.',
  },
  {
    index: '03.',
    title: 'WhatsApp Briefing',
    description:
      'Approved recruits receive direct trial scheduling and private team channel access via WhatsApp.',
  },
];

export const SOCIAL_CHANNELS: SocialChannel[] = [
  {
    id: 'discord',
    name: 'Discord Server',
    handle: 'discord.gg/demonclantitans',
    href: 'https://discord.com',
    description: 'Voice lobbies, scrimmage alerts, and squad discussions.',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    handle: '@DemonClanTitans',
    href: 'https://youtube.com',
    description: 'Match highlights, tournament replays, and tactical breakdowns.',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    handle: '@demonclantitans',
    href: 'https://instagram.com',
    description: 'Roster announcements, event posters, and matchday updates.',
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    handle: '@demonclantitans',
    href: 'https://tiktok.com',
    description: 'Short-form clutch clips and behind-the-scenes squad moments.',
  },
];
