import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Compass,
  Crown,
  Landmark,
  MapPin,
  ScrollText,
  Sparkles,
} from 'lucide-react';
import { HISTORICAL_PERIODS, type HistoricalPeriod } from '../data/historicalTimeline';
import { resolveHeritageImage } from '../data/imageAssets';
import { HeritageImage } from '../components/HeritageImage';
import { PhotoCredit } from '../components/PhotoCredit';
import { useDistrictArchive } from '../hooks/useDistrictArchive';
import { useI18n } from '../i18n/I18nContext';
import { HERITAGE_EASE } from '../components/motion/MotionPrimitives';

export function TimelinePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { lang } = useI18n();
  const { districts } = useDistrictArchive();

  const initialIdx = useMemo(() => {
    const requestedEra = searchParams.get('era');
    if (!requestedEra) return 0;
    const found = HISTORICAL_PERIODS.findIndex((p) => p.id === requestedEra);
    return found >= 0 ? found : 0;
  }, [searchParams]);

  const [activeIndex, setActiveIndex] = useState(initialIdx);

  useEffect(() => {
    setActiveIndex(initialIdx);
  }, [initialIdx]);

  const activePeriod: HistoricalPeriod =
    HISTORICAL_PERIODS[activeIndex] ?? HISTORICAL_PERIODS[0];

  const selectIndex = (idx: number) => {
    const clamped = Math.max(0, Math.min(HISTORICAL_PERIODS.length - 1, idx));
    setActiveIndex(clamped);
    setSearchParams({ era: HISTORICAL_PERIODS[clamped].id }, { replace: true });
  };

  const districtNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const d of districts) {
      map.set(d.id, d.name);
    }
    return map;
  }, [districts]);

  const pickLang = (obj: { en: string; kn: string; hi: string }) =>
    obj[lang] || obj.en;

  return (
    <div className="bg-[#FFFDF7] min-h-screen pb-24">
      {/* Editorial Hero Band */}
      <section className="bg-[#201C1B] text-[#FFFDF7] border-b-4 border-[#C92332]">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-14 lg:py-16">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#F8C928]">
                <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Chronological Archive · 11 Historical Eras</span>
              </p>
              <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-medium leading-[1.1] text-[#FFFDF7]">
                Karnataka Through Time
              </h1>
              <p className="mt-3 text-sm sm:text-base text-[#FFFDF7]/80 max-w-[66ch] leading-relaxed">
                Trace more than two millennia of dynasties, temple workshops, literary awakenings,
                and civic milestones—from Mauryan rock edicts and Banavasi’s Kadambas to Hampi,
                Mysuru, and today’s 31 living districts.
              </p>
            </div>
            <div className="text-xs text-[#FFFDF7]/75 tabular-nums whitespace-nowrap shrink-0">
              Era{' '}
              <strong className="text-[#F8C928] font-semibold">
                {String(activePeriod.order).padStart(2, '0')}
              </strong>{' '}
              / {HISTORICAL_PERIODS.length} · {activePeriod.yearRange}
            </div>
          </div>

          {/* Interactive Chronological Navigation Slider + Era Rail */}
          <div className="mt-10 bg-[#292522] border border-[#FFFDF7]/15 rounded-xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <label
                htmlFor="karnataka-era-slider"
                className="text-xs font-semibold uppercase tracking-[0.16em] text-[#F8C928]"
              >
                Chronological Timeline Scrubber
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => selectIndex(activeIndex - 1)}
                  disabled={activeIndex === 0}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-md border border-[#FFFDF7]/20 text-[#FFFDF7] hover:border-[#F8C928] hover:text-[#F8C928] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Previous Era</span>
                </button>
                <button
                  type="button"
                  onClick={() => selectIndex(activeIndex + 1)}
                  disabled={activeIndex === HISTORICAL_PERIODS.length - 1}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-md border border-[#FFFDF7]/20 text-[#FFFDF7] hover:border-[#F8C928] hover:text-[#F8C928] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
                >
                  <span>Next Era</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div>
              <input
                id="karnataka-era-slider"
                type="range"
                min={0}
                max={HISTORICAL_PERIODS.length - 1}
                step={1}
                value={activeIndex}
                onChange={(e) => selectIndex(Number(e.target.value))}
                aria-label="Select historical period of Karnataka"
                className="w-full accent-[#F8C928] cursor-pointer h-2 bg-[#FFFDF7]/20 rounded-lg"
              />
              <div className="mt-2 flex items-center justify-between text-[11px] text-[#FFFDF7]/65 tabular-nums">
                <span>Prehistoric / Mauryan</span>
                <span>Badami &amp; Hoysala Zenith</span>
                <span>Vijayanagara &amp; Wodeyar</span>
                <span>Modern Karnataka</span>
              </div>
            </div>

            {/* Horizontal Clickable Era Strip */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              {HISTORICAL_PERIODS.map((period, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={period.id}
                    type="button"
                    onClick={() => selectIndex(idx)}
                    className={`px-3.5 py-2.5 rounded-lg border text-left transition-all cursor-pointer shrink-0 min-w-[155px] ${
                      isActive
                        ? 'bg-[#C92332] border-[#F8C928] text-[#FFFFFF] shadow-[0_6px_18px_rgba(201,35,50,0.35)]'
                        : 'bg-[#201C1B] border-[#FFFDF7]/15 text-[#FFFDF7]/80 hover:border-[#F8C928]/70 hover:text-[#FFFDF7]'
                    }`}
                  >
                    <p
                      className={`text-[10px] font-semibold uppercase tracking-[0.12em] tabular-nums ${
                        isActive ? 'text-[#F8C928]' : 'text-[#F8C928]/80'
                      }`}
                    >
                      {String(period.order).padStart(2, '0')} · {period.yearRange}
                    </p>
                    <p className="mt-0.5 font-serif text-sm font-medium leading-tight truncate">
                      {pickLang(period.title)}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Selected Historical Era Deep-Dive */}
      <section className="max-w-[1240px] mx-auto px-5 sm:px-8 pt-10">
        <AnimatePresence mode="wait">
          <motion.article
            key={activePeriod.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: HERITAGE_EASE }}
            className="space-y-10"
          >
            {/* Top Split: Editorial Overview + Period Photograph */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 space-y-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#941D2A] tabular-nums">
                    Period {String(activePeriod.order).padStart(2, '0')} · {activePeriod.yearRange}
                  </p>
                  <h2 className="mt-1.5 font-serif text-3xl sm:text-4xl font-medium text-[#292522] leading-[1.14]">
                    {pickLang(activePeriod.title)}
                  </h2>
                  <p className="mt-2 font-serif text-lg text-[#941D2A]">
                    {pickLang(activePeriod.subtitle)}
                  </p>
                </div>

                <p className="text-base text-[#292522] leading-[1.8] max-w-[68ch]">
                  {pickLang(activePeriod.summary)}
                </p>

                <div className="p-4 rounded-xl bg-[#FBF6E8] border border-[#EADEC8] text-xs text-[#77716B] leading-relaxed">
                  <strong className="text-[#941D2A] uppercase tracking-[0.12em] mr-1.5">
                    Historical Precision Note:
                  </strong>
                  {activePeriod.precisionNote}
                </div>

                {/* Action Links connecting Timeline -> Story Mode, Living Map, Trip Planner */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {activePeriod.storySlug && (
                    <Link
                      to={`/stories/${activePeriod.storySlug}`}
                      className="hh-btn-interactive inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#C92332] hover:bg-[#941D2A] text-[#FFFFFF] rounded-md"
                    >
                      <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Read Era in Story Mode</span>
                    </Link>
                  )}

                  <Link
                    to={`/explore?period=${encodeURIComponent(activePeriod.id)}`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border border-[#EADEC8] bg-[#FFFFFF] hover:border-[#C92332] text-[#941D2A] rounded-md transition-colors"
                  >
                    <Compass className="w-3.5 h-3.5 text-[#C92332]" aria-hidden="true" />
                    <span>View Era on Living Map</span>
                  </Link>

                  {activePeriod.districtIds[0] && (
                    <Link
                      to={`/district/${activePeriod.districtIds[0]}`}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border border-[#EADEC8] bg-[#FBF6E8] hover:border-[#C92332] text-[#292522] rounded-md transition-colors"
                    >
                      <MapPin className="w-3.5 h-3.5 text-[#941D2A]" aria-hidden="true" />
                      <span>
                        Open {districtNameById.get(activePeriod.districtIds[0]) || 'Key'} District
                        Tree
                      </span>
                    </Link>
                  )}
                </div>
              </div>

              <div className="lg:col-span-5 space-y-2">
                <HeritageImage
                  src={resolveHeritageImage(activePeriod.imageKey)}
                  alt={`${activePeriod.title.en} historical heritage landmark`}
                  containerClassName="aspect-[4/3] w-full rounded-xl border border-[#EADEC8] shadow-[0_12px_30px_rgba(32,28,27,0.08)]"
                />
                <PhotoCredit imageKey={activePeriod.imageKey} />
              </div>
            </div>

            {/* Structured Historical Dossier Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Key Rulers & Figures */}
              <div className="bg-[#FFFFFF] border border-[#EADEC8] rounded-xl p-6 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#941D2A]">
                  <Crown className="w-4 h-4 text-[#C92332]" aria-hidden="true" />
                  <span>Notable Rulers &amp; Historical Figures</span>
                </div>
                <ul className="space-y-2 text-sm text-[#292522]">
                  {activePeriod.rulers.map((r) => (
                    <li key={r} className="flex items-start gap-2.5 leading-relaxed">
                      <span className="text-[#C92332] font-serif" aria-hidden="true">
                        —
                      </span>
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Architectural Hallmarks */}
              <div className="bg-[#FFFFFF] border border-[#EADEC8] rounded-xl p-6 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#941D2A]">
                  <Landmark className="w-4 h-4 text-[#C92332]" aria-hidden="true" />
                  <span>Architectural &amp; Artistic Hallmarks</span>
                </div>
                <p className="text-sm text-[#292522] leading-[1.75]">{activePeriod.architecture}</p>
              </div>

              {/* Cultural Developments */}
              <div className="bg-[#FFFFFF] border border-[#EADEC8] rounded-xl p-6 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#941D2A]">
                  <Sparkles className="w-4 h-4 text-[#C92332]" aria-hidden="true" />
                  <span>Cultural &amp; Literary Developments</span>
                </div>
                <ul className="space-y-2 text-sm text-[#292522]">
                  {activePeriod.culturalDevelopments.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 leading-relaxed">
                      <span className="text-[#C92332] font-serif" aria-hidden="true">
                        —
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Significant Historical Events */}
              <div className="bg-[#FFFFFF] border border-[#EADEC8] rounded-xl p-6 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#941D2A]">
                  <ScrollText className="w-4 h-4 text-[#C92332]" aria-hidden="true" />
                  <span>Significant Historical Milestones</span>
                </div>
                <ul className="space-y-2 text-sm text-[#292522]">
                  {activePeriod.significantEvents.map((ev) => (
                    <li key={ev} className="flex items-start gap-2.5 leading-relaxed">
                      <span className="text-[#C92332] font-serif" aria-hidden="true">
                        —
                      </span>
                      <span>{ev}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Landmark Monuments & Connected Karnataka Districts */}
            <div className="bg-[#FFFFFF] border border-[#EADEC8] rounded-xl p-6 sm:p-7 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[#EADEC8]">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#941D2A]">
                    Explore Real Sites from this Era
                  </p>
                  <h3 className="mt-1 font-serif text-2xl text-[#292522]">
                    Monuments &amp; Connected Districts
                  </h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {activePeriod.districtIds.map((dId) => (
                    <Link
                      key={dId}
                      to={`/district/${dId}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#EADEC8] bg-[#FBF6E8] hover:border-[#C92332] hover:bg-[#F8C928] text-xs font-semibold text-[#292522] transition-colors"
                    >
                      <MapPin className="w-3 h-3 text-[#941D2A]" aria-hidden="true" />
                      <span>{districtNameById.get(dId) || dId.replace(/-/g, ' ')}</span>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {activePeriod.monuments.map((m) => (
                  <Link
                    key={m.name}
                    to={`/district/${m.districtId}`}
                    className="group p-4 rounded-xl border border-[#EADEC8] bg-[#FFFDF7] hover:border-[#C92332] hover:bg-[#FFFFFF] transition-colors flex flex-col justify-between gap-3"
                  >
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#941D2A]">
                        {districtNameById.get(m.districtId) || m.districtId}
                      </p>
                      <h4 className="mt-1 font-serif text-lg font-medium text-[#292522] group-hover:text-[#941D2A]">
                        {m.name}
                      </h4>
                      <p className="mt-1.5 text-xs text-[#77716B] leading-relaxed">{m.note}</p>
                    </div>
                    <span className="text-xs font-semibold text-[#C92332] inline-flex items-center gap-1">
                      <span>Explore in District Tree</span>
                      <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </motion.article>
        </AnimatePresence>
      </section>
    </div>
  );
}
