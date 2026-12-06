export interface HistoricalEraMonument {
  name: string;
  districtId: string;
  note: string;
}

export interface HistoricalPeriod {
  id: string;
  order: number;
  yearRange: string;
  approxStartYear: number;
  approxEndYear: number;
  precisionNote: string;
  title: { en: string; kn: string; hi: string };
  subtitle: { en: string; kn: string; hi: string };
  summary: { en: string; kn: string; hi: string };
  rulers: string[];
  monuments: HistoricalEraMonument[];
  architecture: string;
  culturalDevelopments: string[];
  significantEvents: string[];
  imageKey: string;
  districtIds: string[];
  storySlug?: string;
}

export const HISTORICAL_PERIODS: HistoricalPeriod[] = [
  {
    id: 'ancient-karnataka',
    order: 1,
    yearRange: 'Prehistoric – c. 345 CE',
    approxStartYear: -1200,
    approxEndYear: 345,
    precisionNote:
      'Dating reflects broad archaeological periods (Neolithic/Megalithic, Mauryan, and Satavahana phases); exact local transitions vary by site.',
    title: {
      en: 'Ancient Karnataka',
      kn: 'ಪ್ರಾಚೀನ ಕರ್ನಾಟಕ',
      hi: 'प्राचीन कर्नाटक',
    },
    subtitle: {
      en: 'Ashokan Edicts, Megalithic Settlements & Early Deccan Trade',
      kn: 'ಅಶೋಕನ ಶಾಸನಗಳು, ಶಿಲಾಯುಗದ ನೆಲೆಗಳು ಮತ್ತು ಪ್ರಾಚೀನ ವ್ಯಾಪಾರ',
      hi: 'अशोक के शिलालेख, महापाषाण बस्तियाँ और प्रारंभिक दक्कन व्यापार',
    },
    summary: {
      en: 'Karnataka’s recorded history emerges through Neolithic ash mounds, megalithic stone circles, Mauryan Brahmi inscriptions across northern and central districts, and Satavahana-era Buddhist centers along the Bhima and Krishna basins.',
      kn: 'ನವಶಿಲಾಯುಗದ ಬೂದಿ ದಿಬ್ಬಗಳು, ಬೃಹತ್ ಶಿಲಾಯುಗದ ನೆಲೆಗಳು, ಮೌರ್ಯರ ಕಾಲದ ಬ್ರಾಹ್ಮಿ ಶಾಸನಗಳು ಹಾಗೂ ಸನ್ನತಿಯ ಬೌದ್ಧ ಸ್ಮಾರಕಗಳ ಮೂಲಕ ಕರ್ನಾಟಕದ ಪ್ರಾಚೀನ ಇತಿಹಾಸ ಬೆಳಕಿಗೆ ಬರುತ್ತದೆ.',
      hi: 'कर्नाटक का प्रारंभिक इतिहास नवपाषाण स्थलों, महापाषाण स्मारकों, मौर्यकालीन ब्राह्मी शिलालेखों और सन्नति जैसे प्राचीन बौद्ध केंद्रों से स्पष्ट होता है।',
    },
    rulers: [
      'Mauryan Empire (Emperor Ashoka — Minor Rock Edicts in Karnataka)',
      'Satavahana Dynasty (Early Deccan patronage)',
      'Chutu Rulers of Banavasi (regional successors prior to the Kadambas)',
    ],
    monuments: [
      {
        name: 'Sannati & Kanaganahalli Buddhist Stupa Complex',
        districtId: 'yadgir',
        note: 'Excavated limestone sculptures and Ashokan rock edicts along the Bhima River.',
      },
      {
        name: 'Brahmagiri & Maski Edict Sites',
        districtId: 'chitradurga',
        note: 'Famous Mauryan inscriptions including the Maski edict naming Ashoka.',
      },
      {
        name: 'Early Banavasi Settlement',
        districtId: 'uttara-kannada',
        note: 'Ancient trading and spiritual center referenced in early texts and inscriptions.',
      },
    ],
    architecture:
      'Megalithic stone circles and dolmens, limestone Buddhist stupas with carved railing medallions (as seen at Kanaganahalli), and rock-inscribed royal edicts.',
    culturalDevelopments: [
      'Early spread of Prakrit, Brahmi script, and early Dravidian linguistic roots across the Deccan.',
      'Presence of Jain and Buddhist monastic traditions alongside indigenous village cults.',
      'Overland and coastal trade links connecting western ports with inland agricultural centers.',
    ],
    significantEvents: [
      'Carving of Emperor Ashoka’s Minor Rock Edicts at Maski, Brahmagiri, Siddapura, and Sannati (c. 3rd century BCE).',
      'Expansion of the Kanaganahalli Maha Stupa under Satavahana patronage (c. 1st century BCE – 3rd century CE).',
      'Rise of localized agrarian chieftaincies setting the stage for the first native Kannada kingdom.',
    ],
    imageKey: 'sannati-stupa',
    districtIds: ['yadgir', 'raichur', 'chitradurga', 'uttara-kannada'],
  },
  {
    id: 'kadamba-dynasty',
    order: 2,
    yearRange: 'c. 345 – 540 CE',
    approxStartYear: 345,
    approxEndYear: 540,
    precisionNote:
      'Regnal dates for early Kadamba monarchs are reconstructed from copper-plate grants and stone epigraphs and carry minor scholarly variations.',
    title: {
      en: 'Kadamba Dynasty',
      kn: 'ಕದಂಬ ವಂಶ',
      hi: 'कदंब राजवंश',
    },
    subtitle: {
      en: 'The First Indigenous Royal Dynasty of Karnataka at Banavasi',
      kn: 'ಬನವಾಸಿಯಿಂದ ಆಳಿದ ಕರ್ನಾಟಕದ ಮೊದಲ ಸ್ವತಂತ್ರ ರಾಜವಂಶ',
      hi: 'बनवासी से शासन करने वाला कर्नाटक का पहला स्थानीय राजवंश',
    },
    summary: {
      en: 'Founded by Mayurasharma with Banavasi as its capital, the Kadambas established the earliest major kingdom rooted within Karnataka. Their era gave enduring momentum to Kannada epigraphy, stepped pyramidal temple forms, and forest-belt governance.',
      kn: 'ಮಯೂರಶರ್ಮನಿಂದ ಸ್ಥಾಪಿತವಾದ ಬನವಾಸಿಯ ಕದಂಬರು ಕರ್ನಾಟಕದ ಮೊದಲ ಪ್ರಮುಖ ಸ್ವದೇಶಿ ರಾಜವಂಶವೆನಿಸಿದರು. ಹಲ್ಮಿಡಿ ಶಾಸನದಂತಹ ಕನ್ನಡ ಶಾಸನ ಪರಂಪರೆ ಹಾಗೂ ಕದಂಬ ನಾಗರ ಶೈಲಿಯ ದೇವಾಲಯ ವಾಸ್ತುಶಿಲ್ಪಕ್ಕೆ ಇವರು ಭದ್ರ ಬುನಾದಿ ಹಾಕಿದರು.',
      hi: 'मयूरशर्मा द्वारा स्थापित और बनवासी को राजधानी बनाने वाले कदंब शासकों ने कर्नाटक के पहले प्रमुख स्थानीय राज्य की नींव रखी, जिससे कन्नड़ शिलालेख परंपरा और कदंब-नागर मंदिर शैली का विकास हुआ।',
    },
    rulers: ['Mayurasharma (founder)', 'Kakusthavarma', 'Ravivarma'],
    monuments: [
      {
        name: 'Madhukeshwara Temple, Banavasi',
        districtId: 'uttara-kannada',
        note: 'Ancient Shiva temple complex linked to the Kadamba capital, expanded over later centuries.',
      },
      {
        name: 'Talagunda Pillar Inscription Site',
        districtId: 'shivamogga',
        note: 'Crucial Sanskrit epigraph narrating Mayurasharma’s founding of the Kadamba kingdom.',
      },
      {
        name: 'Halmidi Inscription Region',
        districtId: 'hassan',
        note: 'Traditionally regarded as the earliest known full-length Kannada stone inscription (c. 450 CE).',
      },
    ],
    architecture:
      'Early Kadamba Nagara shikharas distinguished by stepped, horizontal tiers without heavy ornamentation, crowned by a square kalasha finial.',
    culturalDevelopments: [
      'Emergence of Kannada as an administrative and epigraphic language alongside Sanskrit.',
      'Patronage of Shaiva, Vaishnava, and Jain institutions across Malnad and northern Karnataka.',
      'Minting of punch-marked and lion-motif gold padmatanka coins.',
    ],
    significantEvents: [
      'Mayurasharma establishes sovereign rule centered at Banavasi (c. 345 CE).',
      'Inscribing of the Halmidi stone record (widely dated c. 450 CE), a landmark in Kannada linguistic history.',
      'Diplomatic and marital alliances forged with the Vakatakas and Guptas under Kakusthavarma.',
    ],
    imageKey: 'banavasi-temple',
    districtIds: ['uttara-kannada', 'shivamogga', 'hassan', 'dharwad'],
  },
  {
    id: 'western-ganga',
    order: 3,
    yearRange: 'c. 350 – 1000 CE',
    approxStartYear: 350,
    approxEndYear: 1000,
    precisionNote:
      'Western Ganga political autonomy fluctuated between sovereignty and vassalage under the Chalukyas and Rashtrakutas across six centuries.',
    title: {
      en: 'Western Ganga Dynasty',
      kn: 'ಪಶ್ಚಿಮ ಗಂಗ ವಂಶ',
      hi: 'पश्चिमी गंग राजवंश',
    },
    subtitle: {
      en: 'Talakadu, Shravanabelagola & Monumental Monolithic Heritage',
      kn: 'ತಲಕಾಡು, ಶ್ರವಣಬೆಳಗೊಳ ಮತ್ತು ಏಕಶಿಲಾ ಶಿಲ್ಪಕಲೆಯ ಯುಗ',
      hi: 'तलकाडु, श्रवणबेलगोला और एकाश्म स्थापत्य का युग',
    },
    summary: {
      en: 'Ruling southern Karnataka (Gangavadi) from Kolar and later Talakadu, the Western Gangas shaped early Kannada prose, irrigation tanks, and iconic Jain monumental art—culminating in the towering monolithic Gommateshwara statue at Shravanabelagola.',
      kn: 'ಕೋಲಾರ ಮತ್ತು ತಲಕಾಡನ್ನು ಕೇಂದ್ರವಾಗಿಸಿಕೊಂಡು ದಕ್ಷಿಣ ಕರ್ನಾಟಕವನ್ನು ಆಳಿದ ಗಂಗರು ಕನ್ನಡ ಗದ್ಯಸಾಹಿತ್ಯ, ಕೆರೆ ನಿರ್ಮಾಣ ಮತ್ತು ಶ್ರವಣಬೆಳಗೊಳದ ಭವ್ಯ ಗೊಮ್ಮಟೇಶ್ವರ ಏಕಶಿಲಾ ಮೂರ್ತಿಗೆ ಅಪಾರ ಕೊಡುಗೆ ನೀಡಿದರು.',
      hi: 'कोलार और तलकाडु से दक्षिणी कर्नाटक (गंगवाड़ी) पर शासन करने वाले पश्चिमी गंग शासकों ने कन्नड़ गद्य, सिंचाई परंपरा और श्रवणबेलगोला की विशाल गोमतेश्वर एकाश्म प्रतिमा को अमर योगदान दिया।',
    },
    rulers: ['Konganivarman Madhava', 'Durvinita', 'Sripurusha', 'Minister Chavundaraya (patron under Rachamalla IV)'],
    monuments: [
      {
        name: 'Gommateshwara Statue, Shravanabelagola',
        districtId: 'hassan',
        note: '57-foot monolithic granite statue commissioned by Ganga minister Chavundaraya (c. 981 CE).',
      },
      {
        name: 'Kolaramma Temple & Early Gangavadi Shrines',
        districtId: 'kolar',
        note: 'Historic temple center associated with early Ganga rule in eastern Karnataka.',
      },
      {
        name: 'Bhoga Nandeeshwara Temple Complex',
        districtId: 'chikkaballapura',
        note: 'Multi-dynasty stone temple whose earliest layers reflect Bana, Ganga, and Nolamba craft.',
      },
    ],
    architecture:
      'Free-standing monolithic sculpture, compact Dravidian stone temples, intricately carved hero stones (viragals), and pillared Jain basadis.',
    culturalDevelopments: [
      'Composition of Chavundaraya Purana (c. 978 CE), one of the earliest surviving prose works in Kannada.',
      'Royal patronage of Jain scholars, Vedic centers, and agrarian tank-irrigation networks.',
      'Refined granite carving traditions across southern maidan districts.',
    ],
    significantEvents: [
      'Shift of the Western Ganga capital from Kolar to Talakadu on the Kaveri.',
      'Consecration of the Gommateshwara monolith on Vindhyagiri hill at Shravanabelagola (c. 981 CE).',
      'Integration of Gangavadi into Chola and later Hoysala spheres around 1000 CE.',
    ],
    imageKey: 'shravanabelagola',
    districtIds: ['hassan', 'kolar', 'mysuru', 'mandya', 'chikkaballapura'],
  },
  {
    id: 'badami-chalukyas',
    order: 4,
    yearRange: '543 – 753 CE',
    approxStartYear: 543,
    approxEndYear: 753,
    precisionNote:
      'Anchored by Pulakeshin I’s 543 CE Badami cliff inscription and the 753 CE Rashtrakuta ascension.',
    title: {
      en: 'Badami Chalukyas',
      kn: 'ಬಾದಾಮಿ ಚಾಲುಕ್ಯರು',
      hi: 'बादामी के चालुक्य',
    },
    subtitle: {
      en: 'Cradle of Deccan Temple Architecture at Badami, Aihole & Pattadakal',
      kn: 'ಬಾದಾಮಿ, ಐಹೊಳೆ ಮತ್ತು ಪಟ್ಟದಕಲ್ಲಿನ ದಕ್ಷಿಣ ಭಾರತೀಯ ವಾಸ್ತುಶಿಲ್ಪದ ತೊಟ್ಟಿಲು',
      hi: 'बादामी, ऐहोल और पट्टदकल — भारतीय मंदिर वास्तुकला का संगम',
    },
    summary: {
      en: 'From their sandstone stronghold at Vatapi (Badami), the Early Chalukyas united much of the Deccan and sparked one of India’s most daring architectural laboratories—blending northern Nagara and southern Dravida temple designs into the celebrated Vesara idiom.',
      kn: 'ವಾತಾಪಿ (ಬಾದಾಮಿ)ಯನ್ನು ರಾಜಧಾನಿಯಾಗಿಸಿಕೊಂಡ ಬಾದಾಮಿ ಚಾಲುಕ್ಯರು ದಕ್ಕನ್ ಪ್ರದೇಶದಲ್ಲಿ ಶಕ್ತಿಶಾಲಿ ಸಾಮ್ರಾಜ್ಯವನ್ನು ಕಟ್ಟಿ, ಐಹೊಳೆ, ಬಾದಾಮಿ ಮತ್ತು ಪಟ್ಟದಕಲ್ಲಿನಲ್ಲಿ ನಾಗರ ಮತ್ತು ದ್ರಾವಿಡ ಶೈಲಿಗಳ ಅಪೂರ್ವ ಸಂಗಮವನ್ನು ಸೃಷ್ಟಿಸಿದರು.',
      hi: 'वातापी (बादामी) से शासन करते हुए प्रारंभिक चालुक्यों ने दक्कन में एक महान साम्राज्य स्थापित किया और ऐहोल, बादामी तथा पट्टदकल में नागर और द्रविड़ वास्तुशैलियों का अद्भुत समन्वय रचा।',
    },
    rulers: ['Pulakeshin I', 'Mangalesha', 'Pulakeshin II', 'Vikramaditya II'],
    monuments: [
      {
        name: 'Badami Rock-Cut Cave Temples',
        districtId: 'bagalkot',
        note: 'Four 6th-century sandstone cave shrines overlooking Agastya Lake.',
      },
      {
        name: 'Pattadakal Group of Monuments',
        districtId: 'bagalkot',
        note: 'UNESCO World Heritage coronation temple complex including the Virupaksha Temple.',
      },
      {
        name: 'Durga Temple & Aihole Temple Cluster',
        districtId: 'bagalkot',
        note: 'Over a hundred experimental early stone temples including the iconic apsidal Durga Temple.',
      },
    ],
    architecture:
      'Rock-cut sandstone pillared caves, apsidal and flat-roofed experimental halls at Aihole, and harmonious Nagara-plus-Dravida royal temples at Pattadakal.',
    culturalDevelopments: [
      'Monumental Sanskrit and Kannada epigraphy, including Ravikirti’s famous Aihole inscription (634 CE).',
      'Religious pluralism visible in side-by-side Shaiva, Vaishnava, and Jain rock-cut sanctuaries.',
      'Vibrant guild traditions of master architects (sthapatis) signed directly on Pattadakal pillars.',
    ],
    significantEvents: [
      'Pulakeshin I fortifies Vatapi (Badami) in 543 CE.',
      'Pulakeshin II halts Harshavardhana’s southward advance along the Narmada (c. 618–634 CE) and receives Chinese pilgrim Xuanzang.',
      'Queen Lokamahadevi commissions the Virupaksha Temple at Pattadakal (c. 740 CE) to commemorate Vikramaditya II’s victories.',
    ],
    imageKey: 'pattadakal',
    districtIds: ['bagalkot', 'gadag', 'vijayapura'],
    storySlug: 'badami-pattadakal-aihole',
  },
  {
    id: 'rashtrakutas',
    order: 5,
    yearRange: '753 – 982 CE',
    approxStartYear: 753,
    approxEndYear: 982,
    precisionNote:
      'Centered at Manyakheta (Malkhed in Kalaburagi district) during their imperial zenith under Amoghavarsha I.',
    title: {
      en: 'Rashtrakuta Empire',
      kn: 'ರಾಷ್ಟ್ರಕೂಟ ಸಾಮ್ರಾಜ್ಯ',
      hi: 'राष्ट्रकूट साम्राज्य',
    },
    subtitle: {
      en: 'Manyakheta Imperialism & the Dawn of Classical Kannada Literature',
      kn: 'ಮಾನ್ಯಖೇಟದ ವೈಭವ ಮತ್ತು ಶಾಸ್ತ್ರೀಯ ಕನ್ನಡ ಸಾಹಿತ್ಯದ ಉದಯ',
      hi: 'मान्यखेत की राजधानी और शास्त्रीय कन्नड़ साहित्य का स्वर्णोदय',
    },
    summary: {
      en: 'Rising from the Deccan heartland with their capital at Manyakheta (present-day Malkhed in Kalaburagi), the Rashtrakutas became a pan-Indian imperial power. Their court produced Kavirajamarga—the earliest extant treatise on Kannada poetics—and celebrated literary giants including Adikavi Pampa.',
      kn: 'ಕಲಬುರಗಿ ಜಿಲ್ಲೆಯ ಮಾನ್ಯಖೇಟವನ್ನು ರಾಜಧಾನಿಯಾಗಿಸಿಕೊಂಡ ರಾಷ್ಟ್ರಕೂಟರು ಅಖಿಲ ಭಾರತ ಮಟ್ಟದ ಸಾಮ್ರಾಜ್ಯವನ್ನು ನಿರ್ಮಿಸಿದರು. ಅಮೋಘವರ್ಷ ನೃಪತುಂಗನ ಕಾಲದ ಕವಿರಾಜಮಾರ್ಗ ಹಾಗೂ ಆದಿಕವಿ ಪಂಪನ ಕೃತಿಗಳು ಕನ್ನಡ ಸಾಹಿತ್ಯಕ್ಕೆ ಶಾಶ್ವತ ಮೆರುಗು ನೀಡಿದವು.',
      hi: 'कलburगी के मान्यखेत से शासन करने वाले राष्ट्रकूटों ने उत्तर से दक्षिण भारत तक प्रभाव विस्तार किया। उनके काल में कन्नड़ का प्राचीनतम अलंकार-ग्रंथ कविराजमार्ग और आदिकवि पंप की अमर रचनाएँ जन्मीं।',
    },
    rulers: ['Dantidurga', 'Krishna I', 'Amoghavarsha I (Nrupatunga)', 'Krishna III'],
    monuments: [
      {
        name: 'Manyakheta (Malkhed) Historic Capital',
        districtId: 'kalaburagi',
        note: 'Former imperial capital on the Kagina River, now preserved in fort ruins and Jain inscriptions.',
      },
      {
        name: 'Kuknur Navalinga & Northern Karnataka Temples',
        districtId: 'koppal',
        note: 'Cluster of 9th-century sandstone Dravidian shrines showcasing Rashtrakuta temple aesthetics in Karnataka.',
      },
      {
        name: 'Jain & Shaiva Heritage across Kalyana Karnataka',
        districtId: 'bidar',
        note: 'Epigraphic sites and regional shrines flourishing along imperial trade corridors.',
      },
    ],
    architecture:
      'Refined Deccan Dravidian sandstone shrines within Karnataka (such as Kuknur Navalinga) alongside monumental monolithic rock-cut patronage across the wider empire (including Kailasa at Ellora in present-day Maharashtra).',
    culturalDevelopments: [
      'Composition of Kavirajamarga (c. 850 CE), defining the cultural geography of Kannada-nadu from the Kaveri to the Godavari.',
      'Golden age of Champu poetry led by Pampa, Ponna, and early Jain scholars.',
      'Cosmopolitan maritime and diplomatic ties noted by Arab chroniclers such as Al-Masudi and Sulaiman.',
    ],
    significantEvents: [
      'Dantidurga establishes Rashtrakuta sovereignty over the Deccan (753 CE).',
      'Reign of Amoghavarsha I (814–878 CE), celebrated for peace, letters, and founding Manyakheta.',
      'Military campaigns across northern and southern India before the Chalukya restoration under Tailapa II.',
    ],
    imageKey: 'gulbarga-fort',
    districtIds: ['kalaburagi', 'koppal', 'yadgir', 'bidar', 'raichur'],
  },
  {
    id: 'western-chalukyas',
    order: 6,
    yearRange: '973 – 1189 CE',
    approxStartYear: 973,
    approxEndYear: 1189,
    precisionNote:
      'Also known as the Kalyani Chalukyas after their capital Basavakalyan; the 12th century also witnessed the transformative Kalachuri-era Vachana movement.',
    title: {
      en: 'Western Chalukyas of Kalyani',
      kn: 'ಕಲ್ಯಾಣಿ ಚಾಲುಕ್ಯರು',
      hi: 'कल्याणी के पश्चिमी चालुक्य',
    },
    subtitle: {
      en: 'Lathe-Turned Soapstone Masterpieces & the Vachana Social Revolution',
      kn: 'ಬಳಪದ ಕಲ್ಲಿನ ಸೂಕ್ಷ್ಮ ಶಿಲ್ಪಕಲೆ ಮತ್ತು ವಚನ ಚಳವಳಿ',
      hi: 'सूक्ष्म तराशे गए शिल्प मंदिर और वचन साहित्य का सामाजिक जागरण',
    },
    summary: {
      en: 'Ruling from Basavakalyan, the Western Chalukyas perfected intricate soapstone (chloritic schist) temple carving across Gadag, Koppal, Haveri, and Dharwad. In the 12th century, Kalyana also became the crucible of Basavanna’s Anubhava Mantapa and the egalitarian Kannada Vachana movement.',
      kn: 'ಬಸವಕಲ್ಯಾಣವನ್ನು ರಾಜಧಾನಿಯಾಗಿಸಿಕೊಂಡ ಕಲ್ಯಾಣಿ ಚಾಲುಕ್ಯರು ಇಟಗಿ, ಲಕ್ಕುಂಡಿ ಮತ್ತು ಗಲಗನಾಥಗಳಲ್ಲಿ ಬಳಪದ ಕಲ್ಲಿನ ಅದ್ಭುತ ದೇವಾಲಯಗಳನ್ನು ನಿರ್ಮಿಸಿದರು. ಇದೇ 12ನೇ ಶತಮಾನದಲ್ಲಿ ಬಸವಣ್ಣನವರ ಅನುಭವ ಮಂಟಪ ಮತ್ತು ವಚನ ಕ್ರಾಂತಿ ಜನ್ಮತಾಳಿತು.',
      hi: 'बसवकल्याण से शासन करने वाले पश्चिमी चालुक्यों ने इटगी, लक्कुंडी और गलगनाथ में सूक्ष्म नक्काशीदार मंदिर बनवाए। इसी 12वीं सदी में बसवण्णा के अनुभव मंटप और समतावादी वचन आंदोलन का उदय हुआ।',
    },
    rulers: ['Tailapa II', 'Someshvara I', 'Vikramaditya VI', 'Basavanna & Sharanas (12th-century spiritual-social movement at Kalyana)'],
    monuments: [
      {
        name: 'Mahadeva Temple, Itagi',
        districtId: 'koppal',
        note: 'Celebrated in a 1112 CE inscription as "Devalaya Chakravarti" (Emperor among Temples).',
      },
      {
        name: 'Kasivisvesvara Temple & Stepped Wells, Lakkundi',
        districtId: 'gadag',
        note: 'Signature ornate doorframes, filigree carvings, and stepped kalyanis.',
      },
      {
        name: 'Galageshwara Temple, Galaganatha',
        districtId: 'haveri',
        note: 'Distinctive stepped-pyramid riverfront sanctuary along the Tungabhadra.',
      },
      {
        name: 'Basavakalyan & Kudala Sangama',
        districtId: 'bidar',
        note: 'Sacred landmarks of the 12th-century Anubhava Mantapa and Vachana movement.',
      },
    ],
    architecture:
      'Transition from sandstone to dark greenish soapstone enabling lathe-turned mirror-smooth pillars, pierced stone screens (jalis), and dense floral scrollwork.',
    culturalDevelopments: [
      'Rise of the Anubhava Mantapa at Kalyana led by Basavanna, Allama Prabhu, and Akka Mahadevi, democratizing spiritual philosophy in spoken Kannada vachanas.',
      'Ranna’s classical Kannada epics and Someshvara III’s encyclopedic Sanskrit work Manasollasa.',
      'Proliferation of temple-centered craft guilds across Gadag, Haveri, and Dharwad.',
    ],
    significantEvents: [
      'Tailapa II restores Chalukya sovereignty in 973 CE.',
      'Vikramaditya VI inaugurates the Chalukya-Vikrama era (1076 CE), presiding over peak artistic patronage.',
      'Consecration of the Mahadeva Temple at Itagi (1112 CE) and the 12th-century Vachana literary flowering at Kalyana.',
    ],
    imageKey: 'itagi-mahadeva',
    districtIds: ['koppal', 'gadag', 'haveri', 'bidar', 'dharwad', 'bagalkot'],
  },
  {
    id: 'hoysalas',
    order: 7,
    yearRange: 'c. 1026 – 1343 CE',
    approxStartYear: 1026,
    approxEndYear: 1343,
    precisionNote:
      'Hoysala power grew from Malnad hill chieftains in the 11th century into an independent southern kingdom before giving way to Vijayanagara in 1343 CE.',
    title: {
      en: 'Hoysala Empire',
      kn: 'ಹೊಯ್ಸಳ ಸಾಮ್ರಾಜ್ಯ',
      hi: 'होयसल साम्राज्य',
    },
    subtitle: {
      en: 'Star-Shaped Soapstone Sanctuaries of Belur, Halebidu & Somanathapura',
      kn: 'ಬೇಲೂರು, ಹಳೇಬೀಡು ಮತ್ತು ಸೋಮನಾಥಪುರದ ನಕ್ಷತ್ರಾಕಾರದ ಶಿಲ್ಪಕಲಾ ವೈಭವ',
      hi: 'बेलूर, हलेबीडु और सोमनाथपुर के ताराकार शिल्प मंदिर',
    },
    summary: {
      en: 'Originating in the wooded Western Ghats of Malnad and ruling from Belur and Dwarasamudra (Halebidu), the Hoysalas elevated temple sculpture to jewel-like precision—carving signed artworks, stellate platforms, and epic narratives into fine chloritic schist.',
      kn: 'ಮಲೆನಾಡಿನಿಂದ ಉದಯಿಸಿ ಬೇಲೂರು ಮತ್ತು ದ್ವಾರಸಮುದ್ರ (ಹಳೇಬೀಡು)ಗಳಿಂದ ಆಳಿದ ಹೊಯ್ಸಳರು ನಕ್ಷತ್ರಾಕಾರದ ಜಗತಿ, ಮದನಿಕಾ ಶಿಲ್ಪಗಳು ಮತ್ತು ಶಿಲ್ಪಿಗಳ ಸಹಿ ಹೊಂದಿರುವ ಅಪ್ರತಿಮ ದೇವಾಲಯಗಳನ್ನು ನಿರ್ಮಿಸಿದರು.',
      hi: 'मलनाड से उभरकर बेलूर और द्वारसमुद्र (हलेबीडु) से शासन करने वाले होयसलों ने ताराकार चबूतरे, मदनिका शिल्प और कलाकारों के हस्ताक्षरित स्मारकों से भारतीय कला को नई ऊँचाई दी।',
    },
    rulers: ['Vishnuvardhana', 'Veera Ballala II', 'Veera Ballala III', 'Queen Shantala Devi (cultural icon)'],
    monuments: [
      {
        name: 'Chennakeshava Temple, Belur',
        districtId: 'hassan',
        note: 'Commissioned in 1117 CE by King Vishnuvardhana; celebrated for its 42 madanika bracket figures.',
      },
      {
        name: 'Hoysaleswara Temple, Halebidu',
        districtId: 'hassan',
        note: 'Twin-shrine soapstone monument encircled by continuous mythological friezes.',
      },
      {
        name: 'Chennakeshava Temple, Somanathapura',
        districtId: 'mysuru',
        note: '1268 CE trikuta (three-shrined) jewel inscribed on the UNESCO World Heritage List (2023) along with Belur & Halebidu.',
      },
      {
        name: 'Amruteshwara Temple, Amruthapura',
        districtId: 'chikkamagaluru',
        note: '1196 CE Hoysala sanctuary famed for Ramayana and Mahabharata narrative friezes.',
      },
    ],
    architecture:
      'Stellate (star-shaped) elevated jagati platforms, polished lathe-turned pillars, deeply undercut friezes of elephants, cavalry, and epics, and multi-shrined (ekakuta, dvikuta, trikuta) layouts.',
    culturalDevelopments: [
      'Unusual tradition of sculptors (such as Dasoja, Chavana, and Mallitamma) signing their stonework.',
      'Patronage of Kannada poets Harihara, Raghavanka, and Janna alongside Ramanujacharya’s Sri Vaishnava tradition at Melukote.',
      'Refined classical dance and music celebrated through Belur’s sculptural iconography.',
    ],
    significantEvents: [
      'Vishnuvardhana’s victory at Talakadu (c. 1116 CE) and commissioning of the Belur Chennakeshava Temple (1117 CE).',
      'Completion of the trikuta Chennakeshava Temple at Somanathapura (1268 CE).',
      'UNESCO World Heritage inscription of the Sacred Ensembles of the Hoysalas (Belur, Halebidu, Somanathapura) in 2023.',
    ],
    imageKey: 'belur-hoysala',
    districtIds: ['hassan', 'mysuru', 'chikkamagaluru', 'mandya', 'tumakuru'],
    storySlug: 'belur-halebidu-hoysala',
  },
  {
    id: 'vijayanagara-empire',
    order: 8,
    yearRange: '1336 – 1646 CE',
    approxStartYear: 1336,
    approxEndYear: 1646,
    precisionNote:
      'Hampi served as imperial capital until the Battle of Talikota (1565 CE), after which the Aravidu dynasty continued Vijayanagara rule from southern capitals.',
    title: {
      en: 'Vijayanagara Empire',
      kn: 'ವಿಜಯನಗರ ಸಾಮ್ರಾಜ್ಯ',
      hi: 'विजयनगर साम्राज्य',
    },
    subtitle: {
      en: 'Hampi’s Boulder Metropolis, Imperial Grandeur & Carnatic Music',
      kn: 'ಹಂಪಿಯ ಶಿಲಾನಗರಿ, ಕೃಷ್ಣದೇವರಾಯನ ವೈಭವ ಮತ್ತು ದಾಸ ಸಾಹಿತ್ಯ',
      hi: 'हम्पी की पाषाण नगरी, कृष्णदेवराय का वैभव और कर्नाटक संगीत',
    },
    summary: {
      en: 'Founded by Harihara I and Bukka Raya I on the banks of the Tungabhadra, Vijayanagara grew into one of the wealthiest cities of the 16th-century world. Its legacy spans Hampi’s granite mandapas, the Dasa Sahitya devotional movement, and the foundations of modern Carnatic music.',
      kn: 'ತುಂಗಭದ್ರಾ ತೀರದಲ್ಲಿ ಹರಿಹರ ಮತ್ತು ಬುಕ್ಕರಾಯರಿಂದ ಸ್ಥಾಪಿತವಾದ ವಿಜಯನಗರ ಸಾಮ್ರಾಜ್ಯವು 16ನೇ ಶತಮಾನದ ವಿಶ್ವದ ಅತ್ಯಂತ ಶ್ರೀಮಂತ ನಗರಗಳಲ್ಲಿ ಒಂದಾಗಿತ್ತು. ಹಂಪಿಯ ಭವ್ಯ ಶಿಲ್ಪಗಳು, ದಾಸ ಸಾಹಿತ್ಯ ಮತ್ತು ಕರ್ನಾಟಕ ಸಂಗೀತಕ್ಕೆ ಇದು ಸುವರ್ಣ ಯುಗ.',
      hi: 'तुंगभद्रा तट पर हरिहर प्रथम और बुक्का राय प्रथम द्वारा स्थापित विजयनगर साम्राज्य 16वीं शताब्दी के विश्व के सबसे समृद्ध नगरों में गिना जाता था। हम्पी के ग्रेनाइट मंडप, दास साहित्य और कर्नाटक संगीत इसकी अमिट धरोहर हैं।',
    },
    rulers: ['Harihara I & Bukka Raya I', 'Deva Raya II', 'Krishnadevaraya', 'Achyuta Deva Raya'],
    monuments: [
      {
        name: 'Group of Monuments at Hampi (Vittala & Virupaksha Temples)',
        districtId: 'vijayanagara',
        note: 'UNESCO World Heritage capital spanning sacred bazaars, the Stone Chariot, Lotus Mahal, and royal enclosures.',
      },
      {
        name: 'Vidyashankara Temple, Sringeri',
        districtId: 'chikkamagaluru',
        note: '14th-century architectural fusion linked to Vidyaranya and early Vijayanagara patronage.',
      },
      {
        name: 'Ikkeri & Keladi Nayaka Temples',
        districtId: 'shivamogga',
        note: 'Late Vijayanagara and successor Keladi Nayaka architectural mastery in the Malnad belt.',
      },
      {
        name: 'Bidar & Vijayapura Deccan Sultanate Monuments (Contemporaneous)',
        districtId: 'vijayapura',
        note: 'Parallel Bahmani and Adil Shahi architectural masterpieces including Bidar Fort and Gol Gumbaz (1656).',
      },
    ],
    architecture:
      'Monumental granite raya-gopurams, pillared kalyana mandapas, monolithic chariots, aqueduct hydraulics, and Indo-Islamic courtly pavilions such as the Lotus Mahal and Elephant Stables.',
    culturalDevelopments: [
      'Purandara Dasa (revered as Pitamaha of Carnatic music) and Kanaka Dasa transform devotional music and Kannada kirtanas.',
      'Patronage of Kannada, Telugu, Sanskrit, and Tamil literature, alongside foreign travel accounts by Abdur Razzaq, Domingo Paes, and Fernao Nuniz.',
      'Grand Mahanavami (Dasara) state celebrations that later inspired Mysuru’s royal Dasara.',
    ],
    significantEvents: [
      'Founding of Vijayanagara in 1336 CE along the Tungabhadra.',
      'Reign of Krishnadevaraya (1509–1529 CE), marking peak territorial stability, trade, and artistic patronage.',
      'Battle of Talikota (1565 CE) leading to the devastation of Hampi and rise of regional Nayaka polities (Keladi, Chitradurga) and the Wodeyars.',
    ],
    imageKey: 'hero-hampi',
    districtIds: ['vijayanagara', 'ballari', 'chitradurga', 'shivamogga', 'vijayapura', 'bidar'],
    storySlug: 'hampi-vijayanagara',
  },
  {
    id: 'wodeyar-dynasty',
    order: 9,
    yearRange: '1399 – 1947 CE',
    approxStartYear: 1399,
    approxEndYear: 1947,
    precisionNote:
      'Includes the 18th-century interregnum under Hyder Ali and Tipu Sultan (1761–1799 CE) before the 1799 restoration of the Wodeyar monarchy.',
    title: {
      en: 'Wodeyar Dynasty & Princely Mysore',
      kn: 'ಮೈಸೂರು ಒಡೆಯರು ಮತ್ತು ಮೈಸೂರು ಸಂಸ್ಥಾನ',
      hi: 'वोडेयार राजवंश और मैसूर रियासत',
    },
    subtitle: {
      en: 'Dasara Traditions, Civic Modernity, Silk & Progressive Governance',
      kn: 'ನಾಡಹಬ್ಬ ದಸರಾ, ಮೈಸೂರು ರೇಷ್ಮೆ, ಶಿಲ್ಪಕಲೆ ಮತ್ತು ಪ್ರಗತಿಪರ ಆಡಳಿತ',
      hi: 'मैसूर दशहरा, स्थापत्य, रेशम शिल्प और प्रगतिशील शासन',
    },
    summary: {
      en: 'From Yaduraya’s 1399 origins to Raja Wodeyar I’s 1610 Dasara celebration and Nalwadi Krishnaraja Wodeyar IV’s 20th-century civic institutions, the Wodeyar era—interspersed with the martial and artistic Srirangapatna interlude of Hyder Ali and Tipu Sultan—shaped modern southern Karnataka.',
      kn: '1399ರಲ್ಲಿ ಯದುರಾಯರಿಂದ ಆರಂಭವಾದ ಒಡೆಯರ ಆಳ್ವಿಕೆ, 1610ರ ರಾಜ ಒಡೆಯರ ದಸರಾ ಪರಂಪರೆ, 18ನೇ ಶತಮಾನದ ಶ್ರೀರಂಗಪಟ್ಟಣದ ಇತಿಹಾಸ ಹಾಗೂ ನಾಲ್ವಡಿ ಕೃಷ್ಣರಾಜ ಒಡೆಯರ ಪ್ರಗತಿಪರ ಆಡಳಿತವು ಆಧುನಿಕ ಮೈಸೂರಿನ ಗುರುತನ್ನು ರೂಪಿಸಿತು.',
      hi: '1399 में यदुराय से प्रारंभ होकर राजा वोडेयार प्रथम के दशहरा उत्सव, 18वीं सदी के श्रीरंगपट्टण इतिहास और नाल्वाडी कृष्णराज वोडेयार चतुर्थ के जनकल्याणकारी संस्थानों तक इस काल ने आधुनिक मैसूर की पहचान गढ़ी।',
    },
    rulers: ['Raja Wodeyar I', 'Chikka Devaraja Wodeyar', 'Hyder Ali & Tipu Sultan (1761–1799 interregnum)', 'Nalwadi Krishnaraja Wodeyar IV'],
    monuments: [
      {
        name: 'Mysuru Palace (Amba Vilas)',
        districtId: 'mysuru',
        note: 'Completed in 1912 in Indo-Saracenic grandeur by Henry Irwin for Krishnaraja Wodeyar IV.',
      },
      {
        name: 'Daria Daulat Bagh & Srirangapatna Fort',
        districtId: 'mandya',
        note: '1784 teakwood summer palace adorned with murals from the Mysore-British wars.',
      },
      {
        name: 'Bangalore Palace & Tipu Sultan’s Summer Palace',
        districtId: 'bengaluru-urban',
        note: 'Tudor-inspired royal residence alongside 18th-century Indo-Islamic teak architecture.',
      },
    ],
    architecture:
      'Indo-Saracenic domes and stained-glass durbar halls, teakwood garden pavilions with floral frescoes, and landmark civil engineering including the Krishna Raja Sagara (KRS) Dam.',
    culturalDevelopments: [
      'Royal patronage of Mysore Dasara, Mysore Painting, Mysore Silk, rosewood inlay, and Carnatic court music.',
      'Founding of the Mysore Representative Assembly (1881), University of Mysore (1916), and early hydroelectric power at Shivanasamudra (1902).',
      'Support for Bharat Ratna Sir M. Visvesvaraya’s industrial and irrigation initiatives.',
    ],
    significantEvents: [
      'Raja Wodeyar I inaugurates the royal Mysuru Dasara celebrations at Srirangapatna (1610 CE).',
      'Four Anglo-Mysore Wars culminating in the Fall of Srirangapatna (1799 CE) and Wodeyar restoration.',
      'Reign of Nalwadi Krishnaraja Wodeyar IV (1902–1940 CE), widely admired for establishing Mysore as a model princely state.',
    ],
    imageKey: 'mysore-palace',
    districtIds: ['mysuru', 'mandya', 'bengaluru-urban', 'ramanagara', 'chamarajanagar'],
    storySlug: 'mysuru-palace',
  },
  {
    id: 'colonial-period',
    order: 10,
    yearRange: '1799 – 1947 CE',
    approxStartYear: 1799,
    approxEndYear: 1947,
    precisionNote:
      'Kannada-speaking regions were administratively split across Princely Mysore, Bombay Presidency, Madras Presidency, Hyderabad State, and Coorg.',
    title: {
      en: 'Colonial Period & Freedom Struggle',
      kn: 'ಬ್ರಿಟಿಷ್ ಅವಧಿ ಮತ್ತು ಸ್ವಾತಂತ್ರ್ಯ ಸಂಗ್ರಾಮ',
      hi: 'औपनिवेशिक काल और स्वतंत्रता संग्राम',
    },
    subtitle: {
      en: 'Kittur Resistance, Belagavi Congress & the Ekikarana Awakening',
      kn: 'ಕಿತ್ತೂರು ಹೋರಾಟ, ಬೆಳಗಾವಿ ಕಾಂಗ್ರೆಸ್ ಅಧಿವೇಶನ ಮತ್ತು ಏಕೀಕರಣ ಚಳವಳಿ',
      hi: 'कित्तूर का प्रतिरोध, बेलगावी कांग्रेस और कर्नाटक एकीकरण जागरण',
    },
    summary: {
      en: 'Though Kannada-speaking districts were divided under five different administrations during British rule, Karnataka produced pioneering anti-colonial resistance—from Kittur Rani Chennamma and Sangolli Rayanna to the 1924 Belagavi Congress session presided over by Mahatma Gandhi—and built the Ekikarana movement for linguistic unity.',
      kn: 'ಬ್ರಿಟಿಷ್ ಆಳ್ವಿಕೆಯಲ್ಲಿ ಕನ್ನಡ ನಾಡು ವಿವಿಧ ಆಡಳಿತ ಪ್ರದೇಶಗಳಲ್ಲಿ ಹಂಚಿಹೋಗಿದ್ದರೂ, ಕಿತ್ತೂರು ರಾಣಿ ಚೆನ್ನಮ್ಮ, ಸಂಗೊಳ್ಳಿ ರಾಯಣ್ಣರ ಹೋರಾಟ, 1924ರ ಬೆಳಗಾವಿ ಕಾಂಗ್ರೆಸ್ ಅಧಿವೇಶನ ಮತ್ತು ಕರ್ನಾಟಕ ಏಕೀಕರಣ ಚಳವಳಿ ನಾಡನ್ನು ಒಗ್ಗೂಡಿಸಿದವು.',
      hi: 'औपनिवेशिक शासन में कन्नड़ भाषी क्षेत्र विभिन्न प्रांतों में बँटे थे, फिर भी कित्तूर रानी चेन्नम्मा, संगोल्ली रायण्णा, 1924 के बेलगावी कांग्रेस अधिवेशन और एकीकरण आंदोलन ने राज्य को नई चेतना दी।',
    },
    rulers: ['Kittur Rani Chennamma & Sangolli Rayanna (1824–1831 resistance)', 'British Presidencies & Princely Administrations', 'Freedom Movement & Ekikarana Leaders (Aluru Venkata Rao, Hardekar Manjappa)'],
    monuments: [
      {
        name: 'Kittur Fort & Palace Remains',
        districtId: 'belagavi',
        note: 'Historic bastion of Rani Chennamma’s 1824 armed defiance against the East India Company.',
      },
      {
        name: 'Belagavi Fort & Tilakwadi Heritage',
        districtId: 'belagavi',
        note: 'City that hosted the historic 1924 Indian National Congress session chaired by Mahatma Gandhi.',
      },
      {
        name: 'Chitradurga & Ballari Hill Forts',
        districtId: 'chitradurga',
        note: 'Strategic fortresses witnessing 18th–19th century transitions across the Deccan.',
      },
    ],
    architecture:
      'Cantonment bungalows, stone railway bridges, public clock towers, neoclassical courts, and vernacular heritage preservation across Dharwad and Belagavi.',
    culturalDevelopments: [
      'Rise of modern Kannada journalism, printing presses (including Ferdinand Kittel’s 1894 Kannada-English dictionary), and the Karnataka Vidyavardhaka Sangha (1890) in Dharwad.',
      'Aluru Venkata Rao’s landmark work Karnataka Gata Vaibhava (1917) inspiring linguistic unification.',
      'Dharwad’s flowering as a premier center of Hindustani classical music.',
    ],
    significantEvents: [
      'Kittur Rani Chennamma leads armed resistance against the British Doctrine of Lapse in 1824.',
      'Mahatma Gandhi presides over the 39th Indian National Congress session in Belagavi (December 1924).',
      'Shivapura Flag Satyagraha (1938), Vidurashwatha tragedy (1938), and Isuru uprising (1942) energize Karnataka’s freedom movement.',
    ],
    imageKey: 'kittur-fort',
    districtIds: ['belagavi', 'dharwad', 'chitradurga', 'kodagu', 'bengaluru-urban'],
    storySlug: 'chitradurga-hill-fort',
  },
  {
    id: 'modern-karnataka',
    order: 11,
    yearRange: '1947 – Present',
    approxStartYear: 1947,
    approxEndYear: 2026,
    precisionNote:
      'Reflects post-Independence reorganization: Mysore State unification (1 November 1956), renaming to Karnataka (1 November 1973), and formation of the 31st district, Vijayanagara (2021).',
    title: {
      en: 'Modern Karnataka',
      kn: 'ಆಧುನಿಕ ಕರ್ನಾಟಕ',
      hi: 'आधुनिक कर्नाटक',
    },
    subtitle: {
      en: '1956 Unification, Jnanpith Literary Heritage & 31 Living Districts',
      kn: '1956ರ ಕರ್ನಾಟಕ ಏಕೀಕರಣ, ಜ್ಞಾನಪೀಠ ಸಾಹಿತ್ಯ ಮತ್ತು 31 ಜಿಲ್ಲೆಗಳ ಜೀವಂತ ಪರಂಪರೆ',
      hi: '1956 का एकीकरण, ज्ञानपीठ साहित्यिक परंपरा और 31 जीवंत जिले',
    },
    summary: {
      en: 'Unified on 1 November 1956 and renamed Karnataka in 1973, modern Karnataka bridges centuries of cultural depth with global innovation—celebrated for eight Jnanpith literary laureates, UNESCO heritage ensembles, living folk arts like Yakshagana and Dollu Kunitha, and 31 distinct districts.',
      kn: '1956ರ ನವೆಂಬರ್ 1ರಂದು ಏಕೀಕರಣಗೊಂಡು 1973ರಲ್ಲಿ ಕರ್ನಾಟಕವೆಂದು ಮರುನಾಮಕರಣಗೊಂಡ ಆಧುನಿಕ ಕರ್ನಾಟಕವು ಎಂಟು ಜ್ಞಾನಪೀಠ ಪ್ರಶಸ್ತಿಗಳು, ಯುನೆಸ್ಕೋ ತಾಣಗಳು, ಯಕ್ಷಗಾನದಂತಹ ಜೀವಂತ ಕಲೆಗಳು ಮತ್ತು 31 ಜಿಲ್ಲೆಗಳ ವೈವಿಧ್ಯತೆಯೊಂದಿಗೆ ಮುನ್ನಡೆಯುತ್ತಿದೆ.',
      hi: '1 नवंबर 1956 को एकीकृत और 1973 में कर्नाटक नामित आधुनिक राज्य आठ ज्ञानपीठ सम्मानों, यूनेस्को विरासत स्थलों, यक्षगान जैसी जीवंत लोककलाओं और 31 जिलों की सांस्कृतिक विविधता का संगम है।',
    },
    rulers: ['Democratic State of Karnataka (reorganized 1956; renamed Karnataka in 1973 under CM D. Devaraj Urs)'],
    monuments: [
      {
        name: 'Vidhana Soudha & Civic Bengaluru Landmarks',
        districtId: 'bengaluru-urban',
        note: 'Neo-Dravidian granite legislature completed in 1956, symbolizing modern Karnataka’s democratic identity.',
      },
      {
        name: 'UNESCO Heritage Ensembles (Hampi, Pattadakal, Belur–Halebidu–Somanathapura)',
        districtId: 'vijayanagara',
        note: 'Actively conserved monuments welcoming researchers and heritage travelers worldwide.',
      },
      {
        name: 'Living Coastal & Malnad Cultural Centers',
        districtId: 'udupi',
        note: 'Vibrant preservation of Yakshagana, temple festivals, GI-tagged textiles, and regional cuisines.',
      },
    ],
    architecture:
      'Neo-Dravidian granite public monuments (Vidhana Soudha), active ASI heritage conservation, adaptive restoration of forts and stepwells, and contemporary cultural museums.',
    culturalDevelopments: [
      'Eight Jnanpith Award laureates in Kannada literature (Kuvempu, D. R. Bendre, Shivaram Karanth, Masti Venkatesha Iyengar, V. K. Gokak, U. R. Ananthamurthy, Girish Karnad, and Chandrashekhara Kambara).',
      'Geographical Indication (GI) protections for Mysore Silk, Channapatna Toys, Bidriware, Ilkal Sarees, Kasuti, Dharwad Peda, and Kinnal Craft.',
      'Annual Kannada Rajyotsava (November 1) uniting all 31 districts in celebrating language, folk arts, and regional identity.',
    ],
    significantEvents: [
      'States Reorganisation Act unites Kannada-speaking regions into Mysore State (1 November 1956).',
      'Official renaming of the state to Karnataka (1 November 1973).',
      'Creation of Vijayanagara as Karnataka’s 31st district (2021) and UNESCO World Heritage inscription of the Hoysala Sacred Ensembles (2023).',
    ],
    imageKey: 'yakshagana',
    districtIds: ['bengaluru-urban', 'vijayanagara', 'mysuru', 'udupi', 'dakshina-kannada', 'dharwad'],
    storySlug: 'karavali-udupi-yakshagana',
  },
];
