export interface StoryChapter {
  number: number;
  label: { en: string; kn: string; hi: string };
  title: { en: string; kn: string; hi: string };
  body: { en: string; kn: string; hi: string };
  pullQuote?: { en: string; kn: string; hi: string };
  imageKey?: string;
  imageCaption?: string;
}

export interface HeritageStory {
  slug: string;
  districtId: string;
  districtName: string;
  eraId: string;
  eraLabel: string;
  categoryTag: 'monument' | 'temple' | 'fort' | 'palace' | 'culture';
  coverImageKey: string;
  galleryImageKeys: string[];
  readingMinutes: number;
  title: { en: string; kn: string; hi: string };
  subtitle: { en: string; kn: string; hi: string };
  summary: { en: string; kn: string; hi: string };
  historicalFramingNote: string;
  chapters: StoryChapter[];
  relatedDistrictIds: string[];
  relatedStorySlugs: string[];
}

export const HERITAGE_STORIES: HeritageStory[] = [
  {
    slug: 'hampi-vijayanagara',
    districtId: 'vijayanagara',
    districtName: 'Vijayanagara',
    eraId: 'vijayanagara-empire',
    eraLabel: 'Vijayanagara Empire (1336 – 1646 CE)',
    categoryTag: 'monument',
    coverImageKey: 'hero-hampi',
    galleryImageKeys: ['hero-hampi', 'purandaradasa-mandapa', 'hampi-utsav'],
    readingMinutes: 6,
    title: {
      en: 'Hampi: The Boulder Capital of Vijayanagara',
      kn: 'ಹಂಪಿ: ವಿಜಯನಗರದ ಭವ್ಯ ಶಿಲಾನಗರಿ',
      hi: 'हम्पी: विजयनगर की पाषाण राजधानी',
    },
    subtitle: {
      en: 'Where granite hills, temple bazaars, and river acoustics shaped a 16th-century empire',
      kn: 'ತುಂಗಭದ್ರಾ ತೀರದ ಬಂಡೆಗಲ್ಲುಗಳ ನಡುವೆ ಅರಳಿದ 16ನೇ ಶತಮಾನದ ಸಾಮ್ರಾಜ್ಯ',
      hi: 'जहाँ तुंगभद्रा तट की चट्टानों और मंदिर बाजारों ने 16वीं सदी के साम्राज्य को आकार दिया',
    },
    summary: {
      en: 'Walk through six chapters of Hampi—from sacred Pampakshetra legends and 1336 imperial foundations to the Vittala Stone Chariot, Mahanavami celebrations, and living preservation today.',
      kn: 'ಪಂಪಾಕ್ಷೇತ್ರದ ಪ್ರಾಚೀನತೆಯಿಂದ 1336ರ ವಿಜಯನಗರ ಸ್ಥಾಪನೆ, ವಿಠಲ ದೇವಾಲಯದ ಕಲ್ಲಿನ ರಥ ಹಾಗೂ ಇಂದಿನ ಸಂರಕ್ಷಣೆಯವರೆಗಿನ ಆರು ಅಧ್ಯಾಯಗಳ ಕಥನ.',
      hi: 'पम्पाक्षेत्र की प्राचीनता से लेकर 1336 की स्थापना, विट्ठल पत्थर रथ, महानवमी उत्सव और आज के संरक्षण तक हम्पी की छह-अध्याय गाथा।',
    },
    historicalFramingNote:
      'Grounded in documented Vijayanagara epigraphy, UNESCO heritage records, and historical traveller chronicles (Abdur Razzaq, Domingo Paes); sensory scene-setting is used solely for editorial readability.',
    chapters: [
      {
        number: 1,
        label: { en: 'Chapter 1 · Origins', kn: 'ಅಧ್ಯಾಯ 1 · ಉಗಮ', hi: 'अध्याय 1 · उद्गम' },
        title: {
          en: 'Sacred Pampakshetra along the Tungabhadra',
          kn: 'ತುಂಗಭದ್ರಾ ತೀರದ ಪವಿತ್ರ ಪಂಪಾಕ್ಷೇತ್ರ',
          hi: 'तुंगभद्रा तट पर पावन पम्पाक्षेत्र',
        },
        body: {
          en: 'Long before royal pavilions rose among the giant granite boulders, the winding bend of the Tungabhadra River was revered as Pampakshetra—a pilgrimage landscape anchored by Hemakuta Hill and the Virupaksha shrine. Natural rock ridges formed ready defensive walls, while fertile river valleys offered water and grain for a future metropolis.',
          kn: 'ವಿಜಯನಗರದ ರಾಜಮಂದಿರಗಳು ಎದ್ದು ನಿಲ್ಲುವ ಶತಮಾನಗಳ ಮೊದಲೇ ತುಂಗಭದ್ರಾ ನದಿಯ ಈ ತಿರುವು ಪಂಪಾಕ್ಷೇತ್ರವೆಂದು ಪೂಜಿಸಲ್ಪಡುತ್ತಿತ್ತು. ಹೇಮಕೂಟ ಬೆಟ್ಟ ಮತ್ತು ವಿರೂಪಾಕ್ಷ ಕ್ಷೇತ್ರದ ಸುತ್ತಲಿನ ಸಹಜ ಬಂಡೆಗಲ್ಲುಗಳು ನೈಸರ್ಗಿಕ ಕೋಟೆಯಂತೆ ರಕ್ಷಣೆ ನೀಡುತ್ತಿದ್ದವು.',
          hi: 'विजयनगर के भव्य प्रासादों से सदियों पहले तुंगभद्रा नदी का यह मोड़ पावन पम्पाक्षेत्र के रूप में पूजित था। हेमकूट पहाड़ी और प्राकृतिक ग्रेनाइट शिलाओं ने इस स्थल को आध्यात्मिक और सामरिक महत्व दिया।',
        },
        pullQuote: {
          en: 'Nature carved the fortress first; Vijayanagara’s builders turned its granite horizon into an imperial capital.',
          kn: 'ಪ್ರಕೃತಿ ಮೊದಲು ಶಿಲಾಕೋಟೆಯನ್ನು ಸೃಷ್ಟಿಸಿತು; ವಿಜಯನಗರದ ಶಿಲ್ಪಿಗಳು ಅದನ್ನು ಭವ್ಯ ರಾಜಧಾನಿಯಾಗಿಸಿದರು.',
          hi: 'प्रकृति ने पहले पाषाण दुर्ग गढ़ा; विजयनगर के शिल्पियों ने उसे साम्राज्य की राजधानी बना दिया।',
        },
      },
      {
        number: 2,
        label: { en: 'Chapter 2 · Historical Background', kn: 'ಅಧ್ಯಾಯ 2 · ಐತಿಹಾಸಿಕ ಹಿನ್ನೆಲೆ', hi: 'अध्याय 2 · ऐतिहासिक पृष्ठभूमि' },
        title: {
          en: 'Rise of the Sangama, Saluva & Tuluva Dynasties',
          kn: 'ಸಂಗಮ, ಸಾಳುವ ಮತ್ತು ತುಳುವ ವಂಶಗಳ ಉದಯ',
          hi: 'संगम, सालुव और तुलुव वंशों का उत्कर्ष',
        },
        body: {
          en: 'Founded in 1336 CE by Harihara I and Bukka Raya I, the Vijayanagara Empire united vast stretches of southern India for over two centuries. Under Emperor Krishnadevaraya (1509–1529 CE), international trade in spices, diamonds, textiles, and Arabian horses flourished through bustling colonnaded bazaars stretching directly toward the great temple gateways.',
          kn: '1336ರಲ್ಲಿ ಹರಿಹರ ಮತ್ತು ಬುಕ್ಕರಾಯರಿಂದ ಸ್ಥಾಪಿತವಾದ ವಿಜಯನಗರ ಸಾಮ್ರಾಜ್ಯವು ಎರಡು ಶತಮಾನಗಳಿಗೂ ಹೆಚ್ಚು ಕಾಲ ದಕ್ಷಿಣ ಭಾರತವನ್ನು ಮುನ್ನಡೆಸಿತು. ಕೃಷ್ಣದೇವರಾಯರ (1509–1529) ಆಳ್ವಿಕೆಯಲ್ಲಿ ವ್ಯಾಪಾರ, ಕಲೆ ಮತ್ತು ಸಾಹಿತ್ಯ ಉತ್ತುಂಗಕ್ಕೇರಿತು.',
          hi: '1336 ईस्वी में हरिहर प्रथम और बुक्का राय प्रथम द्वारा स्थापित विजयनगर साम्राज्य ने दो शताब्दियों से अधिक समय तक दक्षिण भारत का नेतृत्व किया। कृष्णदेवराय के शासनकाल (1509–1529) में व्यापार और कला चरम पर पहुँचे।',
        },
      },
      {
        number: 3,
        label: { en: 'Chapter 3 · Architecture', kn: 'ಅಧ್ಯಾಯ 3 · ವಾಸ್ತುಶಿಲ್ಪ', hi: 'अध्याय 3 · वास्तुकला' },
        title: {
          en: 'Granite Mandapas, Musical Pillars & Hydraulic Channels',
          kn: 'ಗ್ರಾನೈಟ್ ಮಂಟಪಗಳು, ಸಂಗೀತ ಕಂಬಗಳು ಮತ್ತು ಜಲವ್ಯವಸ್ಥೆ',
          hi: 'ग्रेनाइट मंडप, संगीतमय स्तंभ और जल अभियांत्रिकी',
        },
        body: {
          en: 'Hampi’s architecture balances sacred Dravidian grandeur with cosmopolitan courtly design. At the Vittala Temple, artisans carved a monolithic-style Stone Chariot shrine to Garuda alongside colonnades whose slender composite granite shafts resonate with distinct acoustic tones. In the Royal Center, the Lotus Mahal and Elephant Stables weave Indo-Islamic arches into stepped stone roofs, fed by miles of gravity-driven stone aqueducts.',
          kn: 'ಹಂಪಿಯ ವಿಠಲ ದೇವಾಲಯದ ಕಲ್ಲಿನ ರಥ ಮತ್ತು ನಾದ ಹೊಮ್ಮಿಸುವ ಸಂಗೀತ ಕಂಬಗಳು ಶಿಲ್ಪಕಲೆಯ ಪರಾಕಾಷ್ಠೆಯಾಗಿವೆ. ರಾಜಕೇಂದ್ರದ ಕಮಲ ಮಹಲ್ ಮತ್ತು ಆನೆಲಾಯಗಳು ಇಂಡೋ-ಇಸ್ಲಾಮಿಕ್ ಹಾಗೂ ದ್ರಾವಿಡ ಶೈಲಿಗಳ ಸಮ್ಮಿಲನವನ್ನು ತೋರಿಸುತ್ತವೆ.',
          hi: 'विट्ठल मंदिर का पत्थर रथ और संगीतमय ग्रेनाइट स्तंभ स्थापत्य कौशल के अद्वितीय उदाहरण हैं। वहीं कमल महल, हाथी अस्तबल और पत्थर की जल नहरें शहरी योजना और विविध वास्तुशैलियों के संगम को दर्शाती हैं।',
        },
        imageKey: 'hero-hampi',
        imageCaption: 'Garuda Stone Chariot inside the Vittala Temple complex, Hampi.',
      },
      {
        number: 4,
        label: { en: 'Chapter 4 · Important Historical Events', kn: 'ಅಧ್ಯಾಯ 4 · ಪ್ರಮುಖ ಐತಿಹಾಸಿಕ ಘಟನೆಗಳು', hi: 'अध्याय 4 · प्रमुख ऐतिहासिक घटनाएँ' },
        title: {
          en: 'Mahanavami Pageantry and the Turning Point of 1565',
          kn: 'ಮಹಾನವಮಿ ಉತ್ಸವ ಮತ್ತು 1565ರ ತಾಳಿಕೋಟೆ ತಿರುವು',
          hi: 'महानवमी उत्सव और 1565 का ऐतिहासिक मोड़',
        },
        body: {
          en: 'Portuguese chronicler Domingo Paes described nine-day Mahanavami festivals centered on the towering Mahanavami Dibba—filled with processions, martial displays, music, and tributary delegations. Following the Battle of Talikota in January 1565, the city was sacked and gradually abandoned as the imperial seat shifted southward, leaving its monumental stone fabric preserved across the valley.',
          kn: 'ಪೋರ್ಚುಗೀಸ್ ಪ್ರವಾಸಿ ಡೊಮಿಂಗೊ ಪಯಸ್ ಮಹಾನವಮಿ ದಿಬ್ಬದ ಮೇಲೆ ನಡೆಯುತ್ತಿದ್ದ ಭವ್ಯ ದಸರಾ ಆಚರಣೆಗಳನ್ನು ದಾಖಲಿಸಿದ್ದಾರೆ. 1565ರ ತಾಳಿಕೋಟೆ ಯುದ್ಧದ ಬಳಿಕ ರಾಜಧಾನಿ ದಕ್ಷಿಣಕ್ಕೆ ಸ್ಥಳಾಂತರಗೊಂಡರೂ ಹಂಪಿಯ ಶಿಲಾಸೌಂದರ್ಯ ಇಂದಿಗೂ ಉಳಿದಿದೆ.',
          hi: 'पुर्तगाली यात्री डोमिंगो पेस ने महानवमी डिब्बा पर होने वाले नौ दिवसीय उत्सवों का सजीव वर्णन किया है। जनवरी 1565 के तालिकोटा युद्ध के बाद नगर उजड़ गया, पर इसकी पाषाण संरचनाएँ आज भी उस युग की गवाह हैं।',
        },
      },
      {
        number: 5,
        label: { en: 'Chapter 5 · Cultural Significance', kn: 'ಅಧ್ಯಾಯ 5 · ಸಾಂಸ್ಕೃತಿಕ ಮಹತ್ವ', hi: 'अध्याय 5 · सांस्कृतिक महत्व' },
        title: {
          en: 'Purandara Dasa & Living Devotional Heritage',
          kn: 'ಪುರಂದರದಾಸರು ಮತ್ತು ಜೀವಂತ ಭಕ್ತಿ ಪರಂಪರೆ',
          hi: 'पुरंदर दास और जीवंत भक्ति-संगीत परंपरा',
        },
        body: {
          en: 'Along the riverside Purandara Dasa Mantapa, saint-composer Purandara Dasa systematized beginner exercises and devotional kirtanas that form the bedrock of Carnatic music today. Across Karnataka, Kannada, Telugu, and Sanskrit poetry flourished under Vijayanagara patronage, leaving cultural rituals still celebrated each autumn.',
          kn: 'ತುಂಗಭದ್ರಾ ತೀರದ ಪುರಂದರದಾಸ ಮಂಟಪವು ಕರ್ನಾಟಕ ಸಂಗೀತದ ಪಿತಾಮಹ ಪುರಂದರದಾಸರ ಸ್ಮಾರಕವಾಗಿದೆ. ವಿಜಯನಗರ ಕಾಲದ ದಾಸ ಸಾಹಿತ್ಯ ಮತ್ತು ಬಹುಭಾಷಾ ಕಾವ್ಯ ಪರಂಪರೆ ಇಂದಿಗೂ ಜೀವಂತವಾಗಿದೆ.',
          hi: 'नदी किनारे स्थित पुरंदर दास मंडप कर्नाटक संगीत के पितामह पुरंदर दास की स्मृति संजोए है। विजयनगर के संरक्षण में कन्नड़, तेलुगु और संस्कृत साहित्य ने दक्षिण भारत की सांस्कृतिक चेतना को समृद्ध किया।',
        },
        imageKey: 'purandaradasa-mandapa',
        imageCaption: 'Purandara Dasa Mantapa along the Tungabhadra riverfront.',
      },
      {
        number: 6,
        label: { en: 'Chapter 6 · Heritage Today', kn: 'ಅಧ್ಯಾಯ 6 · ಇಂದಿನ ಪರಂಪರೆ', hi: 'अध्याय 6 · आज की विरासत' },
        title: {
          en: 'A UNESCO Living Landscape in Vijayanagara District',
          kn: 'ವಿಜಯನಗರ ಜಿಲ್ಲೆಯ ಯುನೆಸ್ಕೋ ಜೀವಂತ ಪರಂಪರೆ',
          hi: 'विजयनगर जिले में यूनेस्को की जीवंत धरोहर',
        },
        body: {
          en: 'Inscribed as a UNESCO World Heritage Site in 1986 and anchored in Karnataka’s 31st district of Vijayanagara (formed in 2021), Hampi remains both an active pilgrimage town around Virupaksha Temple and an open-air museum conserved by the Archaeological Survey of India. Annual Hampi Utsav concerts return classical dance and music to the illuminated stone precincts.',
          kn: '1986ರಲ್ಲಿ ಯುನೆಸ್ಕೋ ವಿಶ್ವ ಪರಂಪರೆಯ ಪಟ್ಟಿಗೆ ಸೇರಿದ ಹಂಪಿ ಇಂದು ವಿಜಯನಗರ ಜಿಲ್ಲೆಯ ಹೃದಯಭಾಗದಲ್ಲಿದೆ. ವಿರೂಪಾಕ್ಷ ದೇವಾಲಯದ ನಿತ್ಯ ಪೂಜೆ ಮತ್ತು ವಾರ್ಷಿಕ ಹಂಪಿ ಉತ್ಸವವು ಈ ಪ್ರಾಚೀನ ನಗರಿಗೆ ನಿರಂತರ ಜೀವಂತಿಕೆ ನೀಡುತ್ತವೆ.',
          hi: '1986 में यूनेस्को विश्व धरोहर घोषित हम्पी अब कर्नाटक के 31वें जिले विजयनगर का गौरव है। विरुपाक्ष मंदिर की निरंतर पूजा और वार्षिक हम्पी उत्सव इस ऐतिहासिक परिदृश्य को जीवंत बनाए रखते हैं।',
        },
        imageKey: 'hampi-utsav',
        imageCaption: 'Classical music performance during Hampi Utsav.',
      },
    ],
    relatedDistrictIds: ['ballari', 'koppal', 'bagalkot'],
    relatedStorySlugs: ['badami-pattadakal-aihole', 'belur-halebidu-hoysala'],
  },
  {
    slug: 'mysuru-palace',
    districtId: 'mysuru',
    districtName: 'Mysuru',
    eraId: 'wodeyar-dynasty',
    eraLabel: 'Wodeyar Dynasty (1399 – 1947 CE)',
    categoryTag: 'palace',
    coverImageKey: 'mysore-palace',
    galleryImageKeys: ['mysore-palace', 'mysuru-dasara', 'mysore-silk', 'mysore-painting'],
    readingMinutes: 5,
    title: {
      en: 'Mysuru Palace & the Royal Traditions of Old Mysore',
      kn: 'ಮೈಸೂರು ಅರಮನೆ ಮತ್ತು ಹಳೆ ಮೈಸೂರಿನ ರಾಜ ಪರಂಪರೆ',
      hi: 'मैसूर पैलेस और राजसी परंपराओं की कहानी',
    },
    subtitle: {
      en: 'Indo-Saracenic domes, Dasara illumination, and centuries of civic patronage',
      kn: 'ಇಂಡೋ-ಸಾರ್ಸೆನಿಕ್ ಗುಮ್ಮಟಗಳು, ದಸರಾ ದೀಪಾಲಂಕಾರ ಮತ್ತು ಕಲಾ ಪೋಷಣೆ',
      hi: 'इंडो-सारासेनिक गुंबद, दशहरा प्रकाशोत्सव और कला संरक्षण की परंपरा',
    },
    summary: {
      en: 'Discover how Amba Vilas Palace rose after an 1897 fire to become Karnataka’s most recognizable royal landmark—uniting architecture, silk weaving, classical painting, and the state festival of Nada Habba Dasara.',
      kn: '1897ರ ಅಗ್ನಿ ದುರಂತದ ಬಳಿಕ ನಿರ್ಮಾಣವಾದ ಅಂಬಾವಿಲಾಸ ಅರಮನೆ, ನಾಡಹಬ್ಬ ದಸರಾ, ಮೈಸೂರು ರೇಷ್ಮೆ ಮತ್ತು ಮೈಸೂರು ಚಿತ್ರಕಲೆಯ ಸಮಗ್ರ ಕಥೆ.',
      hi: 'जानिए कैसे 1897 की आग के बाद अंबा विलास पैलेस का पुनर्निर्माण हुआ और यह मैसूर दशहरा, रेशम शिल्प तथा चित्रकला का केंद्र बना।',
    },
    historicalFramingNote:
      'Based on documented Wodeyar architectural records (1897–1912 construction by Henry Irwin) and Karnataka cultural archives.',
    chapters: [
      {
        number: 1,
        label: { en: 'Chapter 1 · Origins', kn: 'ಅಧ್ಯಾಯ 1 · ಉಗಮ', hi: 'अध्याय 1 · उद्गम' },
        title: {
          en: 'From Fortified Courtyard to Royal Seat',
          kn: 'ಕೋಟೆಯ ಅಂಗಳದಿಂದ ರಾಜಧಾನಿಯ ಕೇಂದ್ರದವರೆಗೆ',
          hi: 'प्राचीन किले से राजसी निवास तक',
        },
        body: {
          en: 'For centuries, the fortified precinct at the heart of Mysuru housed successive wooden palaces of the Wodeyar rulers. When a devastating fire damaged the older wooden palace during a royal wedding in 1897, Queen Regent Kempananjammanni Vani Vilasa Sannidhana commissioned a permanent masonry palace designed to endure for generations.',
          kn: 'ಶತಮಾನಗಳಿಂದ ಮೈಸೂರಿನ ಕೋಟೆಯೊಳಗೆ ಒಡೆಯರ ಮರದ ಅರಮನೆಗಳಿದ್ದವು. 1897ರ ಬೆಂಕಿ ಅವಘಡದ ನಂತರ ರಾಜಮಾತೆ ವಾಣಿವಿಲಾಸ ಸನ್ನಿಧಾನ ಅವರು ಶಾಶ್ವತ ಶಿಲಾ ಅರಮನೆಯ ನಿರ್ಮಾಣಕ್ಕೆ ಚಾಲನೆ ನೀಡಿದರು.',
          hi: 'सदियों से मैसूर किले के भीतर वोडेयार शासकों के काष्ठ महल स्थित थे। 1897 की भीषण आग के बाद राजमाता वाणी विलास सन्निधान ने एक भव्य स्थायी महल के निर्माण का संकल्प लिया।',
        },
      },
      {
        number: 2,
        label: { en: 'Chapter 2 · Historical Background', kn: 'ಅಧ್ಯಾಯ 2 · ಐತಿಹಾಸಿಕ ಹಿನ್ನೆಲೆ', hi: 'अध्याय 2 · ऐतिहासिक पृष्ठभूमि' },
        title: {
          en: 'Nalwadi Krishnaraja Wodeyar IV & Progressive Mysore',
          kn: 'ನಾಲ್ವಡಿ ಕೃಷ್ಣರಾಜ ಒಡೆಯರ್ ಮತ್ತು ಪ್ರಗತಿಪರ ಮೈಸೂರು',
          hi: 'नाल्वाडी कृष्णराज वोडेयार चतुर्थ और आधुनिक मैसूर',
        },
        body: {
          en: 'Completed in 1912 under Nalwadi Krishnaraja Wodeyar IV, the new Amba Vilas Palace stood at the center of a state celebrated across India for public universities, rural irrigation, electric street lighting, and representative governance. The palace was never isolated from civic life—its courtyard remained a gathering ground for musicians, scholars, and citizens.',
          kn: '1912ರಲ್ಲಿ ನಾಲ್ವಡಿ ಕೃಷ್ಣರಾಜ ಒಡೆಯರ ಕಾಲದಲ್ಲಿ ಪೂರ್ಣಗೊಂಡ ಅಂಬಾವಿಲಾಸ ಅರಮನೆಯು ಶಿಕ್ಷಣ, ವಿದ್ಯುತ್ ಮತ್ತು ಜನಪ್ರತಿನಿಧಿ ಸಭೆಯಂತಹ ಪ್ರಗತಿಪರ ಕಾರ್ಯಗಳಿಗೆ ಹೆಸರಾದ ಮೈಸೂರು ಸಂಸ್ಥಾನದ ಕೇಂದ್ರಬಿಂದುವಾಗಿತ್ತು.',
          hi: '1912 में पूर्ण हुआ अंबा विलास पैलेस एक ऐसे राज्य का केंद्र था जो विश्वविद्यालयों, सिंचाई परियोजनाओं और जनकल्याणकारी सुधारों के लिए प्रसिद्ध था।',
        },
      },
      {
        number: 3,
        label: { en: 'Chapter 3 · Architecture', kn: 'ಅಧ್ಯಾಯ 3 · ವಾಸ್ತುಶಿಲ್ಪ', hi: 'अध्याय 3 · वास्तुकला' },
        title: {
          en: 'Indo-Saracenic Harmony: Granite, Marble & Stained Glass',
          kn: 'ಇಂಡೋ-ಸಾರ್ಸೆನಿಕ್ ಸೌಂದರ್ಯ: ಗ್ರಾನೈಟ್, ಅಮೃತಶಿಲೆ ಮತ್ತು ಬಣ್ಣದ ಗಾಜು',
          hi: 'इंडो-सारासेनिक सौंदर्य: ग्रेनाइट, संगमरमर और रंगीन काँच',
        },
        body: {
          en: 'Designed by British architect Henry Irwin with local master craftsmen, Amba Vilas blends Hindu, Mughal, Rajput, and Gothic elements seamlessly. Gray granite facades, deep pink marble domes, a soaring five-story central gilded tower, cast-iron pillars, and the jewel-toned stained-glass ceiling of the Kalyana Mantapa reveal meticulous cross-cultural artistry.',
          kn: 'ಹೆನ್ರಿ ಇರ್ವಿನ್ ವಿನ್ಯಾಸಗೊಳಿಸಿದ ಈ ಅರಮನೆಯು ಹಿಂದೂ, ಮೊಘಲ್, ರಜಪೂತ್ ಮತ್ತು ಗೋಥಿಕ್ ಶೈಲಿಗಳ ಸಮನ್ವಯವಾಗಿದೆ. ಗುಲಾಬಿ ಅಮೃತಶಿಲೆಯ ಗುಮ್ಮಟಗಳು ಮತ್ತು ಕಲ್ಯಾಣ ಮಂಟಪದ ಬಣ್ಣದ ಗಾಜಿನ ಛಾವಣಿ ವಿಶೇಷ ಆಕರ್ಷಣೆಯಾಗಿವೆ.',
          hi: 'हेनरी इरविन द्वारा स्थानीय शिल्पकारों के सहयोग से निर्मित यह महल हिंदू, मुगल, राजपूत और गोथिक शैलियों का सुंदर मिश्रण है। इसके गुलाबी संगमरमर के गुंबद और कल्याण मंडप की रंगीन काँच की छत दर्शनीय हैं।',
        },
        imageKey: 'mysore-palace',
        imageCaption: 'Amba Vilas Palace facade and ceremonial domes in Mysuru.',
      },
      {
        number: 4,
        label: { en: 'Chapter 4 · Important Historical Events', kn: 'ಅಧ್ಯಾಯ 4 · ಪ್ರಮುಖ ಐತಿಹಾಸಿಕ ಘಟನೆಗಳು', hi: 'अध्याय 4 · प्रमुख ऐतिहासिक घटनाएँ' },
        title: {
          en: 'Four Centuries of Royal Dasara Continuity',
          kn: 'ನಾಲ್ಕು ಶತಮಾನಗಳ ನಾಡಹಬ್ಬ ದಸರಾ ಪರಂಪರೆ',
          hi: 'चार शताब्दियों की मैसूर दशहरा परंपरा',
        },
        body: {
          en: 'Continuing the Vijayanagara Mahanavami tradition initiated in Mysore by Raja Wodeyar I in 1610, the palace courtyard hosts the grand Vijayadashami Jamboo Savari procession. During Dasara, tens of thousands of incandescent bulbs trace every arch and dome against the evening sky.',
          kn: '1610ರಲ್ಲಿ ರಾಜ ಒಡೆಯರು ಆರಂಭಿಸಿದ ದಸರಾ ಆಚರಣೆಯು ಇಂದಿಗೂ ಅರಮನೆಯ ಆವರಣದಿಂದ ಜಂಬೂಸವಾರಿಯೊಂದಿಗೆ ಮುಂದುವರಿಯುತ್ತದೆ. ಸಾವಿರಾರು ದೀಪಗಳ ಬೆಳಕಿನಲ್ಲಿ ಅರಮನೆ ಕಂಗೊಳಿಸುತ್ತದೆ.',
          hi: '1610 में राजा वोडेयार प्रथम द्वारा प्रारंभ की गई दशहरा परंपरा आज भी विजयादशमी के जंबो सवारी जुलूस और हजारों दीपों की रोशनी के साथ महल के प्रांगण में जीवंत है।',
        },
        imageKey: 'mysuru-dasara',
        imageCaption: 'Festive heritage during Mysuru Dasara.',
      },
      {
        number: 5,
        label: { en: 'Chapter 5 · Cultural Significance', kn: 'ಅಧ್ಯಾಯ 5 · ಸಾಂಸ್ಕೃತಿಕ ಮಹತ್ವ', hi: 'अध्याय 5 · सांस्कृतिक महत्व' },
        title: {
          en: 'Mysore Silk, Gesso Paintings & Culinary Heritage',
          kn: 'ಮೈಸೂರು ರೇಷ್ಮೆ, ಚಿತ್ರಕಲೆ ಮತ್ತು ಪಾಕ ಪರಂಪರೆ',
          hi: 'मैसूर रेशम, पारंपरिक चित्रकला और पाक विरासत',
        },
        body: {
          en: 'Palace patronage nurtured an entire ecosystem of GI-recognized Karnataka arts: delicate gold-leaf Mysore Paintings, pure mulberry Mysore Silk woven since 1912, sandalwood and rosewood inlay, and the famous ghee-rich sweet Mysore Pak born in the royal kitchens.',
          kn: 'ಅರಮನೆಯ ಪೋಷಣೆಯಲ್ಲಿ ಮೈಸೂರು ಚಿತ್ರಕಲೆ, 1912ರಿಂದ ನೇಯಲಾಗುತ್ತಿರುವ ಶುದ್ಧ ಮೈಸೂರು ರೇಷ್ಮೆ, ಶ್ರೀಗಂಧದ ಕೆತ್ತನೆ ಮತ್ತು ರಾಜಮನೆತನದ ಅಡುಗೆಮನೆಯಲ್ಲಿ ಹುಟ್ಟಿದ ಮೈಸೂರು ಪಾಕ್ ವಿಶ್ವಪ್ರಸಿದ್ಧವಾದವು.',
          hi: 'राजसी संरक्षण में स्वर्ण-पत्र वाली मैसूर चित्रकला, 1912 से प्रसिद्ध मैसूर रेशम, चंदन-शीशम की जड़ाई और शाही रसोई से जन्मा मैसूर पाक वैश्विक पहचान बन गए।',
        },
        imageKey: 'mysore-silk',
        imageCaption: 'Traditional handloom craftsmanship of Mysore Silk.',
      },
      {
        number: 6,
        label: { en: 'Chapter 6 · Heritage Today', kn: 'ಅಧ್ಯಾಯ 6 · ಇಂದಿನ ಪರಂಪರೆ', hi: 'अध्याय 6 · आज की विरासत' },
        title: {
          en: 'Karnataka’s Cultural Capital Welcomes Millions',
          kn: 'ಕರ್ನಾಟಕದ ಸಾಂಸ್ಕೃತಿಕ ರಾಜಧಾನಿಯ ಜೀವಂತ ವೈಭವ',
          hi: 'कर्नाटक की सांस्कृतिक राजधानी का जीवंत गौरव',
        },
        body: {
          en: 'Today, Mysuru Palace is one of India’s most visited heritage monuments, illuminated every Sunday evening and on public holidays. Paired with nearby Chamundi Hill, Somanathapura, and Devaraja Market, it anchors southern Karnataka’s living cultural trail.',
          kn: 'ಇಂದು ಪ್ರತಿ ಭಾನುವಾರ ಮತ್ತು ಹಬ್ಬಗಳ ಸಂಜೆ ವಿದ್ಯುತ್ ದೀಪಗಳಿಂದ ಬೆಳಗುವ ಮೈಸೂರು ಅರಮನೆ, ಚಾಮುಂಡಿ ಬೆಟ್ಟ ಮತ್ತು ಸೋಮನಾಥಪುರದೊಂದಿಗೆ ದಕ್ಷಿಣ ಕರ್ನಾಟಕದ ಪ್ರಮುಖ ಸಾಂಸ್ಕೃತಿಕ ಪ್ರವಾಸ ಕೇಂದ್ರವಾಗಿದೆ.',
          hi: 'आज हर रविवार और उत्सव की संध्या को जगमगाता मैसूर पैलेस, चामुंडी हिल और सोमनाथपुर के साथ दक्षिण कर्नाटक के प्रमुख सांस्कृतिक परिपथ का केंद्र है।',
        },
      },
    ],
    relatedDistrictIds: ['mandya', 'chamarajanagar', 'hassan'],
    relatedStorySlugs: ['belur-halebidu-hoysala', 'hampi-vijayanagara'],
  },
  {
    slug: 'belur-halebidu-hoysala',
    districtId: 'hassan',
    districtName: 'Hassan',
    eraId: 'hoysalas',
    eraLabel: 'Hoysala Empire (c. 1026 – 1343 CE)',
    categoryTag: 'temple',
    coverImageKey: 'belur-hoysala',
    galleryImageKeys: ['belur-hoysala', 'halebidu-temple', 'somnathpur-temple'],
    readingMinutes: 5,
    title: {
      en: 'Belur & Halebidu: Soapstone Poetry of the Hoysalas',
      kn: 'ಬೇಲೂರು ಮತ್ತು ಹಳೇಬೀಡು: ಹೊಯ್ಸಳ ಶಿಲ್ಪಕಾವ್ಯ',
      hi: 'बेलूर और हलेबीडु: होयसल शिल्पकाव्य',
    },
    subtitle: {
      en: 'Signed bracket sculptures, stellate shrines, and UNESCO World Heritage stonework',
      kn: 'ಶಿಲ್ಪಿಗಳ ಸಹಿ ಹೊಂದಿರುವ ಮದನಿಕಾ ಶಿಲ್ಪಗಳು ಮತ್ತು ನಕ್ಷತ್ರಾಕಾರದ ದೇಗುಲಗಳು',
      hi: 'हस्ताक्षरित मदनिका शिल्प, ताराकार मंदिर और यूनेस्को विश्व धरोहर स्थापत्य',
    },
    summary: {
      en: 'Explore how Hoysala sculptors transformed chloritic schist into intricate dance postures, celestial brackets, and narrative temple walls across Belur and Halebidu in Hassan district.',
      kn: 'ಹಾಸನ ಜಿಲ್ಲೆಯ ಬೇಲೂರು ಮತ್ತು ಹಳೇಬೀಡಿನಲ್ಲಿ ಹೊಯ್ಸಳ ಶಿಲ್ಪಿಗಳು ಬಳಪದ ಕಲ್ಲಿನಲ್ಲಿ ಅರಳಿಸಿದ ನೃತ್ಯ ಭಂಗಿಗಳು, ಮದನಿಕೆಯರು ಮತ್ತು ಪುರಾಣ ಕಥನಗಳ ಪಯಣ.',
      hi: 'जानिए कैसे होयसल शिल्पियों ने हासन जिले के बेलूर और हलेबीडु में क्लोराइट शिस्ट पत्थर को जीवंत नृत्य और पौराणिक कथाओं में ढाला।',
    },
    historicalFramingNote:
      'Grounded in Hoysala temple epigraphy (Belur consecration 1117 CE; Halebidu 12th century) and the 2023 UNESCO Sacred Ensembles of the Hoysalas inscription.',
    chapters: [
      {
        number: 1,
        label: { en: 'Chapter 1 · Origins', kn: 'ಅಧ್ಯಾಯ 1 · ಉಗಮ', hi: 'अध्याय 1 · उद्गम' },
        title: {
          en: 'From Malnad Foothills to Sacred Capitals',
          kn: 'ಮಲೆನಾಡಿನ ತಪ್ಪಲಿನಿಂದ ಪವಿತ್ರ ರಾಜಧಾನಿಗಳಿಗೆ',
          hi: 'मलनाड की पहाड़ियों से कला की राजधानियों तक',
        },
        body: {
          en: 'Emerging from the forested Western Ghats around Sosevur, the Hoysalas chose fertile Hassan plateaus—first Belur (Velapura) and then Dwarasamudra (Halebidu)—as royal capitals where military vigor met extraordinary artistic refinement.',
          kn: 'ಸೊಸೆವೂರಿನ ಮಲೆನಾಡು ಪ್ರದೇಶದಿಂದ ಉದಯಿಸಿದ ಹೊಯ್ಸಳರು ಹಾಸನದ ಫಲವತ್ತಾದ ಪ್ರದೇಶವಾದ ಬೇಲೂರು ಮತ್ತು ದ್ವಾರಸಮುದ್ರ (ಹಳೇಬೀಡು)ಗಳನ್ನು ತಮ್ಮ ರಾಜಧಾನಿಗಳಾಗಿ ಆಯ್ಕೆ ಮಾಡಿಕೊಂಡರು.',
          hi: 'पश्चिमी घाट के मलनाड क्षेत्र से उभरे होयसलों ने बेलूर और द्वारसमुद्र (हलेबीडु) को अपनी राजधानियों के रूप में विकसित किया।',
        },
      },
      {
        number: 2,
        label: { en: 'Chapter 2 · Historical Background', kn: 'ಅಧ್ಯಾಯ 2 · ಐತಿಹಾಸಿಕ ಹಿನ್ನೆಲೆ', hi: 'अध्याय 2 · ऐतिहासिक पृष्ठभूमि' },
        title: {
          en: 'King Vishnuvardhana’s 1117 CE Commission',
          kn: 'ವಿಷ್ಣುವರ್ಧನನ 1117ರ ಭವ್ಯ ಸಂಕಲ್ಪ',
          hi: 'राजा विष्णुवर्धन का 1117 ईस्वी का संकल्प',
        },
        body: {
          en: 'To celebrate his decisive victory at Talakadu and honor Lord Chennakeshava, King Vishnuvardhana commissioned the Belur temple in 1117 CE. Over generations, royal patrons, queens like Shantala Devi, and wealthy merchant guilds funded decades of uninterrupted carving across Belur and Halebidu.',
          kn: 'ತಲಕಾಡು ವಿಜಯದ ಸ್ಮರಣಾರ್ಥ ರಾಜ ವಿಷ್ಣುವರ್ಧನ 1117ರಲ್ಲಿ ಬೇಲೂರಿನ ಚೆನ್ನಕೇಶವ ದೇವಾಲಯವನ್ನು ನಿರ್ಮಿಸಿದನು. ರಾಣಿ ಶಾಂತಲಾದೇವಿ ಹಾಗೂ ವರ್ತಕ ಶ್ರೇಣಿಗಳ ಪ್ರೋತ್ಸಾಹದಿಂದ ದಶಕಗಳ ಕಾಲ ಶಿಲ್ಪಕಲೆ ಮುಂದುವರಿಯಿತು.',
          hi: 'तलकाडु विजय के उपलक्ष्य में राजा विष्णुवर्धन ने 1117 ईस्वी में बेलूर के चेन्नकेशव मंदिर का निर्माण कराया। रानी शांतला देवी और व्यापारिक श्रेणियों के संरक्षण से यह कला पीढ़ियों तक फली-फूली।',
        },
      },
      {
        number: 3,
        label: { en: 'Chapter 3 · Architecture', kn: 'ಅಧ್ಯಾಯ 3 · ವಾಸ್ತುಶಿಲ್ಪ', hi: 'अध्याय 3 · वास्तुकला' },
        title: {
          en: 'Chloritic Schist, Star Platforms & Madanika Brackets',
          kn: 'ಬಳಪದ ಕಲ್ಲು, ನಕ್ಷತ್ರ ಜಗತಿ ಮತ್ತು ಮದನಿಕಾ ಶಿಲ್ಪಗಳು',
          hi: 'क्लोराइट शिस्ट, ताराकार चबूतरा और मदनिका शिल्प',
        },
        body: {
          en: 'Hoysala craftsmen quarried soft soapstone (chloritic schist) that hardened with time, allowing jewelry-like undercutting impossible in coarse granite. Both temples rest on elevated star-shaped jagati platforms inviting clockwise circumambulation past rhythmic horizontal bands of elephants, horses, floral scrolls, and scenes from the Ramayana, Mahabharata, and Bhagavata.',
          kn: 'ಹೊಯ್ಸಳರು ಬಳಸಿದ ಮೃದು ಬಳಪದ ಕಲ್ಲು ಸೂಕ್ಷ್ಮ ಆಭರಣಗಳಂತಹ ಕೆತ್ತನೆಗೆ ಅವಕಾಶ ನೀಡಿತು. ನಕ್ಷತ್ರಾಕಾರದ ಜಗತಿಯ ಸುತ್ತ ಆನೆ, ಕುದುರೆ, ಬಳ್ಳಿ ಮತ್ತು ರಾಮಾಯಣ-ಮಹಾಭಾರತದ ಪಟ್ಟಿಕೆಗಳು ಅಂದವಾಗಿ ಮೂಡಿವೆ.',
          hi: 'होयसल शिल्पियों ने मुलायम क्लोराइट शिस्ट पत्थर का उपयोग किया, जो समय के साथ कठोर हो जाता है। ताराकार मंच के चारों ओर हाथियों, अश्वारोहियों और महाकाव्यों की अद्भुत पट्टिकाएँ उत्कीर्ण हैं।',
        },
        imageKey: 'halebidu-temple',
        imageCaption: 'Intricately carved exterior friezes of the Hoysaleswara Temple at Halebidu.',
      },
      {
        number: 4,
        label: { en: 'Chapter 4 · Important Historical Events', kn: 'ಅಧ್ಯಾಯ 4 · ಪ್ರಮುಖ ಐತಿಹಾಸಿಕ ಘಟನೆಗಳು', hi: 'अध्याय 4 · प्रमुख ऐतिहासिक घटनाएँ' },
        title: {
          en: 'Master Sculptors Who Signed Their Stone',
          kn: 'ತಮ್ಮ ಹೆಸರನ್ನು ಕಲ್ಲಿನಲ್ಲಿ ಕೆತ್ತಿದ ಮಹಾಶಿಲ್ಪಿಗಳು',
          hi: 'पत्थर पर हस्ताक्षर करने वाले महाशिल्पी',
        },
        body: {
          en: 'Unlike most medieval Indian temples where artisans remained anonymous, Hoysala pedestals preserve signatures of master carvers—Dasoja, Chavana, Jakana-era guild masters, and Mallitamma—revealing a proud studio culture with friendly artistic rivalries and regional titles.',
          kn: 'ಭಾರತದ ಅನೇಕ ಪ್ರಾಚೀನ ದೇಗುಲಗಳಿಗಿಂತ ಭಿನ್ನವಾಗಿ, ಬೇಲೂರು-ಹಳೇಬೀಡಿನ ಶಿಲ್ಪಪೀಠಗಳಲ್ಲಿ ದಾಸೋಜ, ಚಾವಣ ಮತ್ತು ಮಲ್ಲಿತಮ್ಮನಂತಹ ಮಹಾಶಿಲ್ಪಿಗಳ ಹೆಸರುಗಳು ಸ್ಪಷ್ಟವಾಗಿ ದಾಖಲಾಗಿವೆ.',
          hi: 'अधिकांश मध्यकालीन मंदिरों के विपरीत, बेलूर और हलेबीडु में दासोर्जा, चावण और मल्लितम्मा जैसे अनेक शिल्पकारों ने अपनी कलाकृतियों पर गर्व से अपने नाम उत्कीर्ण किए हैं।',
        },
      },
      {
        number: 5,
        label: { en: 'Chapter 5 · Cultural Significance', kn: 'ಅಧ್ಯಾಯ 5 · ಸಾಂಸ್ಕೃತಿಕ ಮಹತ್ವ', hi: 'अध्याय 5 · सांस्कृतिक महत्व' },
        title: {
          en: 'Dance, Music & Iconography Frozen in Stone',
          kn: 'ಕಲ್ಲಿನಲ್ಲಿ ಚಿರಂತನವಾದ ನೃತ್ಯ ಮತ್ತು ಸಂಗೀತ',
          hi: 'पत्थर में जीवंत नृत्य और संगीत की विरासत',
        },
        body: {
          en: 'Belur’s iconic madanika figures—including Darpana Sundari gazing into a mirror and the drummer dancers—serve as an encyclopedia of 12th-century classical Indian dance mudras, hairstyles, ornaments, and percussion instruments.',
          kn: 'ದರ್ಪಣ ಸುಂದರಿ, ಭಸ್ಮ ಮೋಹಿನಿ ಮತ್ತು ನೃತ್ಯಗಾರ್ತಿಯರ ಮದನಿಕಾ ಶಿಲ್ಪಗಳು 12ನೇ ಶತಮಾನದ ಶಾಸ್ತ್ರೀಯ ನೃತ್ಯ, ವಾದ್ಯಗಳು ಮತ್ತು ವೇಷಭೂಷಣಗಳ ಜೀವಂತ ವಿಶ್ವಕೋಶವಾಗಿವೆ.',
          hi: 'बेलूर की दर्पण सुंदरी जैसी मदनिका मूर्तियाँ 12वीं सदी के शास्त्रीय नृत्य, वेशभूषा, आभूषण और वाद्य यंत्रों का जीवंत विश्वकोश हैं।',
        },
      },
      {
        number: 6,
        label: { en: 'Chapter 6 · Heritage Today', kn: 'ಅಧ್ಯಾಯ 6 · ಇಂದಿನ ಪರಂಪರೆ', hi: 'अध्याय 6 · आज की विरासत' },
        title: {
          en: 'UNESCO World Heritage Recognition (2023)',
          kn: '2023ರ ಯುನೆಸ್ಕೋ ವಿಶ್ವ ಪರಂಪರೆಯ ಗೌರವ',
          hi: '2023 का यूनेस्को विश्व धरोहर सम्मान',
        },
        body: {
          en: 'In September 2023, the Sacred Ensembles of the Hoysalas—uniting Belur, Halebidu, and Somanathapura—received UNESCO World Heritage status. Belur’s Chennakeshava Temple continues daily worship after more than nine centuries, welcoming pilgrims, art historians, and travelers alike.',
          kn: 'ಸೆಪ್ಟೆಂಬರ್ 2023ರಲ್ಲಿ ಬೇಲೂರು, ಹಳೇಬೀಡು ಮತ್ತು ಸೋಮನಾಥಪುರ ದೇವಾಲಯಗಳು ಯುನೆಸ್ಕೋ ವಿಶ್ವ ಪರಂಪರೆಯ ಗೌರವ ಪಡೆದವು. ಒಂಬತ್ತು ಶತಮಾನಗಳ ಬಳಿಕವೂ ಬೇಲೂರಿನಲ್ಲಿ ನಿತ್ಯ ಪೂಜೆ ನೆರವೇರುತ್ತಿದೆ.',
          hi: 'सितंबर 2023 में बेलूर, हलेबीडु और सोमनाथपुर के होयसल मंदिरों को यूनेस्को विश्व धरोहर सूची में शामिल किया गया। नौ सदियों के बाद भी बेलूर में नियमित पूजा-अर्चना जारी है।',
        },
        imageKey: 'somnathpur-temple',
        imageCaption: 'Sister UNESCO Hoysala shrine: Chennakeshava Temple at Somanathapura.',
      },
    ],
    relatedDistrictIds: ['mysuru', 'chikkamagaluru', 'mandya'],
    relatedStorySlugs: ['mysuru-palace', 'badami-pattadakal-aihole'],
  },
  {
    slug: 'badami-pattadakal-aihole',
    districtId: 'bagalkot',
    districtName: 'Bagalkot',
    eraId: 'badami-chalukyas',
    eraLabel: 'Badami Chalukyas (543 – 753 CE)',
    categoryTag: 'temple',
    coverImageKey: 'pattadakal',
    galleryImageKeys: ['pattadakal', 'badami-caves', 'aihole-durga'],
    readingMinutes: 5,
    title: {
      en: 'Badami, Aihole & Pattadakal: The Chalukya Architectural Triangle',
      kn: 'ಬಾದಾಮಿ, ಐಹೊಳೆ ಮತ್ತು ಪಟ್ಟದಕಲ್ಲು: ಚಾಲುಕ್ಯ ಶಿಲ್ಪ ತ್ರಿಕೋನ',
      hi: 'बादामी, ऐहोल और पट्टदकल: चालुक्य वास्तु त्रिकोण',
    },
    subtitle: {
      en: 'How Bagalkot’s red sandstone cliffs invented India’s temple architecture dialogue',
      kn: 'ಬಾಗಲಕೋಟೆಯ ಕೆಂಪು ಮರಳುಗಲ್ಲುಗಳಲ್ಲಿ ಅರಳಿದ ಭಾರತೀಯ ದೇವಾಲಯ ವಾಸ್ತುಶಿಲ್ಪದ ಪ್ರಯೋಗಶಾಲೆ',
      hi: 'जहाँ बागलकोट की लाल बलुआ पहाड़ियों में भारतीय मंदिर वास्तुकला का अनूठा प्रयोग हुआ',
    },
    summary: {
      en: 'Journey across the Malaprabha valley through Badami’s 6th-century rock-cut caves, Aihole’s experimental stone shrines, and Pattadakal’s UNESCO World Heritage coronation temples.',
      kn: 'ಮಲಪ್ರಭಾ ಕಣಿವೆಯ ಬಾದಾಮಿ ಗುಹಾಂತರ ದೇವಾಲಯಗಳು, ಐಹೊಳೆಯ ಪ್ರಯೋಗಾತ್ಮಕ ದೇಗುಲಗಳು ಮತ್ತು ಪಟ್ಟದಕಲ್ಲಿನ ಯುನೆಸ್ಕೋ ಪಟ್ಟಾಭಿಷೇಕ ದೇವಾಲಯಗಳ ಕಥೆ.',
      hi: 'मलप्रभा घाटी की बादामी गुफाओं, ऐहोल के प्रयोगशील मंदिरों और पट्टदकल के यूनेस्को राज्याभिषेक मंदिरों की ऐतिहासिक यात्रा।',
    },
    historicalFramingNote:
      'Based on documented 6th–8th century Early Chalukya inscriptions (Badami 543 CE & 578 CE; Aihole 634 CE; Pattadakal 8th century) and UNESCO World Heritage dossiers.',
    chapters: [
      {
        number: 1,
        label: { en: 'Chapter 1 · Origins', kn: 'ಅಧ್ಯಾಯ 1 · ಉಗಮ', hi: 'अध्याय 1 · उद्गम' },
        title: {
          en: 'Sandstone Cliffs & the Malaprabha River Bend',
          kn: 'ಮರಳುಗಲ್ಲು ಬಂಡೆಗಳು ಮತ್ತು ಮಲಪ್ರಭಾ ನದಿಯ ತಿರುವು',
          hi: 'बलुआ पत्थर की चट्टानें और मलप्रभा नदी',
        },
        body: {
          en: 'In 543 CE, Pulakeshin I chose the dramatic red sandstone gorge of Vatapi (Badami) as his citadel. Together with the ancient guild town of Aihole and the ceremonial riverbank of Pattadakal, this compact Bagalkot triangle offered abundant warm sandstone ideal for carving bold relief sculptures.',
          kn: '543ರಲ್ಲಿ ಒಂದನೇ ಪುಲಿಕೇಶಿ ಬಾದಾಮಿಯ ಕೆಂಪು ಮರಳುಗಲ್ಲಿನ ಕಣಿವೆಯನ್ನು ತನ್ನ ರಾಜಧಾನಿಯಾಗಿ ಆಯ್ಕೆ ಮಾಡಿಕೊಂಡನು. ಐಹೊಳೆ ಮತ್ತು ಪಟ್ಟದಕಲ್ಲುಗಳೊಂದಿಗೆ ಈ ತ್ರಿಕೋನವು ಚಾಲುಕ್ಯರ ಕಲಾ ಕೇಂದ್ರವಾಯಿತು.',
          hi: '543 ईस्वी में पुलकेशिन प्रथम ने वातापी (बादामी) की लाल बलुआ पहाड़ियों को अपनी राजधानी बनाया। ऐहोल और पट्टदकल के साथ यह क्षेत्र चालुक्य कला की प्रयोगशाला बना।',
        },
      },
      {
        number: 2,
        label: { en: 'Chapter 2 · Historical Background', kn: 'ಅಧ್ಯಾಯ 2 · ಐತಿಹಾಸಿಕ ಹಿನ್ನೆಲೆ', hi: 'अध्याय 2 · ऐतिहासिक पृष्ठभूमि' },
        title: {
          en: 'Imperial Ambition & Religious Pluralism',
          kn: 'ಸಾಮ್ರಾಜ್ಯದ ವಿಸ್ತರಣೆ ಮತ್ತು ಸರ್ವಧರ್ಮ ಸಮನ್ವಯ',
          hi: 'साम्राज्य विस्तार और धार्मिक सहिष्णुता',
        },
        body: {
          en: 'Under Mangalesha, Pulakeshin II, and Vikramaditya II, the Early Chalukyas connected northern and southern Indian kingdoms through diplomacy, scholarship, and war. Their own royal rock-cut caves at Badami dedicate shrines side by side to Shiva, Vishnu, and Jain Tirthankaras.',
          kn: 'ಮಂಗಳೇಶ, ಇಮ್ಮಡಿ ಪುಲಿಕೇಶಿ ಮತ್ತು ಇಮ್ಮಡಿ ವಿಕ್ರಮಾದಿತ್ಯರ ಆಳ್ವಿಕೆಯಲ್ಲಿ ಚಾಲುಕ್ಯರು ಉತ್ತರ ಮತ್ತು ದಕ್ಷಿಣ ಭಾರತದ ನಡುವೆ ಸಾಂಸ್ಕೃತಿಕ ಸೇತುವೆಯಾದರು. ಬಾದಾಮಿ ಗುಹೆಗಳಲ್ಲಿ ಶೈವ, ವೈಷ್ಣವ ಮತ್ತು ಜೈನ ಧರ್ಮಗಳ ಸಹಬಾಳ್ವೆ ಕಾಣುತ್ತದೆ.',
          hi: 'मंगलेश, पुलकेशिन द्वितीय और विक्रमादित्य द्वितीय के शासन में चालुक्यों ने उत्तर और दक्षिण भारत के बीच सांस्कृतिक सेतु बनाया। बादामी की गुफाओं में शैव, वैष्णव और जैन परंपराएँ एक साथ विराजमान हैं।',
        },
      },
      {
        number: 3,
        label: { en: 'Chapter 3 · Architecture', kn: 'ಅಧ್ಯಾಯ 3 · ವಾಸ್ತುಶಿಲ್ಪ', hi: 'अध्याय 3 · वास्तुकला' },
        title: {
          en: 'Nagara Meets Dravida Across Three Landmark Sites',
          kn: 'ನಾಗರ ಮತ್ತು ದ್ರಾವಿಡ ಶೈಲಿಗಳ ಅದ್ಭುತ ಸಮ್ಮಿಲನ',
          hi: 'नागर और द्रविड़ शैलियों का अद्भुत संगम',
        },
        body: {
          en: 'At Badami, four rock-cut caves feature monumental carvings such as the 18-armed Nataraja and colossal Trivikrama. At Aihole, over a hundred temples experiment with flat roofs, stepped tiers, and the famous apsidal colonnade of the Durga Temple. At Pattadakal, architects set curvilinear northern Nagara towers directly beside pyramidal southern Dravida shikharas.',
          kn: 'ಬಾದಾಮಿಯ ನಾಲ್ಕು ಗುಹೆಗಳಲ್ಲಿ ನಟರಾಜ ಮತ್ತು ತ್ರಿವಿಕ್ರಮ ಶಿಲ್ಪಗಳು ಕಂಗೊಳಿಸುತ್ತವೆ. ಐಹೊಳೆಯ ದುರ್ಗಾ ದೇವಾಲಯದ ಅಂಡಾಕಾರದ ರಚನೆ ಮತ್ತು ಪಟ್ಟದಕಲ್ಲಿನ ನಾಗರ-ದ್ರಾವಿಡ ಶೈಲಿಯ ದೇವಾಲಯಗಳು ವಾಸ್ತುಶಿಲ್ಪದ ಅದ್ಭುತಗಳಾಗಿವೆ.',
          hi: 'बादामी की गुफाओं में अठारह भुजाओं वाले नटराज और त्रिविक्रम के विशाल शिल्प हैं। ऐहोल का अर्धवृत्ताकार दुर्गा मंदिर और पट्टदकल के नागर-द्रविड़ मंदिर भारतीय वास्तुकला के मील के पत्थर हैं।',
        },
        imageKey: 'badami-caves',
        imageCaption: 'Red sandstone rock-cut cave temples carved into the Badami cliffside.',
      },
      {
        number: 4,
        label: { en: 'Chapter 4 · Important Historical Events', kn: 'ಅಧ್ಯಾಯ 4 · ಪ್ರಮುಖ ಐತಿಹಾಸಿಕ ಘಟನೆಗಳು', hi: 'अध्याय 4 · प्रमुख ऐतिहासिक घटनाएँ' },
        title: {
          en: 'Queen Lokamahadevi & the Coronation of Kings',
          kn: 'ರಾಣಿ ಲೋಕಮಹಾದೇವಿ ಮತ್ತು ಪಟ್ಟದಕಲ್ಲಿನ ಪಟ್ಟಾಭಿಷೇಕ',
          hi: 'रानी लोकमहादेवी और पट्टदकल का राज्याभिषेक',
        },
        body: {
          en: 'Pattadakal ("Red Stone of the Crown") was reserved for royal coronations. Around 740 CE, Queen Lokamahadevi built the Virupaksha Temple to celebrate Vikramaditya II’s victories in Kanchipuram, engaging master sculptor Gunda—whose inscription honors his mastery of southern temple craft.',
          kn: 'ರಾಜರ ಪಟ್ಟಾಭಿಷೇಕ ನಡೆಯುತ್ತಿದ್ದ ಪಟ್ಟದಕಲ್ಲಿನಲ್ಲಿ ಸುಮಾರು 740ರಲ್ಲಿ ರಾಣಿ ಲೋಕಮಹಾದೇವಿ ವಿರೂಪಾಕ್ಷ ದೇವಾಲಯವನ್ನು ನಿರ್ಮಿಸಿದಳು. ಶಿಲ್ಪಿ ಗುಂಡನ ಕೊಡುಗೆ ಇಲ್ಲಿನ ಶಾಸನಗಳಲ್ಲಿ ಉಲ್ಲೇಖವಾಗಿದೆ.',
          hi: 'राज्याभिषेक की पावन भूमि पट्टदकल में लगभग 740 ईस्वी में रानी लोकमहादेवी ने विरुपाक्ष मंदिर का निर्माण कराया, जहाँ मुख्य शिल्पी गुंड की कला का उल्लेख शिलालेखों में मिलता है।',
        },
      },
      {
        number: 5,
        label: { en: 'Chapter 5 · Cultural Significance', kn: 'ಅಧ್ಯಾಯ 5 · ಸಾಂಸ್ಕೃತಿಕ ಮಹತ್ವ', hi: 'अध्याय 5 · सांस्कृतिक महत्व' },
        title: {
          en: 'Blueprint for Later Deccan & Rashtrakuta Art',
          kn: 'ದಕ್ಷಿಣ ಭಾರತದ ಮುಂದಿನ ಶಿಲ್ಪಕಲೆಗೆ ದಾರಿದೀಪ',
          hi: 'दक्कन और दक्षिण भारतीय कला की आधारशिला',
        },
        body: {
          en: 'The sculptural vocabulary refined in Bagalkot directly inspired the Rashtrakutas, the Western Chalukyas of Kalyani, and even the monolithic Kailasa temple at Ellora. Today, the Pattadakal Dance Festival celebrates classical Indian dance against these 8th-century stone silhouettes.',
          kn: 'ಬಾಗಲಕೋಟೆಯ ಈ ಶಿಲ್ಪ ಶೈಲಿಯು ರಾಷ್ಟ್ರಕೂಟರು, ಕಲ್ಯಾಣಿ ಚಾಲುಕ್ಯರು ಮತ್ತು ಎಲ್ಲೋರಾದ ಕೈಲಾಸ ದೇವಾಲಯಕ್ಕೆ ನೇರ ಪ್ರೇರಣೆಯಾಯಿತು. ವಾರ್ಷಿಕ ಪಟ್ಟದಕಲ್ಲು ನೃತ್ಯೋತ್ಸವ ಈ ಪರಂಪರೆಯನ್ನು ಸಂಭ್ರಮಿಸುತ್ತದೆ.',
          hi: 'बागलकोट में विकसित इस वास्तुशैली ने राष्ट्रकूटों, कल्याणी चालुक्यों और एलोरा के कैलाश मंदिर को प्रेरित किया। आज भी पट्टदकल नृत्य उत्सव इस विरासत को जीवंत रखता है।',
        },
        imageKey: 'aihole-durga',
        imageCaption: 'Iconic apsidal Durga Temple at Aihole, Bagalkot.',
      },
      {
        number: 6,
        label: { en: 'Chapter 6 · Heritage Today', kn: 'ಅಧ್ಯಾಯ 6 · ಇಂದಿನ ಪರಂಪರೆ', hi: 'अध्याय 6 · आज की विरासत' },
        title: {
          en: 'Preserving North Karnataka’s Sandstone Corridor',
          kn: 'ಉತ್ತರ ಕರ್ನಾಟಕದ ಮರಳುಗಲ್ಲು ಪರಂಪರೆಯ ಸಂರಕ್ಷಣೆ',
          hi: 'उत्तर कर्नाटक के बलुआ विरासत परिपथ का संरक्षण',
        },
        body: {
          en: 'Inscribed on the UNESCO World Heritage List in 1987, Pattadakal forms a seamless one- or two-day heritage trail with Badami, Aihole, and nearby Ilkal handloom weaving centers—connecting ancient architecture with living northern Karnataka crafts.',
          kn: '1987ರಲ್ಲಿ ಯುನೆಸ್ಕೋ ಮಾನ್ಯತೆ ಪಡೆದ ಪಟ್ಟದಕಲ್ಲು ಇಂದು ಬಾದಾಮಿ, ಐಹೊಳೆ ಮತ್ತು ಇಳಕಲ್ ಸೀರೆ ನೇಯ್ಗೆ ಕೇಂದ್ರಗಳೊಂದಿಗೆ ಉತ್ತರ ಕರ್ನಾಟಕದ ಅತ್ಯುತ್ತಮ ಸಾಂಸ್ಕೃತಿಕ ಪ್ರವಾಸ ಮಾರ್ಗವಾಗಿದೆ.',
          hi: '1987 में यूनेस्को विश्व धरोहर घोषित पट्टदकल आज बादामी, ऐहोल और इलकल हथकरघा बुनाई केंद्रों के साथ उत्तर कर्नाटक की अविस्मरणीय सांस्कृतिक यात्रा बनाता है।',
        },
      },
    ],
    relatedDistrictIds: ['vijayapura', 'gadag', 'koppal'],
    relatedStorySlugs: ['gol-gumbaz-vijayapura', 'hampi-vijayanagara'],
  },
  {
    slug: 'gol-gumbaz-vijayapura',
    districtId: 'vijayapura',
    districtName: 'Vijayapura',
    eraId: 'vijayanagara-empire',
    eraLabel: 'Adil Shahi Deccan Era (1490 – 1686 CE)',
    categoryTag: 'monument',
    coverImageKey: 'gol-gumbaz',
    galleryImageKeys: ['gol-gumbaz', 'ibrahim-rauza'],
    readingMinutes: 4,
    title: {
      en: 'Gol Gumbaz: Acoustic Marvel of the Deccan',
      kn: 'ಗೋಲ್ ಗುಂಬಜ್: ದಕ್ಕನ್ ಪ್ರಸ್ಥಭೂಮಿಯ ಶಬ್ದ ವಿಸ್ಮಯ',
      hi: 'गोल गुंबज: दक्कन का ध्वनि और स्थापत्य चमत्कार',
    },
    subtitle: {
      en: 'Interlocking pendentives, a whispering gallery, and Adil Shahi urban craft in Vijayapura',
      kn: 'ವಿಜಯಪುರದ ಪಿಸುಗುಡುವ ಗ್ಯಾಲರಿ ಮತ್ತು ಆದಿಲ್ ಶಾಹಿ ವಾಸ್ತುಶಿಲ್ಪದ ವೈಭವ',
      hi: 'विजयपुरा की फुसफुसाती दीर्घा और आदिल शाही वास्तुकला की भव्यता',
    },
    summary: {
      en: 'Step beneath one of the largest masonry domes in the pre-modern world to understand the geometry, acoustics, and Indo-Islamic artistry of Vijayapura’s Gol Gumbaz and Ibrahim Rauza.',
      kn: 'ವಿಶ್ವದ ಬೃಹತ್ ಗುಮ್ಮಟಗಳಲ್ಲಿ ಒಂದಾದ ವಿಜಯಪುರದ ಗೋಲ್ ಗುಂಬಜ್‌ನ ರಚನೆ, ಪ್ರತಿಧ್ವನಿ ವಿಜ್ಞಾನ ಮತ್ತು ಇಬ್ರಾಹಿಂ ರೋಜಾದ ಸೌಂದರ್ಯವನ್ನು ತಿಳಿಯಿರಿ.',
      hi: 'विश्व के विशालतम गुंबदों में शामिल विजयपुरा के गोल गुंबज की ज्यामिति, अद्भुत प्रतिध्वनि विज्ञान और इब्राहिम रोजा की कला को जानिए।',
    },
    historicalFramingNote:
      'Grounded in Archaeological Survey of India documentation for Gol Gumbaz (built 1626–1656 CE by architect Yaqut of Dabul).',
    chapters: [
      {
        number: 1,
        label: { en: 'Chapter 1 · Origins', kn: 'ಅಧ್ಯಾಯ 1 · ಉಗಮ', hi: 'अध्याय 1 · उद्गम' },
        title: {
          en: 'A Capital of Gardens, Aqueducts & Domes',
          kn: 'ಉದ್ಯಾನಗಳು, ಜಲಮಾರ್ಗಗಳು ಮತ್ತು ಗುಮ್ಮಟಗಳ ನಗರ',
          hi: 'उद्यानों, जल नहरों और गुंबदों की नगरी',
        },
        body: {
          en: 'During the 16th and 17th centuries, Bijapur (today’s Vijayapura) flourished as the capital of the Adil Shahi dynasty—famed for underground water channels (karez), poetry, miniature painting, and bold Deccan masonry.',
          kn: '16 ಮತ್ತು 17ನೇ ಶತಮಾನಗಳಲ್ಲಿ ವಿಜಯಪುರವು ಆದಿಲ್ ಶಾಹಿ ಆಳ್ವಿಕೆಯ ರಾಜಧಾನಿಯಾಗಿ ಭೂಗತ ಜಲಮಾರ್ಗಗಳು, ಕಾವ್ಯ ಮತ್ತು ಭವ್ಯ ಸ್ಮಾರಕಗಳಿಗೆ ಪ್ರಸಿದ್ಧವಾಗಿತ್ತು.',
          hi: '16वीं और 17वीं शताब्दी में बीजापुर (वर्तमान विजयपुरा) आदिल शाही सल्तनत की राजधानी के रूप में जल अभियांत्रिकी, कला और स्थापत्य का प्रमुख केंद्र रहा।',
        },
      },
      {
        number: 2,
        label: { en: 'Chapter 2 · Historical Background', kn: 'ಅಧ್ಯಾಯ 2 · ಐತಿಹಾಸಿಕ ಹಿನ್ನೆಲೆ', hi: 'अध्याय 2 · ऐतिहासिक पृष्ठभूमि' },
        title: {
          en: 'Mohammed Adil Shah & Architect Yaqut of Dabul',
          kn: 'ಮೊಹಮ್ಮದ್ ಆದಿಲ್ ಶಾ ಮತ್ತು ಶಿಲ್ಪಿ ಯಾಕೂತ್',
          hi: 'मोहम्मद आदिल शाह और वास्तुकार याकूत',
        },
        body: {
          en: 'Soon after ascending the throne, Sultan Mohammed Adil Shah commissioned his mausoleum in 1626, aiming to surpass even the delicate splendor of his father’s Ibrahim Rauza through sheer structural scale. Master builder Yaqut of Dabul oversaw three decades of daring engineering.',
          kn: 'ಸುಲ್ತಾನ್ ಮೊಹಮ್ಮದ್ ಆದಿಲ್ ಶಾ 1626ರಲ್ಲಿ ಈ ಬೃಹತ್ ಸ್ಮಾರಕದ ನಿರ್ಮಾಣ ಆರಂಭಿಸಿದನು. ದಬೂಲ್‌ನ ಶಿಲ್ಪಿ ಯಾಕೂತ್ ಸುಮಾರು ಮೂರು ದಶಕಗಳ ಕಾಲ ಇದರ ಎಂಜಿನಿಯರಿಂಗ್ ಮೇಲ್ವಿಚಾರಣೆ ನಡೆಸಿದನು.',
          hi: 'सुल्तान मोहम्मद आदिल शाह ने 1626 में इस विशाल मकबरे का निर्माण आरंभ कराया, जिसका अभियांत्रिकी निर्देशन वास्तुकार याकूत ने लगभग तीन दशकों तक किया।',
        },
      },
      {
        number: 3,
        label: { en: 'Chapter 3 · Architecture', kn: 'ಅಧ್ಯಾಯ 3 · ವಾಸ್ತುಶಿಲ್ಪ', hi: 'अध्याय 3 · वास्तुकला' },
        title: {
          en: 'Interlocking Arches & the Whispering Gallery',
          kn: 'ಪರಸ್ಪರ ಹೆಣೆದುಕೊಂಡ ಕಮಾನುಗಳು ಮತ್ತು ಪಿಸುಗುಡುವ ಗ್ಯಾಲರಿ',
          hi: 'अंतर्गुंफित मेहराबें और अद्भुत फुसफुसाती दीर्घा',
        },
        body: {
          en: 'Gol Gumbaz is a massive dark-basalt cube flanked by four seven-story octagonal corner towers, supporting a hemispherical brick-and-lime dome over 37 meters in internal diameter without any central pillars. Eight intersecting arches form ingenious pendentives carrying the dome’s weight, while the circular gallery at the drum creates a famous whispering echo heard crisply across the hall.',
          kn: 'ಯಾವುದೇ ಮಧ್ಯದ ಕಂಬಗಳಿಲ್ಲದೆ 37 ಮೀಟರ್‌ಗೂ ಹೆಚ್ಚು ಒಳವ್ಯಾಸ ಹೊಂದಿರುವ ಈ ಬೃಹತ್ ಗುಮ್ಮಟವನ್ನು ಎಂಟು ಪರಸ್ಪರ ಹೆಣೆದುಕೊಂಡ ಕಮಾನುಗಳು ಹೊತ್ತು ನಿಂತಿವೆ. ಇದರ ವೃತ್ತಾಕಾರದ ಗ್ಯಾಲರಿಯಲ್ಲಿ ಸಣ್ಣ ಪಿಸುಮಾತೂ ಸ್ಪಷ್ಟವಾಗಿ ಪ್ರತಿಧ್ವನಿಸುತ್ತದೆ.',
          hi: 'बिना किसी मध्य स्तंभ के 37 मीटर से अधिक आंतरिक व्यास वाला यह गुंबद आठ अंतर्गुंफित मेहराबों पर टिका है। गुंबद के आधार पर बनी वृत्ताकार दीर्घा में धीमी फुसफुसाहट भी कई बार स्पष्ट सुनाई देती है।',
        },
        imageKey: 'gol-gumbaz',
        imageCaption: 'Monumental dome and octagonal corner towers of Gol Gumbaz, Vijayapura.',
      },
      {
        number: 4,
        label: { en: 'Chapter 4 · Important Historical Events', kn: 'ಅಧ್ಯಾಯ 4 · ಪ್ರಮುಖ ಐತಿಹಾಸಿಕ ಘಟನೆಗಳು', hi: 'अध्याय 4 · प्रमुख ऐतिहासिक घटनाएँ' },
        title: {
          en: 'Completion in 1656 & Deccan Transitions',
          kn: '1656ರ ಪೂರ್ಣಗೊಳಿಸುವಿಕೆ ಮತ್ತು ದಕ್ಕನ್ ಇತಿಹಾಸ',
          hi: '1656 में समापन और दक्कन का परिवर्तन काल',
        },
        body: {
          en: 'Work ceased upon Mohammed Adil Shah’s death in 1656, leaving parts of the exterior plaster unfinished—yet the dome and acoustic chamber stood fully realized, enduring political shifts through the Mughal era and into modern Karnataka.',
          kn: '1656ರಲ್ಲಿ ಮೊಹಮ್ಮದ್ ಆದಿಲ್ ಶಾ ನಿಧನರಾದಾಗ ಹೊರಗಿನ ಕೆಲವು ಅಲಂಕಾರಿಕ ಕೆಲಸಗಳು ನಿಂತರೂ, ಗುಮ್ಮಟ ಮತ್ತು ಶಬ್ದ ವಿನ್ಯಾಸ ಪೂರ್ಣಗೊಂಡು ಶತಮಾನಗಳಿಂದ ಭದ್ರವಾಗಿ ನಿಂತಿದೆ.',
          hi: '1656 में सुल्तान के निधन के समय बाहरी अलंकरण अधूरा रह गया, किंतु मुख्य गुंबद और ध्वनि कक्ष पूर्ण होकर सदियों से अडिग खड़े हैं।',
        },
      },
      {
        number: 5,
        label: { en: 'Chapter 5 · Cultural Significance', kn: 'ಅಧ್ಯಾಯ 5 · ಸಾಂಸ್ಕೃತಿಕ ಮಹತ್ವ', hi: 'अध्याय 5 · सांस्कृतिक महत्व' },
        title: {
          en: 'Syncretic Deccan Craft & Ibrahim Rauza',
          kn: 'ದಕ್ಕನ್ ಕಲಾ ಸಮನ್ವಯ ಮತ್ತು ಇಬ್ರಾಹಿಂ ರೋಜಾ',
          hi: 'दक्कनी कला समन्वय और इब्राहिम रोजा',
        },
        body: {
          en: 'Across town, Ibrahim Rauza displays graceful minarets, lotus-petal dome bases, and calligraphic carvings reflecting a vibrant synthesis of Persian, Deccani, and local Karnataka stone craftsmanship.',
          kn: 'ನಗರದ ಇನ್ನೊಂದು ಭಾಗದಲ್ಲಿರುವ ಇಬ್ರಾಹಿಂ ರೋಜಾ ಕಮಲದ ದಳಗಳ ವಿನ್ಯಾಸ ಮತ್ತು ಸೂಕ್ಷ್ಮ ಕೆತ್ತನೆಗಳ ಮೂಲಕ ಪರ್ಷಿಯನ್ ಮತ್ತು ಸ್ಥಳೀಯ ಕರ್ನಾಟಕದ ಶಿಲ್ಪಕಲೆಯ ಸಮ್ಮಿಲನವನ್ನು ತೋರಿಸುತ್ತದೆ.',
          hi: 'नगर में स्थित इब्राहिम रोजा कमल-दल आकृतियों और नक्काशी के माध्यम से फारसी और स्थानीय कर्नाटक शिल्प के सुंदर समन्वय को प्रदर्शित करता है।',
        },
        imageKey: 'ibrahim-rauza',
        imageCaption: 'Symmetrical tomb and mosque ensemble at Ibrahim Rauza, Vijayapura.',
      },
      {
        number: 6,
        label: { en: 'Chapter 6 · Heritage Today', kn: 'ಅಧ್ಯಾಯ 6 · ಇಂದಿನ ಪರಂಪರೆ', hi: 'अध्याय 6 · आज की विरासत' },
        title: {
          en: 'Living Monument & Archaeological Museum',
          kn: 'ಜೀವಂತ ಸ್ಮಾರಕ ಮತ್ತು ಪುರಾತತ್ವ ವಸ್ತುಸಂಗ್ರಹಾಲಯ',
          hi: 'जीवंत स्मारक और पुरातत्व संग्रहालय',
        },
        body: {
          en: 'Maintained by the Archaeological Survey of India amid landscaped gardens, Gol Gumbaz houses an archaeological museum displaying Chalukya, Rashtrakuta, and Adil Shahi sculptures—capturing northern Karnataka’s layered centuries in a single visit.',
          kn: 'ಭಾರತೀಯ ಪುರಾತತ್ವ ಸರ್ವೇಕ್ಷಣಾ ಇಲಾಖೆಯಿಂದ ಸಂರಕ್ಷಿಸಲ್ಪಟ್ಟಿರುವ ಗೋಲ್ ಗುಂಬಜ್ ಆವರಣದ ವಸ್ತುಸಂಗ್ರಹಾಲಯದಲ್ಲಿ ಚಾಲುಕ್ಯ, ರಾಷ್ಟ್ರಕೂಟ ಮತ್ತು ಆದಿಲ್ ಶಾಹಿ ಕಾಲದ ಶಿಲ್ಪಗಳನ್ನು ವೀಕ್ಷಿಸಬಹುದು.',
          hi: 'भारतीय पुरातत्व सर्वेक्षण द्वारा संरक्षित गोल गुंबज परिसर के संग्रहालय में चालुक्य, राष्ट्रकूट और आदिल शाही काल के शिल्प एक ही स्थान पर देखे जा सकते हैं।',
        },
      },
    ],
    relatedDistrictIds: ['bagalkot', 'bidar', 'kalaburagi'],
    relatedStorySlugs: ['badami-pattadakal-aihole', 'hampi-vijayanagara'],
  },
  {
    slug: 'chitradurga-hill-fort',
    districtId: 'chitradurga',
    districtName: 'Chitradurga',
    eraId: 'colonial-period',
    eraLabel: 'Nayaka & 18th-Century Fort Era',
    categoryTag: 'fort',
    coverImageKey: 'chitradurga-fort',
    galleryImageKeys: ['chitradurga-fort', 'ballari-fort'],
    readingMinutes: 4,
    title: {
      en: 'Chitradurga Fort: Seven Concentric Walls of Stone & Valor',
      kn: 'ಚಿತ್ರದುರ್ಗದ ಕಲ್ಲಿನ ಕೋಟೆ: ಏಳು ಸುತ್ತಿನ ಶೌರ್ಯಗಾಥೆ',
      hi: 'चित्रदुर्ग किला: सात परकोटों और शौर्य की गाथा',
    },
    subtitle: {
      en: 'Granite boulders, rainwater reservoirs, and the enduring courage of Onake Obavva',
      kn: 'ಬೃಹತ್ ಬಂಡೆಗಳು, ಜಲಸಂಗ್ರಹ ವ್ಯವಸ್ಥೆ ಮತ್ತು ಒನಕೆ ಓಬವ್ವನ ಶೌರ್ಯ',
      hi: 'ग्रेनाइट पहाड़ियाँ, जल संरक्षण प्रणाली और ओनके ओबव्वा का अदम्य साहस',
    },
    summary: {
      en: 'Explore Kallina Kote—Chitradurga’s seven-tiered boulder fortress—celebrated for ingenious water engineering, Nayaka temples, and one of Karnataka’s most cherished stories of civic courage.',
      kn: 'ಏಳು ಸುತ್ತಿನ ಕಲ್ಲಿನ ಕೋಟೆಯಾಗಿರುವ ಚಿತ್ರದುರ್ಗದ ಜಲ ಎಂಜಿನಿಯರಿಂಗ್, ನಾಯಕರ ದೇವಾಲಯಗಳು ಮತ್ತು ಒನಕೆ ಓಬವ್ವನ ಅಮರ ಶೌರ್ಯದ ಕಥೆ.',
      hi: 'सात स्तरीय पाषाण दुर्ग चित्रदुर्ग की जल अभियांत्रिकी, नायक कालीन मंदिरों और ओनके ओबव्वा की अमर वीरता की कहानी जानिए।',
    },
    historicalFramingNote:
      'Combines documented fort archaeology and Chitradurga Nayaka history with widely respected regional oral tradition surrounding Onake Obavva.',
    chapters: [
      {
        number: 1,
        label: { en: 'Chapter 1 · Origins', kn: 'ಅಧ್ಯಾಯ 1 · ಉಗಮ', hi: 'अध्याय 1 · उद्गम' },
        title: {
          en: 'Picturesque Hills of the Central Maidan',
          kn: 'ಮಧ್ಯ ಕರ್ನಾಟಕದ ಚಿತ್ರಕಲ್ ದುರ್ಗ',
          hi: 'मध्य कर्नाटक की चित्रमयी पहाड़ियाँ',
        },
        body: {
          en: 'Named Chitrakaldurga ("Picturesque Fortress") for its dramatic granite outcrops rising above the central Karnataka plains, the hill range drew early Chalukya and Hoysala shrine-builders long before it became a mighty bastion.',
          kn: 'ಮಧ್ಯ ಕರ್ನಾಟಕದ ಬಯಲು ಸೀಮೆಯಲ್ಲಿ ಎತ್ತರವಾಗಿ ನಿಂತಿರುವ ಬಂಡೆಗಳ ಸೌಂದರ್ಯದಿಂದಲೇ ಇದಕ್ಕೆ ಚಿತ್ರಕಲ್ ದುರ್ಗ ಎಂಬ ಹೆಸರು ಬಂತು.',
          hi: 'मध्य कर्नाटक के मैदानों में उभरी अद्भुत ग्रेनाइट पहाड़ियों के कारण इस स्थल को चित्रकलदुर्ग कहा गया।',
        },
      },
      {
        number: 2,
        label: { en: 'Chapter 2 · Historical Background', kn: 'ಅಧ್ಯಾಯ 2 · ಐತಿಹಾಸಿಕ ಹಿನ್ನೆಲೆ', hi: 'अध्याय 2 · ऐतिहासिक पृष्ठभूमि' },
        title: {
          en: 'Rise of the Chitradurga Palegar Nayakas',
          kn: 'ಚಿತ್ರದುರ್ಗದ ಪಾಳೇಗಾರ ನಾಯಕರ ಆಳ್ವಿಕೆ',
          hi: 'चित्रदुर्ग के नायक शासकों का उत्कर्ष',
        },
        body: {
          en: 'Originally governors under the Vijayanagara Empire, the Chitradurga Nayakas—most famously Madakari Nayaka V—expanded the fortifications across the 17th and 18th centuries into one of southern India’s most formidable hill strongholds.',
          kn: 'ವಿಜಯನಗರದ ಸಾಮಂತರಾಗಿದ್ದ ಚಿತ್ರದುರ್ಗದ ನಾಯಕರು, ವಿಶೇಷವಾಗಿ ಮದಕರಿ ನಾಯಕರು 17–18ನೇ ಶತಮಾನದಲ್ಲಿ ಇದನ್ನು ದಕ್ಷಿಣ ಭಾರತದ ಅಜೇಯ ಕೋಟೆಯಾಗಿ ವಿಸ್ತರಿಸಿದರು.',
          hi: 'विजयनगर के अधीन रहे चित्रदुर्ग के नायक शासकों—विशेषकर मदकारी नायक पंचम—ने 17वीं-18वीं सदी में इसे दक्षिण भारत के सबसे सुदृढ़ दुर्गों में बदल दिया।',
        },
      },
      {
        number: 3,
        label: { en: 'Chapter 3 · Architecture', kn: 'ಅಧ್ಯಾಯ 3 · ವಾಸ್ತುಶಿಲ್ಪ', hi: 'अध्याय 3 · वास्तुकला' },
        title: {
          en: 'Seven Concentric Ramparts & Interconnected Tanks',
          kn: 'ಏಳು ಸುತ್ತಿನ ಕೋಟೆ ಮತ್ತು ಪರಸ್ಪರ ಸಂಪರ್ಕಿತ ಜಲತೊಟ್ಟಿಗಳು',
          hi: 'सात परकोटे और अद्भुत जल संचयन प्रणाली',
        },
        body: {
          en: 'The fort’s seven concentric stone walls wind seamlessly around colossal natural boulders, guarded by 19 gateways, 38 postern entrances, granaries, and oil depots. Even more remarkable is its interconnected network of rainwater harvesting reservoirs designed to sustain the garrison through prolonged sieges.',
          kn: 'ಏಳು ಸುತ್ತಿನ ಬಲಿಷ್ಠ ಗೋಡೆಗಳು, 19 ಮಹಾದ್ವಾರಗಳು, ಧಾನ್ಯದ ಕಣಜಗಳು ಮತ್ತು ಮಳೆನೀರನ್ನು ಸಂಗ್ರಹಿಸುವ ಪರಸ್ಪರ ಸಂಪರ್ಕಿತ ಹೊಂಡಗಳು ಈ ಕೋಟೆಯ ಎಂಜಿನಿಯರಿಂಗ್ ಕೌಶಲ್ಯಕ್ಕೆ ಸಾಕ್ಷಿಯಾಗಿವೆ.',
          hi: 'सात स्तरीय प्राचीरें, 19 विशाल द्वार, अन्न भंडार और वर्षा जल को संचित करने वाले परस्पर जुड़े जलाशय इस किले की उत्कृष्ट अभियांत्रिकी को दर्शाते हैं।',
        },
        imageKey: 'chitradurga-fort',
        imageCaption: 'Layered granite ramparts of Chitradurga Hill Fort.',
      },
      {
        number: 4,
        label: { en: 'Chapter 4 · Important Historical Events', kn: 'ಅಧ್ಯಾಯ 4 · ಪ್ರಮುಖ ಐತಿಹಾಸಿಕ ಘಟನೆಗಳು', hi: 'अध्याय 4 · प्रमुख ऐतिहासिक घटनाएँ' },
        title: {
          en: 'The Siege & the Legend of Onake Obavva',
          kn: 'ಮುತ್ತಿಗೆ ಮತ್ತು ಒನಕೆ ಓಬವ್ವನ ಅಮರ ಶೌರ್ಯ',
          hi: 'दुर्ग का घेरा और ओनके ओबव्वा की अमर वीरता',
        },
        body: {
          en: 'During Hyder Ali’s 18th-century campaigns against Chitradurga, local tradition remembers Obavva, wife of a fort watchman, who discovered enemy soldiers slipping through a narrow crevice in the rock wall. Armed only with a wooden grain pestle (onake), she single-handedly defended the passage until help arrived—an enduring emblem of Kannada courage.',
          kn: '18ನೇ ಶತಮಾನದ ಮುತ್ತಿಗೆಯ ಸಮಯದಲ್ಲಿ ಕಳ್ಳಕಿಂಡಿಯ ಮೂಲಕ ನುಗ್ಗುತ್ತಿದ್ದ ಶತ್ರು ಸೈನಿಕರನ್ನು ಒನಕೆಯಿಂದಲೇ ಎದುರಿಸಿ ಕೋಟೆಯನ್ನು ರಕ್ಷಿಸಿದ ಒನಕೆ ಓಬವ್ವನ ಶೌರ್ಯವು ಕರ್ನಾಟಕದ ಜನಮಾನಸದಲ್ಲಿ ಅಜರಾಮರವಾಗಿದೆ.',
          hi: '18वीं सदी के घेरे के दौरान एक संकरी चट्टानी दरार से घुसते शत्रुओं को केवल मूसल (ओनके) से रोककर दुर्ग की रक्षा करने वाली ओनके ओबव्वा की वीरता कर्नाटक की लोकस्मृति में अमर है।',
        },
      },
      {
        number: 5,
        label: { en: 'Chapter 5 · Cultural Significance', kn: 'ಅಧ್ಯಾಯ 5 · ಸಾಂಸ್ಕೃತಿಕ ಮಹತ್ವ', hi: 'अध्याय 5 · सांस्कृतिक महत्व' },
        title: {
          en: 'Temples Inside the Fort & Folk Ballads',
          kn: 'ಕೋಟೆಯೊಳಗಿನ ದೇಗುಲಗಳು ಮತ್ತು ಜನಪದ ಗೀತೆಗಳು',
          hi: 'किले के मंदिर और लोकगाथाएँ',
        },
        body: {
          en: 'Within the upper fort stand historic shrines including the Hidimbeshwara, Sampige Siddheshwara, and Ekanatheshwari temples. Across central Karnataka, lavani and folk ballads continue to recount the chivalry of Madakari Nayaka and Onake Obavva.',
          kn: 'ಕೋಟೆಯೊಳಗೆ ಹಿಡಿಂಬೇಶ್ವರ, ಸಂಪಿಗೆ ಸಿದ್ದೇಶ್ವರ ಮತ್ತು ಏಕನಾಥೇಶ್ವರಿ ದೇವಾಲಯಗಳಿವೆ. ಮದಕರಿ ನಾಯಕ ಮತ್ತು ಒನಕೆ ಓಬವ್ವನ ಗಾಥೆಗಳು ಇಂದಿಗೂ ಜನಪದ ಗೀತೆಗಳಲ್ಲಿ ಮೊಳಗುತ್ತವೆ.',
          hi: 'किले के भीतर हिडिंबेश्वर और एकनाथेश्वरी जैसे प्राचीन मंदिर स्थित हैं, जबकि मदकारी नायक और ओबव्वा की गाथाएँ आज भी लोकगीतों में गूँजती हैं।',
        },
      },
      {
        number: 6,
        label: { en: 'Chapter 6 · Heritage Today', kn: 'ಅಧ್ಯಾಯ 6 · ಇಂದಿನ ಪರಂಪರೆ', hi: 'अध्याय 6 · आज की विरासत' },
        title: {
          en: 'Walking the Stone Bastions Today',
          kn: 'ಇಂದಿನ ಕಲ್ಲಿನ ಕೋಟೆಯ ಪ್ರವಾಸ ಅನುಭವ',
          hi: 'आज के यात्रियों के लिए जीवंत पाषाण दुर्ग',
        },
        body: {
          en: 'Conserved by the Archaeological Survey of India, Chitradurga Fort invites visitors to climb its boulder staircases, view the narrow Obavvana Kindi crevice, and witness sweeping panoramas across the Deccan plain.',
          kn: 'ಪುರಾತತ್ವ ಇಲಾಖೆಯಿಂದ ಸಂರಕ್ಷಿಸಲ್ಪಟ್ಟಿರುವ ಈ ಕೋಟೆಯು ಓಬವ್ವನ ಕಿಂಡಿ, ಬಂಡೆಗಳ ಮೆಟ್ಟಿಲುಗಳು ಮತ್ತು ವಿಹಂಗಮ ನೋಟದಿಂದ ಪ್ರವಾಸಿಗರನ್ನು ಸೆಳೆಯುತ್ತದೆ.',
          hi: 'भारतीय पुरातत्व सर्वेक्षण द्वारा संरक्षित यह किला आज यात्रियों को ओबव्वा की खिड़की, प्राचीन जलाशयों और विस्तृत दक्कन पठार के मनोरम दृश्य दिखाता है।',
        },
      },
    ],
    relatedDistrictIds: ['ballari', 'davanagere', 'tumakuru'],
    relatedStorySlugs: ['hampi-vijayanagara', 'gol-gumbaz-vijayapura'],
  },
  {
    slug: 'karavali-udupi-yakshagana',
    districtId: 'udupi',
    districtName: 'Udupi',
    eraId: 'modern-karnataka',
    eraLabel: 'Living Coastal Karnataka Traditions',
    categoryTag: 'culture',
    coverImageKey: 'yakshagana',
    galleryImageKeys: ['yakshagana', 'udupi-matha', 'kambala', 'udupi-cuisine'],
    readingMinutes: 5,
    title: {
      en: 'Karavali Living Heritage: Yakshagana, Udupi Matha & Coastal Rhythms',
      kn: 'ಕರಾವಳಿಯ ಜೀವಂತ ಪರಂಪರೆ: ಯಕ್ಷಗಾನ, ಉಡುಪಿ ಮಠ ಮತ್ತು ತುಳುನಾಡಿನ ಸಂಸ್ಕೃತಿ',
      hi: 'तटीय कर्नाटक की जीवंत विरासत: यक्षगान, उडुपी मठ और लोक संस्कृति',
    },
    subtitle: {
      en: 'All-night dance-drama, Dvaita temple kitchens, and the coastal pulse of Udupi & Tulunadu',
      kn: 'ರಾತ್ರಿಯಿಡೀ ನಡೆಯುವ ಬಯಲಾಟ, ಉಡುಪಿಯ ದ್ವೈತ ಮಠ ಪರಂಪರೆ ಮತ್ತು ಕರಾವಳಿಯ ಸೊಗಡು',
      hi: 'रात्रिभर चलने वाला यक्षगान, उडुपी मठ की पाक परंपरा और तटीय लोक-लय',
    },
    summary: {
      en: 'Experience Karnataka’s living coastal culture—where 13th-century Udupi temple philosophy, vegetarian culinary innovation, Tenkuthittu and Badaguthittu Yakshagana, and seasonal Kambala festivities thrive side by side.',
      kn: '13ನೇ ಶತಮಾನದ ಉಡುಪಿ ಶ್ರೀಕೃಷ್ಣ ಮಠ ಪರಂಪರೆ, ಉಡುಪಿ ಪಾಕಶೈಲಿ, ತೆಂಕುತಿಟ್ಟು-ಬಡಗುತಿಟ್ಟು ಯಕ್ಷಗಾನ ಮತ್ತು ಕಂಬಳದ ಜೀವಂತ ಕರಾವಳಿ ಸಂಸ್ಕೃತಿಯ ಅನಾವರಣ.',
      hi: '13वीं सदी की उडुपी मंदिर परंपरा, प्रसिद्ध उडुपी व्यंजन, यक्षगान की अद्भुत रंगकला और कंबला जैसे तटीय उत्सवों की जीवंत यात्रा।',
    },
    historicalFramingNote:
      'Rooted in documented coastal Karnataka cultural traditions—Sri Madhvacharya’s 13th-century Udupi Krishna Matha, Yakshagana repertories, and Tulunadu heritage.',
    chapters: [
      {
        number: 1,
        label: { en: 'Chapter 1 · Origins', kn: 'ಅಧ್ಯಾಯ 1 · ಉಗಮ', hi: 'अध्याय 1 · उद्गम' },
        title: {
          en: 'Between the Arabian Sea and the Western Ghats',
          kn: 'ಅರಬ್ಬೀ ಸಮುದ್ರ ಮತ್ತು ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ನಡುವಿನ ನಾಡು',
          hi: 'अरब सागर और पश्चिमी घाट के बीच बसी भूमि',
        },
        body: {
          en: 'Nestled along Karnataka’s narrow monsoon-fed Karavali coast, Udupi and Dakshina Kannada evolved a distinctive maritime and agrarian identity shaped by spice ports, sacred groves, Tulu and Kannada oral poetry, and resilient temple communities.',
          kn: 'ಅರಬ್ಬೀ ಸಮುದ್ರ ಮತ್ತು ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ನಡುವೆ ಹರಡಿರುವ ಉಡುಪಿ ಹಾಗೂ ದಕ್ಷಿಣ ಕನ್ನಡ ಜಿಲ್ಲೆಗಳು ಸಮೃದ್ಧ ಮಳೆ, ನಾಗಬನಗಳು, ತುಳು-ಕನ್ನಡ ಜಾನಪದ ಮತ್ತು ದೇವಾಲಯ ಸಂಸ್ಕೃತಿಯಿಂದ ವಿಶಿಷ್ಟ ಗುರುತು ಪಡೆದಿವೆ.',
          hi: 'अरब सागर और पश्चिमी घाट के बीच बसा तटीय कर्नाटक मसाला बंदरगाहों, पवित्र उपवनों, तुलु और कन्नड़ लोककाव्य तथा मंदिर परंपराओं की अद्वितीय धरती है।',
        },
      },
      {
        number: 2,
        label: { en: 'Chapter 2 · Historical Background', kn: 'ಅಧ್ಯಾಯ 2 · ಐತಿಹಾಸಿಕ ಹಿನ್ನೆಲೆ', hi: 'अध्याय 2 · ऐतिहासिक पृष्ठभूमि' },
        title: {
          en: 'Sri Madhvacharya & the Ashta Mathas of Udupi',
          kn: 'ಶ್ರೀ ಮಧ್ವಾಚಾರ್ಯರು ಮತ್ತು ಉಡುಪಿಯ ಅಷ್ಟಮಠಗಳು',
          hi: 'श्री मध्वाचार्य और उडुपी के अष्टमठ',
        },
        body: {
          en: 'In the 13th century, philosopher Sri Madhvacharya founded the Udupi Sri Krishna Matha and established the Dvaita Vedanta school alongside eight monastic lineages (Ashta Mathas) that rotate administrative responsibility in the celebrated biennial Paryaya festival.',
          kn: '13ನೇ ಶತಮಾನದಲ್ಲಿ ಶ್ರೀ ಮಧ್ವಾಚಾರ್ಯರು ಉಡುಪಿ ಶ್ರೀಕೃಷ್ಣ ಮಠವನ್ನು ಸ್ಥಾಪಿಸಿ ದ್ವೈತ ಸಿದ್ಧಾಂತ ಮತ್ತು ಎರಡು ವರ್ಷಕ್ಕೊಮ್ಮೆ ನಡೆಯುವ ಅಷ್ಟಮಠಗಳ ಪರ್ಯಾಯ ಪರಂಪರೆಗೆ ಚಾಲನೆ ನೀಡಿದರು.',
          hi: '13वीं शताब्दी में दार्शनिक श्री मध्वाचार्य ने उडुपी श्रीकृष्ण मठ और अष्टमठों की स्थापना की, जहाँ हर दो वर्ष में प्रसिद्ध पर्याय उत्सव मनाया जाता है।',
        },
        imageKey: 'udupi-matha',
        imageCaption: 'Sacred temple tank at Udupi Sri Krishna Matha.',
      },
      {
        number: 3,
        label: { en: 'Chapter 3 · Architecture & Stagecraft', kn: 'ಅಧ್ಯಾಯ 3 · ವಾಸ್ತುಶಿಲ್ಪ ಮತ್ತು ರಂಗಕಲೆ', hi: 'अध्याय 3 · वास्तुकला और रंगशिल्प' },
        title: {
          en: 'Sloping Tiled Roofs & Luminous Yakshagana Crowns',
          kn: 'ಇಳಿಜಾರು ಹೆಂಚಿನ ದೇಗುಲಗಳು ಮತ್ತು ಯಕ್ಷಗಾನದ ಕಿರೀಟ-ವೇಷಭೂಷಣ',
          hi: 'ढलवाँ छत वाले मंदिर और यक्षगान के भव्य मुकुट',
        },
        body: {
          en: 'Coastal temples adopt sweeping copper- and clay-tiled roofs to channel heavy monsoon rains, framed by carved wooden pillars. On open-air stages nearby, Yakshagana artists spend hours crafting intricate hand-painted makeup (mukhavarnike), wooden crowns (kireeta), and vivid red-and-gold costumes.',
          kn: 'ಭಾರೀ ಮಳೆಯನ್ನು ತಡೆದುಕೊಳ್ಳುವ ಇಳಿಜಾರು ಹೆಂಚಿನ ದೇಗುಲಗಳು ಕರಾವಳಿಯ ವಿಶೇಷ. ಅದೇ ಅಂಗಳಗಳಲ್ಲಿ ಯಕ್ಷಗಾನ ಕಲಾವಿದರು ವರ್ಣರಂಜಿತ ಮುಖವರ್ಣಿಕೆ ಮತ್ತು ಮರದ ಕಿರೀಟಗಳನ್ನು ಧರಿಸಿ ಪೌರಾಣಿಕ ಲೋಕವನ್ನು ತೆರೆದಿಡುತ್ತಾರೆ.',
          hi: 'भारी मानसून के अनुरूप ढलवाँ छत वाले मंदिर तटीय स्थापत्य की पहचान हैं, वहीं यक्षगान कलाकार पारंपरिक मुखवर्णिका और लकड़ी के सुनहरे मुकुट पहनकर मंच को जीवंत बना देते हैं।',
        },
        imageKey: 'yakshagana',
        imageCaption: 'Traditional Yakshagana theatre performance.',
      },
      {
        number: 4,
        label: { en: 'Chapter 4 · Important Historical Events', kn: 'ಅಧ್ಯಾಯ 4 · ಪ್ರಮುಖ ಐತಿಹಾಸಿಕ ಘಟನೆಗಳು', hi: 'अध्याय 4 · प्रमुख ऐतिहासिक घटनाएँ' },
        title: {
          en: 'Kanakana Kindi & the Spirit of Inclusive Devotion',
          kn: 'ಕನಕನ ಕಿಂಡಿ ಮತ್ತು ಭಕ್ತಿಯ ಸಮಾನತೆ',
          hi: 'कनकन किंडी और भक्ति की समतावादी भावना',
        },
        body: {
          en: 'Udupi’s beloved Kanakana Kindi—a small carved window through which visitors gaze upon Lord Krishna—honors 16th-century saint-poet Kanaka Dasa, whose devotion transcended social barriers and enriched Kannada Dasa Sahitya.',
          kn: '16ನೇ ಶತಮಾನದ ಸಂತ-ಕವಿ ಕನಕದಾಸರ ಅನನ್ಯ ಭಕ್ತಿಗೆ ಸಾಕ್ಷಿಯಾಗಿರುವ ಉಡುಪಿಯ ಕನಕನ ಕಿಂಡಿ ಇಂದಿಗೂ ಸಮಾನತೆ ಮತ್ತು ಭಕ್ತಿಯ ಪ್ರತೀಕವಾಗಿದೆ.',
          hi: '16वीं सदी के संत-कवि कनकदास की अनन्य भक्ति की स्मृति में प्रसिद्ध कनकन किंडी आज भी सामाजिक समरसता और आस्था का प्रतीक है।',
        },
      },
      {
        number: 5,
        label: { en: 'Chapter 5 · Cultural Significance', kn: 'ಅಧ್ಯಾಯ 5 · ಸಾಂಸ್ಕೃತಿಕ ಮಹತ್ವ', hi: 'अध्याय 5 · सांस्कृतिक महत्व' },
        title: {
          en: 'Udupi Cuisine, Kambala & Living Ritual Arts',
          kn: 'ಉಡುಪಿ ಪಾಕಶೈಲಿ, ಕಂಬಳ ಮತ್ತು ತುಳುನಾಡಿನ ಆಚರಣೆಗಳು',
          hi: 'उडुपी व्यंजन, कंबला और जीवंत लोक अनुष्ठान',
        },
        body: {
          en: 'Temple annadana traditions in Udupi shaped South India’s iconic vegetarian culinary grammar—popularizing crisp masala dose, sambar, and seasonal gourds worldwide. Across the agricultural calendar, winter Kambala buffalo races and sacred Bhoota Kola performances bind rural communities together.',
          kn: 'ಉಡುಪಿಯ ಅನ್ನದಾನ ಪರಂಪರೆಯಿಂದ ಹುಟ್ಟಿದ ಸಸ್ಯಾಹಾರಿ ಪಾಕಶೈಲಿ ವಿಶ್ವದಾದ್ಯಂತ ಜನಪ್ರಿಯವಾಗಿದೆ. ಇದರೊಂದಿಗೆ ಚಳಿಗಾಲದ ಕಂಬಳ ಮತ್ತು ಭೂತಕೋಲ ಆಚರಣೆಗಳು ಗ್ರಾಮೀಣ ಸಮುದಾಯಗಳನ್ನು ಬೆಸೆಯುತ್ತವೆ.',
          hi: 'उडुपी के मंदिर अन्नदान ने दक्षिण भारतीय शाकाहारी व्यंजनों को विश्वभर में लोकप्रिय बनाया। वहीं शीतकालीन कंबला और भूत कोला अनुष्ठान ग्रामीण समाज को सांस्कृतिक एकता में बाँधते हैं।',
        },
        imageKey: 'udupi-cuisine',
        imageCaption: 'Iconic South Indian culinary heritage rooted in Udupi traditions.',
      },
      {
        number: 6,
        label: { en: 'Chapter 6 · Heritage Today', kn: 'ಅಧ್ಯಾಯ 6 · ಇಂದಿನ ಪರಂಪರೆ', hi: 'अध्याय 6 · आज की विरासत' },
        title: {
          en: 'A Thriving Contemporary Cultural Ecosystem',
          kn: 'ಇಂದಿಗೂ ಜೀವಂತವಾಗಿರುವ ಕರಾವಳಿ ಸಂಸ್ಕೃತಿ',
          hi: 'आज भी फलती-फूलती तटीय सांस्कृतिक परंपरा',
        },
        body: {
          en: 'Unlike vanished court arts, Karavali heritage thrives every night of the dry season in temple courtyards, youth Yakshagana schools, GI-tagged Udupi cotton saree looms, and bustling coastal markets.',
          kn: 'ಕರಾವಳಿಯ ಪರಂಪರೆ ಕೇವಲ ವಸ್ತುಸಂಗ್ರಹಾಲಯಕ್ಕೆ ಸೀಮಿತವಾಗಿಲ್ಲ; ಪ್ರತಿದಿನದ ಯಕ್ಷಗಾನ ಶಾಲೆಗಳು, ಉಡುಪಿ ಕೈಮಗ್ಗದ ಸೀರೆಗಳು ಮತ್ತು ಉತ್ಸವಗಳಲ್ಲಿ ಅದು ಇಂದಿಗೂ ಜೀವಂತವಾಗಿದೆ.',
          hi: 'तटीय कर्नाटक की विरासत केवल इतिहास नहीं है—यह आज भी यक्षगान विद्यालयों, उडुपी हथकरघा साड़ियों और जीवंत उत्सवों में धड़कती है।',
        },
      },
    ],
    relatedDistrictIds: ['dakshina-kannada', 'uttara-kannada', 'shivamogga'],
    relatedStorySlugs: ['mysuru-palace', 'belur-halebidu-hoysala'],
  },
];

export function findStoryForDistrict(districtId: string): HeritageStory | undefined {
  return HERITAGE_STORIES.find((s) => s.districtId === districtId);
}
