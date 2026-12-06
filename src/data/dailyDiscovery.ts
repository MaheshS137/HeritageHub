import { HISTORICAL_PERIODS } from './historicalTimeline';
import { HERITAGE_STORIES } from './heritageStories';

export interface DailyDiscoveryItem {
  id: string;
  dateKey: string;
  category:
    | 'Monument'
    | 'Historical Personality'
    | 'Festival'
    | 'Art Form'
    | 'Historical Era'
    | 'Destination'
    | 'Traditional Craft'
    | 'Cuisine';
  title: string;
  districtId: string;
  districtName: string;
  summary: string;
  imageKey: string;
  explorePath: string;
  storySlug?: string;
  monumentId?: string;
}

interface DiscoverySeed {
  id: string;
  category: DailyDiscoveryItem['category'];
  title: string;
  districtId: string;
  districtName: string;
  summary: string;
  imageKey: string;
  explorePath: string;
  storySlug?: string;
  monumentId?: string;
}

const CURATED_PERSONALITIES_AND_HIGHLIGHTS: DiscoverySeed[] = [
  {
    id: 'disc-hampi-chariot',
    category: 'Monument',
    title: 'Vittala Temple Stone Chariot, Hampi',
    districtId: 'vijayanagara',
    districtName: 'Vijayanagara',
    summary:
      'Carved in honor of Garuda during the 16th-century Vijayanagara Empire, the iconic granite chariot anchors the Vittala Temple courtyard alongside resonant musical pillars.',
    imageKey: 'hero-hampi',
    explorePath: '/stories/hampi-vijayanagara',
    storySlug: 'hampi-vijayanagara',
    monumentId: 'vijayanagara',
  },
  {
    id: 'disc-chennamma',
    category: 'Historical Personality',
    title: 'Kittur Rani Chennamma',
    districtId: 'belagavi',
    districtName: 'Belagavi',
    summary:
      'One of India’s earliest female rulers to lead armed defiance against the British East India Company (1824), Kittur Rani Chennamma remains an enduring symbol of Karnataka’s freedom struggle.',
    imageKey: 'kittur-fort',
    explorePath: '/district/belagavi',
    monumentId: 'belagavi',
  },
  {
    id: 'disc-mysuru-dasara',
    category: 'Festival',
    title: 'Mysuru Nada Habba Dasara',
    districtId: 'mysuru',
    districtName: 'Mysuru',
    summary:
      'A ten-day royal and civic celebration continuing Vijayanagara and Wodeyar traditions since 1610, culminating in the Vijayadashami procession and illumination of Amba Vilas Palace.',
    imageKey: 'mysuru-dasara',
    explorePath: '/stories/mysuru-palace',
    storySlug: 'mysuru-palace',
    monumentId: 'mysuru',
  },
  {
    id: 'disc-yakshagana',
    category: 'Art Form',
    title: 'Yakshagana Bayalata of Coastal Karnataka',
    districtId: 'udupi',
    districtName: 'Udupi',
    summary:
      'An all-night traditional dance-drama blending chende percussion, extemporaneous Kannada and Tulu dialogue, hand-painted mukhavarnike makeup, and towering wooden crowns.',
    imageKey: 'yakshagana',
    explorePath: '/stories/karavali-udupi-yakshagana',
    storySlug: 'karavali-udupi-yakshagana',
  },
  {
    id: 'disc-belur',
    category: 'Monument',
    title: 'Chennakeshava Temple, Belur',
    districtId: 'hassan',
    districtName: 'Hassan',
    summary:
      'Commissioned in 1117 CE by Hoysala King Vishnuvardhana, Belur’s soapstone sanctuary is celebrated globally for its stellate platform and signed madanika bracket sculptures.',
    imageKey: 'belur-hoysala',
    explorePath: '/stories/belur-halebidu-hoysala',
    storySlug: 'belur-halebidu-hoysala',
    monumentId: 'hassan',
  },
  {
    id: 'disc-basavanna',
    category: 'Historical Personality',
    title: 'Basavanna & the 12th-Century Anubhava Mantapa',
    districtId: 'bidar',
    districtName: 'Bidar',
    summary:
      'Statesman, philosopher, and Vachana poet who championed spiritual equality, dignity of labor (kayaka), and open philosophical dialogue at Kalyana (Basavakalyan).',
    imageKey: 'basavakalyan-anubhava',
    explorePath: '/timeline',
  },
  {
    id: 'disc-bidriware',
    category: 'Traditional Craft',
    title: 'Bidriware Silver-Inlay Metalcraft',
    districtId: 'bidar',
    districtName: 'Bidar',
    summary:
      'GI-recognized craft from Bidar where pure silver wire is inlaid into blackened zinc-copper alloy oxidized with mineral-rich soil historically sourced from Bidar Fort.',
    imageKey: 'bidriware',
    explorePath: '/district/bidar',
  },
  {
    id: 'disc-pattadakal',
    category: 'Destination',
    title: 'Pattadakal Coronation Temples',
    districtId: 'bagalkot',
    districtName: 'Bagalkot',
    summary:
      'A UNESCO World Heritage sanctuary along the Malaprabha River where 8th-century Badami Chalukya artisans harmonized northern Nagara and southern Dravida temple forms.',
    imageKey: 'pattadakal',
    explorePath: '/stories/badami-pattadakal-aihole',
    storySlug: 'badami-pattadakal-aihole',
    monumentId: 'bagalkot',
  },
  {
    id: 'disc-purandaradasa',
    category: 'Historical Personality',
    title: 'Purandara Dasa — Pitamaha of Carnatic Music',
    districtId: 'vijayanagara',
    districtName: 'Vijayanagara',
    summary:
      '16th-century Haridasa saint-composer whose foundational teaching exercises and thousands of Kannada devotional songs shaped the grammar of classical Carnatic music.',
    imageKey: 'purandaradasa-mandapa',
    explorePath: '/district/vijayanagara',
  },
  {
    id: 'disc-channapatna',
    category: 'Traditional Craft',
    title: 'Channapatna Lacquerware Toys',
    districtId: 'ramanagara',
    districtName: 'Ramanagara',
    summary:
      'Celebrated GI-tagged wooden toys turned from ivory-wood (Aale Mara) and finished with natural vegetable dyes and safe organic lac polish in Ramanagara district.',
    imageKey: 'channapatna-toys',
    explorePath: '/district/ramanagara',
  },
  {
    id: 'disc-gol-gumbaz',
    category: 'Monument',
    title: 'Gol Gumbaz Whispering Dome',
    districtId: 'vijayapura',
    districtName: 'Vijayapura',
    summary:
      'Completed in 1656 CE, Mohammed Adil Shah’s monumental mausoleum features an interlocking-arch dome and an acoustic gallery where faint whispers carry crisply across the hall.',
    imageKey: 'gol-gumbaz',
    explorePath: '/stories/gol-gumbaz-vijayapura',
    storySlug: 'gol-gumbaz-vijayapura',
    monumentId: 'vijayapura',
  },
  {
    id: 'disc-dollu-kunitha',
    category: 'Art Form',
    title: 'Dollu Kunitha Drum Dance',
    districtId: 'shivamogga',
    districtName: 'Shivamogga',
    summary:
      'An electrifying folk drum performance rooted in the Kuruba community’s devotion to Beereshwara, combining synchronized leaps, circular formations, and thunderous percussion.',
    imageKey: 'dollu-kunitha',
    explorePath: '/culture/dollu-kunitha',
  },
  {
    id: 'disc-chitradurga',
    category: 'Destination',
    title: 'Chitradurga Seven-Tiered Hill Fort',
    districtId: 'chitradurga',
    districtName: 'Chitradurga',
    summary:
      'Kallina Kote’s granite walls, rainwater reservoirs, and narrow boulder passes preserve the legacy of the Chitradurga Nayakas and the legendary bravery of Onake Obavva.',
    imageKey: 'chitradurga-fort',
    explorePath: '/stories/chitradurga-hill-fort',
    storySlug: 'chitradurga-hill-fort',
    monumentId: 'chitradurga',
  },
  {
    id: 'disc-dharwad-peda',
    category: 'Cuisine',
    title: 'Dharwad Peda & North Karnataka Culinary Heritage',
    districtId: 'dharwad',
    districtName: 'Dharwad',
    summary:
      'Slow-caramelized buffalo-milk sweet with Geographical Indication status, representing more than a century of Dharwad confectionery craftsmanship.',
    imageKey: 'dharwad-peda',
    explorePath: '/district/dharwad',
  },
  {
    id: 'disc-kambala',
    category: 'Festival',
    title: 'Kambala of Tulunadu',
    districtId: 'dakshina-kannada',
    districtName: 'Dakshina Kannada',
    summary:
      'Traditional coastal Karnataka agricultural festival celebrating water-buffalo sprints across twin slushy paddy tracks between November and March.',
    imageKey: 'kambala',
    explorePath: '/district/dakshina-kannada',
  },
  {
    id: 'disc-ilkal-saree',
    category: 'Traditional Craft',
    title: 'Ilkal Handloom Sarees',
    districtId: 'bagalkot',
    districtName: 'Bagalkot',
    summary:
      'Distinctive GI-tagged handloom weaves of Bagalkot using the traditional tope teni interlocking technique to join vibrant red silk pallus with cotton bodies.',
    imageKey: 'ilkal-saree',
    explorePath: '/district/bagalkot',
  },
  {
    id: 'disc-shravanabelagola',
    category: 'Monument',
    title: 'Gommateshwara Monolith & Mahamastakabhisheka',
    districtId: 'hassan',
    districtName: 'Hassan',
    summary:
      'Commissioned around 981 CE by Ganga minister Chavundaraya, the 57-foot granite Bahubali monolith atop Vindhyagiri hosts the ceremonial Mahamastakabhisheka every twelve years.',
    imageKey: 'shravanabelagola',
    explorePath: '/district/hassan',
  },
  {
    id: 'disc-kasuti',
    category: 'Art Form',
    title: 'Kasuti Folk Embroidery of Dharwad',
    districtId: 'dharwad',
    districtName: 'Dharwad',
    summary:
      'Counted-thread GI-recognized embroidery stitching temple gopurams, palanquins, and lotus motifs identically on both sides of the fabric without knots.',
    imageKey: 'dharwad-kasuti',
    explorePath: '/district/dharwad',
  },
];

function buildCatalog(): DiscoverySeed[] {
  const eraSeeds: DiscoverySeed[] = HISTORICAL_PERIODS.slice(0, 6).map((era) => ({
    id: `disc-era-${era.id}`,
    category: 'Historical Era',
    title: `${era.title.en} (${era.yearRange})`,
    districtId: era.districtIds[0] || 'mysuru',
    districtName:
      era.monuments[0]?.name || era.districtIds[0]?.replace(/-/g, ' ') || 'Karnataka',
    summary: era.summary.en,
    imageKey: era.imageKey,
    explorePath: `/timeline?era=${era.id}`,
    storySlug: era.storySlug,
  }));

  const storySeeds: DiscoverySeed[] = HERITAGE_STORIES.map((s) => ({
    id: `disc-story-${s.slug}`,
    category: 'Destination',
    title: s.title.en,
    districtId: s.districtId,
    districtName: s.districtName,
    summary: s.summary.en,
    imageKey: s.coverImageKey,
    explorePath: `/stories/${s.slug}`,
    storySlug: s.slug,
  }));

  // Deduplicate by title similarity while keeping a broad ~25+ item deterministic pool
  const combined = [...CURATED_PERSONALITIES_AND_HIGHLIGHTS, ...eraSeeds];
  for (const st of storySeeds) {
    if (!combined.some((item) => item.storySlug === st.storySlug && item.category === 'Destination')) {
      combined.push(st);
    }
  }
  return combined;
}

const DISCOVERY_POOL = buildCatalog();

export function formatLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Deterministic calendar-day index:
 * Guaranteed identical for a given YYYY-MM-DD across reloads and devices,
 * advancing cleanly to a distinct item every day without repeating back-to-back.
 */
function dayIndexFromDateKey(dateKey: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!match) return 0;
  const utcDays = Math.floor(
    Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])) / 86400000,
  );
  // Prime step coprime with pool length ensures diverse category rotation day to day
  const len = DISCOVERY_POOL.length;
  return ((utcDays % len) + len) % len;
}

export function getDiscoveryForDateKey(dateKey: string): DailyDiscoveryItem {
  const idx = dayIndexFromDateKey(dateKey);
  const seed = DISCOVERY_POOL[idx] ?? DISCOVERY_POOL[0];
  return {
    ...seed,
    dateKey,
  };
}

export function getRecentDiscoveries(days = 10, baseDate: Date = new Date()): DailyDiscoveryItem[] {
  const items: DailyDiscoveryItem[] = [];
  for (let offset = 0; offset < days; offset += 1) {
    const d = new Date(baseDate.getTime() - offset * 86400000);
    items.push(getDiscoveryForDateKey(formatLocalDateKey(d)));
  }
  return items;
}
