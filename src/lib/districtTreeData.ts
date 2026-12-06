import type { DistrictRecord, DistrictSource } from '../hooks/useDistrictArchive';
import type { CulturalRecord } from '../types/culture';

export interface DbMonumentItem {
  id: string;
  name: string;
  location: string;
  era_or_dynasty?: string;
  description: string;
  cultural_significance: string;
  image_url: string;
}

export interface DistrictArticleItem {
  id: string;
  title: string;
  slug: string;
  short_description: string;
  category_title: string;
  cover_image_url: string;
  author_name: string;
  published_at: string;
}

export type TreeBranchId =
  | 'historical-monuments'
  | 'temples-religious'
  | 'forts-palaces'
  | 'archaeological-sites'
  | 'festivals-traditions'
  | 'folk-dance-music'
  | 'arts-handicrafts'
  | 'traditional-food'
  | 'historical-personalities'
  | 'tourist-attractions';

export interface TreeHeritageEntry {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  significance?: string;
  imageKey?: string;
  location?: string;
  eraOrRecognition?: string;
  verifiedFacts?: string[];
  preservationNote?: string;
  sources?: DistrictSource[];
  cultureSlug?: string;
  articleSlug?: string;
  isFlagshipMonument?: boolean;
  monumentId?: string;
  lat?: number;
  lng?: number;
}

export interface HeritageTreeBranch {
  id: TreeBranchId;
  label: string;
  shortLabel: string;
  tagline: string;
  entries: TreeHeritageEntry[];
}

const BRANCH_META: Record<TreeBranchId, { label: string; shortLabel: string; tagline: string }> = {
  'historical-monuments': {
    label: 'Historical Monuments',
    shortLabel: 'Monuments',
    tagline: 'Signature stone monuments, memorials, and civic landmarks',
  },
  'temples-religious': {
    label: 'Temples & Religious Heritage',
    shortLabel: 'Temples & Shrines',
    tagline: 'Sacred temples, mathas, basadis, mosques, and pilgrimage complexes',
  },
  'forts-palaces': {
    label: 'Forts & Palaces',
    shortLabel: 'Forts & Palaces',
    tagline: 'Hill citadels, royal residences, and dynastic strongholds',
  },
  'archaeological-sites': {
    label: 'Archaeological Sites',
    shortLabel: 'Archaeology',
    tagline: 'Ancient inscriptions, rock-cut caves, stupas, and excavated cities',
  },
  'festivals-traditions': {
    label: 'Festivals & Traditions',
    shortLabel: 'Festivals',
    tagline: 'Living seasonal celebrations, temple fairs, and community customs',
  },
  'folk-dance-music': {
    label: 'Folk Dance & Music',
    shortLabel: 'Dance & Music',
    tagline: 'Performing arts, classical gharanas, percussion, and folk theatre',
  },
  'arts-handicrafts': {
    label: 'Arts & Handicrafts',
    shortLabel: 'Arts & Crafts',
    tagline: 'Handloom textiles, metalwork, painting, sculpture, and lacquerware',
  },
  'traditional-food': {
    label: 'Traditional Food',
    shortLabel: 'Traditional Food',
    tagline: 'Regional culinary heritage, sweets, and heirloom recipes',
  },
  'historical-personalities': {
    label: 'Historical Personalities',
    shortLabel: 'Personalities',
    tagline: 'Rulers, saint-poets, reformers, and cultural luminaries linked to this land',
  },
  'tourist-attractions': {
    label: 'Tourist Attractions',
    shortLabel: 'Attractions',
    tagline: 'Scenic hills, sacred rivers, waterfalls, groves, and visitor landmarks',
  },
};

interface KnownFigure {
  name: string;
  pattern: RegExp;
  role: string;
  note: string;
}

const KARNATAKA_FIGURES: KnownFigure[] = [
  {
    name: 'Basavanna',
    pattern: /\bbasavanna\b|\bbasaveshwara\b/i,
    role: '12th-century Philosopher & Social Reformer',
    note: 'Founder of the Anubhava Mantapa tradition and central voice of Kannada Vachana literature emphasizing equality and Kayakave Kailasa.',
  },
  {
    name: 'Purandara Dasa',
    pattern: /\bpurandara\s*dasa\b/i,
    role: 'Saint-Composer · Pitamaha of Carnatic Music',
    note: 'Haridasa saint and prolific Kannada composer credited with systematizing Carnatic music pedagogy.',
  },
  {
    name: 'Kanaka Dasa',
    pattern: /\bkanaka\s*dasa\b/i,
    role: '16th-century Haridasa Saint & Poet',
    note: 'Renowned Kannada devotional composer, social thinker, and author of Ramadhanya Charitre and Mohanatarangini.',
  },
  {
    name: 'Kittur Rani Chennamma',
    pattern: /\brani\s*chennamma\b|\bkittur\s*chennamma\b/i,
    role: 'Queen of Kittur · Early Resistance Leader',
    note: 'Remembered across Karnataka for leading armed resistance against the British East India Company in 1824.',
  },
  {
    name: 'Sangolli Rayanna',
    pattern: /\bsangolli\s*rayanna\b/i,
    role: 'Military Commander of Kittur',
    note: 'Celebrated warrior and folk hero who continued the Kittur struggle for sovereignty.',
  },
  {
    name: 'Tipu Sultan',
    pattern: /\btipu\s*sultan\b/i,
    role: '18th-century Ruler of Mysore',
    note: 'Associated with Srirangapatna fortifications, rocket artillery innovations, and Indo-Islamic garden architecture.',
  },
  {
    name: 'Hyder Ali',
    pattern: /\bhyder\s*ali\b|\bhaider\s*ali\b/i,
    role: '18th-century Military Statesman of Mysore',
    note: 'Prominent figure in 18th-century southern Indian fortification and political history.',
  },
  {
    name: 'Kempegowda I',
    pattern: /\bkempe\s*gowda\b|\bkempegowda\b/i,
    role: '16th-century Founder of Bengaluru',
    note: 'Vijayanagara chieftain who planned Bengaluru’s historic petes, watchtowers, and interconnected tank system.',
  },
  {
    name: 'Krishnadevaraya',
    pattern: /\bkrishnadevaraya\b/i,
    role: 'Emperor of the Vijayanagara Empire',
    note: 'Patron of literature, temple construction, and imperial urban grandeur centered around Hampi.',
  },
  {
    name: 'Pulakeshin II',
    pattern: /\bpulakeshin\b|\bpulakesi\b/i,
    role: 'Badami Chalukya Monarch',
    note: 'Key ruler of the Chalukyas of Badami, recorded in the celebrated Aihole Meguti inscription.',
  },
  {
    name: 'Adi Shankaracharya',
    pattern: /\bshankaracharya\b|\badi\s*shankara\b/i,
    role: '8th-century Advaita Vedanta Philosopher',
    note: 'Established the Dakshinamnaya Sri Sharada Peetham at Sringeri along the Tunga River.',
  },
  {
    name: 'Sri Madhvacharya',
    pattern: /\bmadhvacharya\b|\bmadhva\b/i,
    role: '13th-century Dvaita Vedanta Philosopher',
    note: 'Founder of the Udupi Sri Krishna Matha and the Ashta Matha monastic heritage.',
  },
  {
    name: 'Sri Ramanujacharya',
    pattern: /\bramanujacharya\b|\bramanuja\b/i,
    role: 'Vishishtadvaita Philosopher & Reformer',
    note: 'Deeply associated with Melukote’s Cheluvanarayana Swamy Temple and Hoysala-era scholarship.',
  },
  {
    name: 'Kuvempu (K. V. Puttappa)',
    pattern: /\bkuvempu\b/i,
    role: 'Rashtrakavi · Jnanpith Laureate',
    note: 'Celebrated Kannada poet and novelist whose writings immortalized the forests and rivers of Malnad.',
  },
  {
    name: 'Mallikarjun Mansur',
    pattern: /\bmallikarjun\s*mansur\b/i,
    role: 'Hindustani Classical Vocalist',
    note: 'Legendary Jaipur-Atrauli gharana maestro from Dharwad honored with the Padma Vibhushan.',
  },
  {
    name: 'Gangubai Hangal',
    pattern: /\bgangubai\s*hangal\b/i,
    role: 'Hindustani Classical Vocalist',
    note: 'Iconic Kirana gharana exponent who helped make Dharwad a national center of classical music.',
  },
  {
    name: 'Bhimsen Joshi',
    pattern: /\bbhimsen\s*joshi\b/i,
    role: 'Bharat Ratna · Classical Vocalist',
    note: 'Renowned Hindustani vocalist born in Gadag-Dharwad region whose recitals spanned khayal and devotional dasavani.',
  },
  {
    name: 'Onake Obavva',
    pattern: /\bonake\s*obavva\b/i,
    role: 'Heroine of Chitradurga',
    note: 'Symbol of courage remembered for defending Chitradurga’s hill fort single-handedly during a siege.',
  },
  {
    name: 'Madakari Nayaka',
    pattern: /\bmadakari\s*nayaka\b/i,
    role: 'Nayaka Ruler of Chitradurga',
    note: 'Historic chieftain associated with the seven-tiered stone ramparts of Chitradurga Fort.',
  },
  {
    name: 'Keladi Shivappa Nayaka',
    pattern: /\bshivappa\s*nayaka\b|\bkeladi\s*chennamma\b/i,
    role: 'Keladi Nayaka Dynasty',
    note: 'Remembered for Malnad administration, maritime trade, and temple patronage at Keladi and Ikkeri.',
  },
  {
    name: 'Wadiyar Royal Patronage',
    pattern: /\bwadiyar\b|\bkrishnaraja\b/i,
    role: 'Rulers of the Kingdom of Mysore',
    note: 'Known for patronizing Mysore Dasara, classical arts, civic engineering, and Indo-Saracenic architecture.',
  },
  {
    name: 'Sir M. Visvesvaraya',
    pattern: /\bvisvesvaraya\b/i,
    role: 'Bharat Ratna · Civil Engineer & Statesman',
    note: 'Born in Muddenahalli (Chikkaballapura), celebrated for Krishna Raja Sagara Dam and modern Karnataka engineering.',
  },
  {
    name: 'Adikavi Pampa',
    pattern: /\bpampa\b/i,
    role: '10th-century Kannada Poet',
    note: 'Pioneering classical Kannada poet linked to Banavasi and the Chalukyan literary renaissance.',
  },
  {
    name: 'Kumaravyasa',
    pattern: /\bkumaravyasa\b/i,
    role: '15th-century Kannada Epic Poet',
    note: 'Composed the Karnata Bharata Kathamanjari in Gadag, revered across Kannada literary history.',
  },
  {
    name: 'Shishunala Sharif',
    pattern: /\bshishunala\s*sharif\b/i,
    role: '19th-century Mystic & Folk Poet',
    note: 'Beloved Haveri saint-poet whose tattvapada songs bridge Bhakti and Sufi devotional harmony.',
  },
  {
    name: 'Akkamahadevi',
    pattern: /\bakkamahadevi\b/i,
    role: '12th-century Vachana Poet & Mystic',
    note: 'Born at Udutadi in Shivamogga, celebrated for fearless spiritual poetry in classical Kannada.',
  },
  {
    name: 'Vishnuvardhana (Hoysala)',
    pattern: /\bvishnuvardhana\b/i,
    role: 'Hoysala Emperor',
    note: 'Commissioned the Chennakeshava Temple at Belur and ushered in the golden age of Hoysala sculpture.',
  },
];

function classifyArchitecturalBranch(text: string): TreeBranchId {
  const s = text.toLowerCase();
  if (/(archaeolog|excavat|stupa|edict|inscription|rock-cut|cave|megalith|ashoka|prehistoric|sannati|brahmagiri|maski|pattadakal|aihole)/.test(s)) {
    return 'archaeological-sites';
  }
  if (/(fort|palace|mahal|citadel|bagh|rampart|gumbaz|rauza|darbar|bastion|kote|kotai|basti fort)/.test(s)) {
    return 'forts-palaces';
  }
  if (/(temple|matha|mutt|basadi|shrine|church|mosque|dargah|masjid|peetha|betta temple|swamy|eshwara|ishwara|linga|krishna|devi|marikamba|subramanya|gommateshwara|bahubali|monastery|stupa|kote venkataramana|dattatreya|narayana|mookambika|manjunatha|kolaramma|mahabaleshwar|murudeshwar)/.test(s)) {
    return 'temples-religious';
  }
  if (/(falls|waterfall|hill|peak|beach|lake|island|sanctuary|national park|wildlife|forest|garden|river|dam|reservoir|seat|valley|trek|grove|point|coffee|island|bylakuppe)/.test(s)) {
    return 'tourist-attractions';
  }
  return 'historical-monuments';
}

function classifyArtBranch(text: string): 'folk-dance-music' | 'arts-handicrafts' {
  const s = text.toLowerCase();
  if (/(yakshagana|kunitha|dance|music|gharana|carnatic|hindustani|kamsale|veeragase|bayalata|theatre|drama|singing|song|percussion|drum|puppet|tala|maddale|harikatha|lavani|geegi|bhajan|dasa|vachana|concert|folk performance|tiger dance|huli vesha|gorava)/.test(s)) {
    return 'folk-dance-music';
  }
  return 'arts-handicrafts';
}

function normalizeKey(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function buildDistrictHeritageTree(
  district: DistrictRecord,
  districtRecords: CulturalRecord[],
  extraMonuments: DbMonumentItem[],
  districtArticles: DistrictArticleItem[],
): HeritageTreeBranch[] {
  const buckets = new Map<TreeBranchId, TreeHeritageEntry[]>();
  const seenPerBranch = new Map<TreeBranchId, Set<string>>();

  const addEntry = (branchId: TreeBranchId, entry: TreeHeritageEntry) => {
    const key = normalizeKey(entry.title);
    if (!key) return;
    if (!seenPerBranch.has(branchId)) {
      seenPerBranch.set(branchId, new Set());
    }
    const seen = seenPerBranch.get(branchId)!;
    // Skip near-duplicate titles within the same branch
    for (const existing of seen) {
      if (existing === key || (key.length > 8 && existing.includes(key)) || (existing.length > 8 && key.includes(existing))) {
        return;
      }
    }
    seen.add(key);
    const list = buckets.get(branchId) || [];
    list.push(entry);
    buckets.set(branchId, list);
  };

  // 1. Flagship Monument -> best architectural branch + also ensure Historical Monuments has anchor if appropriate
  if (district.monumentName) {
    const flagshipBranch = classifyArchitecturalBranch(
      `${district.monumentName} ${district.monumentDescription}`,
    );
    addEntry(flagshipBranch, {
      id: `flagship-${district.id}`,
      title: district.monumentName,
      subtitle: `Signature Landmark · ${district.monumentLocation || district.name}`,
      description: district.monumentDescription || district.description,
      significance: district.culturalSignificance,
      imageKey: district.monumentImageKey,
      location: district.monumentLocation || district.name,
      eraOrRecognition: district.monumentAttribution || 'Signature District Landmark',
      sources: district.sources,
      isFlagshipMonument: true,
      monumentId: district.id,
      lat: district.monumentLat,
      lng: district.monumentLng,
    });
  }

  // 2. Additional Admin-cataloged monuments
  extraMonuments
    .filter((m) => normalizeKey(m.name) !== normalizeKey(district.monumentName))
    .forEach((m) => {
      const target = classifyArchitecturalBranch(`${m.name} ${m.description}`);
      addEntry(target, {
        id: `dbmon-${m.id}`,
        title: m.name,
        subtitle: m.location || district.name,
        description: m.description,
        significance: m.cultural_significance,
        imageKey: m.image_url || district.monumentImageKey,
        location: m.location || district.name,
        eraOrRecognition: m.era_or_dynasty || 'Cataloged District Monument',
        monumentId: m.id,
      });
    });

  // 3. Verified Cultural Records belonging to this district (rich entries with full citations)
  districtRecords.forEach((rec) => {
    let branchId: TreeBranchId = 'historical-monuments';
    switch (rec.categorySlug) {
      case 'festivals-celebrations':
      case 'customs-traditions':
        branchId = 'festivals-traditions';
        break;
      case 'folk-music-dance':
        branchId = 'folk-dance-music';
        break;
      case 'traditional-arts':
        branchId = classifyArtBranch(`${rec.title} ${rec.summary}`);
        break;
      case 'handicrafts-textiles':
        branchId = 'arts-handicrafts';
        break;
      case 'food-cuisine':
        branchId = 'traditional-food';
        break;
      case 'historical-monuments':
      default:
        branchId = classifyArchitecturalBranch(`${rec.title} ${rec.summary}`);
        break;
    }

    addEntry(branchId, {
      id: `rec-${rec.id}`,
      title: rec.title,
      subtitle: `${rec.district} · ${rec.recognitionOrEra}`,
      description: rec.description || rec.summary,
      significance: rec.preservationNote || rec.summary,
      imageKey: rec.imageKey || district.monumentImageKey,
      location: `${rec.district}, ${rec.region}`,
      eraOrRecognition: rec.recognitionOrEra,
      verifiedFacts: rec.verifiedFacts,
      preservationNote: rec.preservationNote,
      sources: rec.sources.map((s) => ({
        title: s.title,
        organization: s.organization,
        url: s.url,
      })),
      cultureSlug: rec.slug,
    });
  });

  // 4. Heritage Sites from district dossier
  (district.heritageSites || []).forEach((site, idx) => {
    const clean = site.trim();
    if (!clean) return;
    const branchId = classifyArchitecturalBranch(clean);
    const fallbackImg = district.galleryImages?.[idx % Math.max(1, district.galleryImages.length)] || district.monumentImageKey;
    addEntry(branchId, {
      id: `site-${district.id}-${idx}`,
      title: clean,
      subtitle: `${district.name} District · ${district.region}`,
      description: `${clean} is one of the recognized heritage sites of ${district.name} District in the ${district.region} region of Karnataka. ${district.culturalSignificance || district.description}`,
      imageKey: fallbackImg,
      location: `${district.name}, Karnataka`,
      eraOrRecognition: 'District Heritage Site',
      sources: district.sources,
    });
  });

  // 5. Festivals & Traditions
  (district.festivals || []).forEach((item, idx) => {
    const clean = item.trim();
    if (!clean) return;
    addEntry('festivals-traditions', {
      id: `fest-${district.id}-${idx}`,
      title: clean,
      subtitle: `Seasonal Festival · ${district.name}`,
      description: `${clean} is a prominent celebration in ${district.name} District, bringing together temple rituals, regional music, and community gatherings rooted in ${district.region} heritage.`,
      imageKey: district.monumentImageKey,
      location: `${district.name}, Karnataka`,
      eraOrRecognition: 'Regional Festival Tradition',
      sources: district.sources,
    });
  });

  (district.traditions || []).forEach((item, idx) => {
    const clean = item.trim();
    if (!clean) return;
    addEntry('festivals-traditions', {
      id: `trad-${district.id}-${idx}`,
      title: clean,
      subtitle: `Cultural Custom · ${district.name}`,
      description: `${clean} reflects the enduring social customs and living cultural practices documented across ${district.name} District in ${district.region}.`,
      imageKey: district.monumentImageKey,
      location: `${district.name}, Karnataka`,
      eraOrRecognition: 'Living Cultural Custom',
      sources: district.sources,
    });
  });

  // 6. Arts -> Folk Dance & Music vs Arts & Handicrafts
  (district.arts || []).forEach((item, idx) => {
    const clean = item.trim();
    if (!clean) return;
    const branchId = classifyArtBranch(clean);
    addEntry(branchId, {
      id: `art-${district.id}-${idx}`,
      title: clean,
      subtitle:
        branchId === 'folk-dance-music'
          ? `Performing Tradition · ${district.name}`
          : `Artisanal Craft · ${district.name}`,
      description: `${clean} is a distinctive artistic tradition practiced in ${district.name} District, showcasing the craftsmanship and expressive heritage of ${district.region}.`,
      imageKey: district.monumentImageKey,
      location: `${district.name}, Karnataka`,
      eraOrRecognition: branchId === 'folk-dance-music' ? 'Regional Performing Art' : 'Regional Craft Heritage',
      sources: district.sources,
    });
  });

  // 7. Traditional Food
  (district.cuisine || []).forEach((item, idx) => {
    const clean = item.trim();
    if (!clean) return;
    addEntry('traditional-food', {
      id: `food-${district.id}-${idx}`,
      title: clean,
      subtitle: `Regional Culinary Specialty · ${district.name}`,
      description: `${clean} is a signature culinary specialty of ${district.name} District, prepared using local grains, spices, and generational methods characteristic of ${district.region}.`,
      imageKey: district.monumentImageKey,
      location: `${district.name}, Karnataka`,
      eraOrRecognition: 'Regional Karnataka Cuisine',
      sources: district.sources,
    });
  });

  // 8. Historical Personalities explicitly mentioned in this district's own history/dossier
  const districtNarrative = [
    district.history,
    district.description,
    district.monumentDescription,
    district.culturalSignificance,
    ...districtRecords.map((r) => `${r.title} ${r.summary} ${r.description}`),
  ].join(' ');

  for (const fig of KARNATAKA_FIGURES) {
    if (fig.pattern.test(districtNarrative)) {
      addEntry('historical-personalities', {
        id: `fig-${district.id}-${normalizeKey(fig.name)}`,
        title: fig.name,
        subtitle: fig.role,
        description: fig.note,
        significance: `Referenced in the historical chronicle of ${district.name} District.`,
        imageKey: district.monumentImageKey,
        location: `${district.name}, Karnataka`,
        eraOrRecognition: 'Historical Luminary',
        sources: district.sources,
      });
    }
  }

  // 9. Published Community / Journalist Articles linked to this district
  districtArticles.forEach((art) => {
    const branchId = classifyArchitecturalBranch(`${art.title} ${art.category_title}`);
    addEntry(branchId, {
      id: `artc-${art.id}`,
      title: art.title,
      subtitle: `Community Dispatch by ${art.author_name}`,
      description: art.short_description,
      imageKey: art.cover_image_url || district.monumentImageKey,
      location: `${district.name}, Karnataka`,
      eraOrRecognition: art.category_title || 'Published Feature',
      articleSlug: art.slug,
    });
  });

  // Ensure canonical display order and omit any empty branches
  const canonicalOrder: TreeBranchId[] = [
    'historical-monuments',
    'temples-religious',
    'forts-palaces',
    'archaeological-sites',
    'festivals-traditions',
    'folk-dance-music',
    'arts-handicrafts',
    'traditional-food',
    'historical-personalities',
    'tourist-attractions',
  ];

  return canonicalOrder
    .filter((id) => (buckets.get(id)?.length ?? 0) > 0)
    .map((id) => ({
      id,
      ...BRANCH_META[id],
      entries: buckets.get(id)!,
    }));
}
