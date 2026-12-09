import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bookmark,
  Castle,
  ChevronRight,
  Compass,
  ExternalLink,
  Flame,
  Landmark,
  MapPin,
  Music,
  Palette,
  Pause,
  Play,
  Route,
  ScrollText,
  Sparkles,
  UserRound,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import treeArtworkUrl from '../../assets/images/karnataka_heritage_tree_1796540823080.jpg';
import type { DistrictRecord } from '../../hooks/useDistrictArchive';
import {
  type HeritageTreeBranch,
  type TreeBranchId,
  type TreeHeritageEntry,
} from '../../lib/districtTreeData';
import { findStoryForDistrict } from '../../data/heritageStories';
import { resolveHeritageImage } from '../../data/imageAssets';
import { HeritageImage } from '../HeritageImage';
import { PhotoCredit } from '../PhotoCredit';
import { MarkAsVisitedButton } from '../passport/MarkAsVisitedButton';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../i18n/I18nContext';

interface KarnatakaHeritageTreeProps {
  district: DistrictRecord;
  branches: HeritageTreeBranch[];
  translatedDistrictName: string;
}

const BRANCH_ICON_MAP: Record<TreeBranchId, typeof Landmark> = {
  'historical-monuments': Landmark,
  'temples-religious': Sparkles,
  'forts-palaces': Castle,
  'archaeological-sites': ScrollText,
  'festivals-traditions': Flame,
  'folk-dance-music': Music,
  'arts-handicrafts': Palette,
  'traditional-food': UtensilsCrossed,
  'historical-personalities': UserRound,
  'tourist-attractions': Compass,
};

/**
 * Miniature horizontal Karnataka flag leaf SVG:
 * Haldi Yellow (#F8C928) top half, Vermilion Red (#C92332) bottom half.
 */
export function KarnatakaFlagLeafSvg({
  className = 'w-5 h-3',
  rotate = 0,
}: {
  className?: string;
  rotate?: number;
}) {
  return (
    <svg
      viewBox="0 0 24 14"
      className={className}
      style={rotate ? { transform: `rotate(${rotate}deg)` } : undefined}
      aria-hidden="true"
    >
      <rect x="1" y="1" width="22" height="6" rx="1.2" fill="#F8C928" />
      <rect x="1" y="7" width="22" height="6" rx="1.2" fill="#C92332" />
      <rect
        x="1"
        y="1"
        width="22"
        height="12"
        rx="1.5"
        fill="none"
        stroke="#941D2A"
        strokeOpacity="0.35"
        strokeWidth="0.8"
      />
    </svg>
  );
}

/**
 * Gently waving miniature rectangular Karnataka flag SVG:
 * Traditional Haldi Yellow (#FFD100) upper half and Crimson Red (#C92332) lower half,
 * softly curved like a waving cloth flag with subtle ivory edge contrast against the canopy.
 */
function WavingKarnatakaFlagSvg({ className = 'w-7 h-[17px]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 22" className={className} aria-hidden="true">
      {/* Subtle warm-ivory halo so both bands read crisply against golden-red canopy foliage */}
      <path
        d="M 2,3.2 Q 10,0.6 18,3.2 T 34,3.2 L 34,18.8 Q 26,21.4 18,18.8 T 2,18.8 Z"
        fill="#FFFDF7"
        stroke="#FFFDF7"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Traditional Karnataka Yellow upper half */}
      <path
        d="M 2,3.2 Q 10,0.6 18,3.2 T 34,3.2 L 34,11 Q 26,13.6 18,11 T 2,11 Z"
        fill="#FFD100"
      />
      {/* Traditional Karnataka Red lower half */}
      <path
        d="M 2,11 Q 10,8.4 18,11 T 34,11 L 34,18.8 Q 26,21.4 18,18.8 T 2,18.8 Z"
        fill="#C92332"
      />
      {/* Delicate fold sheen & outline */}
      <path
        d="M 18,3.2 Q 22,2 26,3.2 L 26,18.8 Q 22,17.6 18,18.8 Z"
        fill="#FFFFFF"
        fillOpacity="0.14"
      />
      <path
        d="M 2,3.2 Q 10,0.6 18,3.2 T 34,3.2 L 34,18.8 Q 26,21.4 18,18.8 T 2,18.8 Z"
        fill="none"
        stroke="#941D2A"
        strokeOpacity="0.48"
        strokeWidth="0.75"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Balanced 20-flag continuous cascade of miniature waving Karnataka flags drifting
 * from varied canopy coordinates across background, midground, and foreground tiers.
 * Strictly pointer-events-none so branch clicks and popups are never obstructed.
 */
const FALLING_FLAGS: Array<{
  id: string;
  left: string;
  top: string;
  delay: string;
  duration: string;
  flutterDuration: string;
  flutterDelay: string;
  variant: 'hh-flag-drift-a' | 'hh-flag-drift-b' | 'hh-flag-drift-c' | 'hh-flag-drift-d';
  depth: 'bg' | 'mid' | 'fg';
  sizeClass: string;
  mobileSizeClass: string;
}> = [
  // Background distant tier (6 flags — smaller, calmer drift behind canopy)
  { id: 'bg1', left: '14%', top: '6%', delay: '-1.6s', duration: '14.2s', flutterDuration: '3.8s', flutterDelay: '-0.5s', variant: 'hh-flag-drift-a', depth: 'bg', sizeClass: 'w-[22px] h-[14px]', mobileSizeClass: 'w-[18px] h-[11px]' },
  { id: 'bg2', left: '29%', top: '3%', delay: '-6.8s', duration: '15.4s', flutterDuration: '4.1s', flutterDelay: '-1.7s', variant: 'hh-flag-drift-b', depth: 'bg', sizeClass: 'w-[22px] h-[14px]', mobileSizeClass: 'w-[18px] h-[11px]' },
  { id: 'bg3', left: '46%', top: '2%', delay: '-11.2s', duration: '14.8s', flutterDuration: '3.6s', flutterDelay: '-2.3s', variant: 'hh-flag-drift-c', depth: 'bg', sizeClass: 'w-[23px] h-[14px]', mobileSizeClass: 'w-[18px] h-[11px]' },
  { id: 'bg4', left: '62%', top: '4%', delay: '-4.2s', duration: '13.8s', flutterDuration: '3.9s', flutterDelay: '-1.1s', variant: 'hh-flag-drift-d', depth: 'bg', sizeClass: 'w-[22px] h-[14px]', mobileSizeClass: 'w-[18px] h-[11px]' },
  { id: 'bg5', left: '76%', top: '7%', delay: '-9.4s', duration: '15.0s', flutterDuration: '4.0s', flutterDelay: '-2.8s', variant: 'hh-flag-drift-a', depth: 'bg', sizeClass: 'w-[22px] h-[14px]', mobileSizeClass: 'w-[18px] h-[11px]' },
  { id: 'bg6', left: '87%', top: '11%', delay: '-13.1s', duration: '14.4s', flutterDuration: '3.7s', flutterDelay: '-0.9s', variant: 'hh-flag-drift-b', depth: 'bg', sizeClass: 'w-[21px] h-[13px]', mobileSizeClass: 'w-[18px] h-[11px]' },

  // Mid-canopy tier (8 flags — balanced scale and sideways breeze)
  { id: 'mid1', left: '11%', top: '12%', delay: '-0.4s', duration: '11.4s', flutterDuration: '3.2s', flutterDelay: '-0.4s', variant: 'hh-flag-drift-b', depth: 'mid', sizeClass: 'w-[28px] h-[17px]', mobileSizeClass: 'w-[22px] h-[14px]' },
  { id: 'mid2', left: '23%', top: '6%', delay: '-3.1s', duration: '12.2s', flutterDuration: '3.5s', flutterDelay: '-1.4s', variant: 'hh-flag-drift-a', depth: 'mid', sizeClass: 'w-[28px] h-[17px]', mobileSizeClass: 'w-[22px] h-[14px]' },
  { id: 'mid3', left: '36%', top: '3%', delay: '-5.8s', duration: '10.9s', flutterDuration: '3.0s', flutterDelay: '-2.1s', variant: 'hh-flag-drift-c', depth: 'mid', sizeClass: 'w-[29px] h-[18px]', mobileSizeClass: 'w-[23px] h-[14px]' },
  { id: 'mid4', left: '49%', top: '5%', delay: '-8.3s', duration: '12.6s', flutterDuration: '3.4s', flutterDelay: '-0.8s', variant: 'hh-flag-drift-d', depth: 'mid', sizeClass: 'w-[28px] h-[17px]', mobileSizeClass: 'w-[22px] h-[14px]' },
  { id: 'mid5', left: '58%', top: '2%', delay: '-1.9s', duration: '11.8s', flutterDuration: '3.1s', flutterDelay: '-1.9s', variant: 'hh-flag-drift-a', depth: 'mid', sizeClass: 'w-[27px] h-[17px]', mobileSizeClass: 'w-[22px] h-[14px]' },
  { id: 'mid6', left: '70%', top: '6%', delay: '-4.7s', duration: '12.4s', flutterDuration: '3.3s', flutterDelay: '-2.6s', variant: 'hh-flag-drift-b', depth: 'mid', sizeClass: 'w-[28px] h-[17px]', mobileSizeClass: 'w-[22px] h-[14px]' },
  { id: 'mid7', left: '81%', top: '10%', delay: '-7.2s', duration: '11.2s', flutterDuration: '3.2s', flutterDelay: '-1.2s', variant: 'hh-flag-drift-c', depth: 'mid', sizeClass: 'w-[27px] h-[17px]', mobileSizeClass: 'w-[21px] h-[13px]' },
  { id: 'mid8', left: '41%', top: '14%', delay: '-10.1s', duration: '12.8s', flutterDuration: '3.6s', flutterDelay: '-0.2s', variant: 'hh-flag-drift-d', depth: 'mid', sizeClass: 'w-[26px] h-[16px]', mobileSizeClass: 'w-[21px] h-[13px]' },

  // Foreground depth tier (6 flags — crisp, slightly larger, drifting in front of branches)
  { id: 'fg1', left: '18%', top: '8%', delay: '-1.1s', duration: '9.4s', flutterDuration: '2.8s', flutterDelay: '-0.6s', variant: 'hh-flag-drift-c', depth: 'fg', sizeClass: 'w-[34px] h-[21px]', mobileSizeClass: 'w-[26px] h-[16px]' },
  { id: 'fg2', left: '33%', top: '4%', delay: '-4.3s', duration: '10.1s', flutterDuration: '3.1s', flutterDelay: '-1.8s', variant: 'hh-flag-drift-a', depth: 'fg', sizeClass: 'w-[35px] h-[21px]', mobileSizeClass: 'w-[26px] h-[16px]' },
  { id: 'fg3', left: '52%', top: '3%', delay: '-7.6s', duration: '9.0s', flutterDuration: '2.9s', flutterDelay: '-0.9s', variant: 'hh-flag-drift-b', depth: 'fg', sizeClass: 'w-[34px] h-[21px]', mobileSizeClass: 'w-[25px] h-[15px]' },
  { id: 'fg4', left: '66%', top: '6%', delay: '-2.6s', duration: '9.8s', flutterDuration: '3.0s', flutterDelay: '-2.2s', variant: 'hh-flag-drift-d', depth: 'fg', sizeClass: 'w-[35px] h-[21px]', mobileSizeClass: 'w-[26px] h-[16px]' },
  { id: 'fg5', left: '79%', top: '9%', delay: '-6.0s', duration: '10.4s', flutterDuration: '2.7s', flutterDelay: '-1.3s', variant: 'hh-flag-drift-a', depth: 'fg', sizeClass: 'w-[33px] h-[20px]', mobileSizeClass: 'w-[25px] h-[15px]' },
  { id: 'fg6', left: '44%', top: '10%', delay: '-8.7s', duration: '8.9s', flutterDuration: '2.9s', flutterDelay: '-0.3s', variant: 'hh-flag-drift-c', depth: 'fg', sizeClass: 'w-[32px] h-[20px]', mobileSizeClass: 'w-[24px] h-[15px]' },
];

interface NodeSlot {
  x: number;
  y: number;
  side: 'left' | 'right' | 'center';
}

function computeBranchSlots(count: number): NodeSlot[] {
  const layouts: Record<number, NodeSlot[]> = {
    1: [{ x: 600, y: 170, side: 'center' }],
    2: [
      { x: 300, y: 210, side: 'left' },
      { x: 900, y: 210, side: 'right' },
    ],
    3: [
      { x: 260, y: 230, side: 'left' },
      { x: 600, y: 125, side: 'center' },
      { x: 940, y: 230, side: 'right' },
    ],
    4: [
      { x: 245, y: 170, side: 'left' },
      { x: 225, y: 315, side: 'left' },
      { x: 955, y: 170, side: 'right' },
      { x: 975, y: 315, side: 'right' },
    ],
    5: [
      { x: 245, y: 170, side: 'left' },
      { x: 215, y: 325, side: 'left' },
      { x: 600, y: 105, side: 'center' },
      { x: 955, y: 170, side: 'right' },
      { x: 985, y: 325, side: 'right' },
    ],
    6: [
      { x: 315, y: 120, side: 'left' },
      { x: 205, y: 245, side: 'left' },
      { x: 245, y: 380, side: 'left' },
      { x: 885, y: 120, side: 'right' },
      { x: 995, y: 245, side: 'right' },
      { x: 955, y: 380, side: 'right' },
    ],
    7: [
      { x: 325, y: 130, side: 'left' },
      { x: 195, y: 255, side: 'left' },
      { x: 245, y: 390, side: 'left' },
      { x: 600, y: 95, side: 'center' },
      { x: 875, y: 130, side: 'right' },
      { x: 1005, y: 255, side: 'right' },
      { x: 955, y: 390, side: 'right' },
    ],
    8: [
      { x: 355, y: 105, side: 'left' },
      { x: 210, y: 205, side: 'left' },
      { x: 185, y: 320, side: 'left' },
      { x: 255, y: 430, side: 'left' },
      { x: 845, y: 105, side: 'right' },
      { x: 990, y: 205, side: 'right' },
      { x: 1015, y: 320, side: 'right' },
      { x: 945, y: 430, side: 'right' },
    ],
    9: [
      { x: 340, y: 125, side: 'left' },
      { x: 200, y: 225, side: 'left' },
      { x: 185, y: 335, side: 'left' },
      { x: 255, y: 440, side: 'left' },
      { x: 600, y: 88, side: 'center' },
      { x: 860, y: 125, side: 'right' },
      { x: 1000, y: 225, side: 'right' },
      { x: 1015, y: 335, side: 'right' },
      { x: 945, y: 440, side: 'right' },
    ],
    10: [
      { x: 380, y: 95, side: 'left' },
      { x: 230, y: 175, side: 'left' },
      { x: 175, y: 270, side: 'left' },
      { x: 195, y: 365, side: 'left' },
      { x: 270, y: 455, side: 'left' },
      { x: 820, y: 95, side: 'right' },
      { x: 970, y: 175, side: 'right' },
      { x: 1025, y: 270, side: 'right' },
      { x: 1005, y: 365, side: 'right' },
      { x: 930, y: 455, side: 'right' },
    ],
  };

  return layouts[Math.min(10, Math.max(1, count))] || layouts[6];
}

function buildBranchCurve(target: NodeSlot): string {
  const startX = 600;
  const startY = 390;
  if (target.side === 'center') {
    return `M ${startX} ${startY} C ${startX - 18} 290, ${target.x + 14} 210, ${target.x} ${target.y + 18}`;
  }
  const dir = target.side === 'left' ? -1 : 1;
  const cp1x = startX + dir * 95;
  const cp1y = startY - 75;
  const cp2x = target.x - dir * 80;
  const cp2y = target.y + 45;
  return `M ${startX} ${startY} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${target.x} ${target.y}`;
}

export function KarnatakaHeritageTree({
  district,
  branches,
  translatedDistrictName,
}: KarnatakaHeritageTreeProps) {
  const navigate = useNavigate();
  const { user, favoriteMonumentIds, toggleFavoriteMonument } = useAuth();
  const { t } = useI18n();

  // Floating Modal state: Level 1 = modalBranch open, Level 2 = modalEntry selected inside modal
  const [modalBranchId, setModalBranchId] = useState<TreeBranchId | null>(null);
  const [modalEntry, setModalEntry] = useState<TreeHeritageEntry | null>(null);
  const [hoveredBranchId, setHoveredBranchId] = useState<TreeBranchId | null>(null);
  const [flagsPaused, setFlagsPaused] = useState(false);

  // Close popup cleanly when switching districts
  useEffect(() => {
    setModalBranchId(null);
    setModalEntry(null);
    setHoveredBranchId(null);
  }, [district.id]);

  // Escape key closes the floating popup (or steps back cleanly on Escape)
  useEffect(() => {
    if (!modalBranchId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModalBranchId(null);
        setModalEntry(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalBranchId]);

  const slots = useMemo(() => computeBranchSlots(branches.length), [branches.length]);
  const modalBranch = useMemo(
    () => (modalBranchId ? branches.find((b) => b.id === modalBranchId) ?? null : null),
    [branches, modalBranchId],
  );
  const totalEntries = useMemo(
    () => branches.reduce((acc, b) => acc + b.entries.length, 0),
    [branches],
  );
  const districtStory = useMemo(() => findStoryForDistrict(district.id), [district.id]);

  const openBranchModal = (branch: HeritageTreeBranch) => {
    setModalBranchId(branch.id);
    setModalEntry(null);
  };

  const closeModal = () => {
    setModalBranchId(null);
    setModalEntry(null);
  };

  if (branches.length === 0) {
    return (
      <div className="border border-[#EADEC8] bg-[#FFFFFF] rounded-2xl p-8 text-center">
        <p className="font-serif text-xl text-[#292522]">
          Heritage tree entries for {translatedDistrictName} are currently being cataloged.
        </p>
      </div>
    );
  }

  return (
    <div className={`space-y-6${flagsPaused ? ' hh-flags-paused' : ''}`}>
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] uppercase text-[#941D2A]">
            <KarnatakaFlagLeafSvg className="w-4 h-2.5 shrink-0" />
            <span>Living Karnataka Heritage Tree</span>
          </p>
          <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-medium text-[#292522] leading-[1.15]">
            Explore {translatedDistrictName}&apos;s Cultural Canopy
          </h2>
          <p className="mt-2 text-sm text-[#77716B] max-w-[68ch]">
            Rooted in {district.name}, every populated branch holds verified district monuments,
            temples, festivals, folk arts, crafts, and cuisine. Click any branch to open its
            floating cultural showcase right above the tree.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs text-[#77716B] whitespace-nowrap shrink-0 tabular-nums">
          <span>
            <strong className="font-semibold text-[#941D2A]">{branches.length}</strong> Branches ·{' '}
            <strong className="font-semibold text-[#292522]">{totalEntries}</strong> Heritage
            Entries
          </span>
          <button
            type="button"
            onClick={() => setFlagsPaused((prev) => !prev)}
            aria-pressed={flagsPaused}
            title={flagsPaused ? 'Resume falling Karnataka flags' : 'Pause falling Karnataka flags'}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[#EADEC8] bg-[#FFFFFF] hover:border-[#C92332] text-[#292522] hover:text-[#941D2A] font-medium transition-colors cursor-pointer"
          >
            {flagsPaused ? (
              <Play className="w-3.5 h-3.5 text-[#C92332]" aria-hidden="true" />
            ) : (
              <Pause className="w-3.5 h-3.5 text-[#941D2A]" aria-hidden="true" />
            )}
            <span>{flagsPaused ? 'Play Flags' : 'Pause Flags'}</span>
          </button>
          {districtStory && (
            <Link
              to={`/stories/${districtStory.slug}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#201C1B] text-[#F8C928] hover:bg-[#941D2A] hover:text-[#FFFFFF] font-semibold transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Story Mode</span>
            </Link>
          )}
        </div>
      </div>

      {/* DESKTOP & TABLET INTERACTIVE ILLUSTRATED BANYAN TREE CANVAS */}
      <div className="hidden lg:block relative rounded-2xl border border-[#EADEC8] bg-[#FFFDF7] shadow-[0_14px_38px_rgba(32,28,27,0.07)] overflow-hidden">
        {/* Warm parchment radial glow */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 44%, rgba(248,201,40,0.10) 0%, rgba(255,253,247,0.12) 55%, rgba(234,222,200,0.24) 100%)',
          }}
        />

        {/* Illustrated Ancient Banyan Tree Canvas (1200 x 660 coordinate frame) */}
        <div className="relative w-full aspect-[1200/660] select-none overflow-hidden">
          {/* Background depth falling flags (behind tree silhouette) */}
          <div
            data-flag-layer="desktop-bg"
            className="hh-flag-layer pointer-events-none absolute inset-0 overflow-hidden z-0"
            aria-hidden="true"
          >
            {FALLING_FLAGS.filter((f) => f.depth === 'bg').map((f) => (
              <span
                key={f.id}
                data-falling-flag={f.id}
                className={`hh-falling-flag hh-flag-layer-bg ${f.variant}`}
                style={{
                  left: f.left,
                  top: f.top,
                  animationDelay: f.delay,
                  animationDuration: f.duration,
                }}
              >
                <span
                  className="hh-flag-flutter"
                  style={{
                    animationDuration: f.flutterDuration,
                    animationDelay: f.flutterDelay,
                  }}
                >
                  <WavingKarnatakaFlagSvg className={f.sizeClass} />
                </span>
              </span>
            ))}
          </div>

          {/* Generated Ancient Banyan Illustration */}
          <img
            src={treeArtworkUrl}
            alt={`Illustrated ancient Karnataka heritage banyan tree for ${district.name} District`}
            className="absolute inset-0 w-full h-full object-contain object-center opacity-[0.9] mix-blend-multiply pointer-events-none z-[1]"
          />

          {/* Interactive SVG Branch Curves & Canopy Karnataka Flag Leaves */}
          <svg
            viewBox="0 0 1200 660"
            className="absolute inset-0 w-full h-full pointer-events-none z-[2]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="hhBranchActive" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#941D2A" />
                <stop offset="55%" stopColor="#C92332" />
                <stop offset="100%" stopColor="#F8C928" />
              </linearGradient>
              <linearGradient id="hhBranchIdle" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#5C4438" stopOpacity="0.54" />
                <stop offset="100%" stopColor="#941D2A" stopOpacity="0.48" />
              </linearGradient>
              <filter id="hhSoftGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Miniature Karnataka flag leaf clusters integrated throughout the foliage */}
            {[
              { x: 475, y: 150, r: -14 },
              { x: 540, y: 132, r: 8 },
              { x: 660, y: 138, r: -9 },
              { x: 725, y: 158, r: 15 },
              { x: 430, y: 225, r: -20 },
              { x: 770, y: 225, r: 18 },
              { x: 515, y: 245, r: 10 },
              { x: 685, y: 245, r: -11 },
              { x: 460, y: 310, r: -12 },
              { x: 740, y: 310, r: 12 },
              { x: 582, y: 176, r: -6 },
              { x: 625, y: 205, r: 14 },
            ].map((leaf, i) => (
              <g
                key={i}
                transform={`translate(${leaf.x}, ${leaf.y}) rotate(${leaf.r})`}
                opacity="0.9"
              >
                <rect x="0" y="0" width="16" height="4.5" rx="0.8" fill="#F8C928" />
                <rect x="0" y="4.5" width="16" height="4.5" rx="0.8" fill="#C92332" />
              </g>
            ))}

            {/* Dynamic Branch Curves */}
            {branches.map((branch, idx) => {
              const slot = slots[idx];
              if (!slot) return null;
              const isSelected = modalBranchId === branch.id;
              const isHovered = hoveredBranchId === branch.id;
              const d = buildBranchCurve(slot);

              return (
                <g key={branch.id}>
                  {(isSelected || isHovered) && (
                    <path
                      d={d}
                      fill="none"
                      stroke="#F8C928"
                      strokeOpacity="0.5"
                      strokeWidth="9"
                      strokeLinecap="round"
                      filter="url(#hhSoftGlow)"
                    />
                  )}
                  <path
                    d={d}
                    fill="none"
                    stroke={isSelected || isHovered ? 'url(#hhBranchActive)' : 'url(#hhBranchIdle)'}
                    strokeWidth={isSelected ? 4.2 : isHovered ? 3.4 : 2.3}
                    strokeDasharray={isSelected || isHovered ? undefined : '6 4'}
                    strokeLinecap="round"
                  />

                  {/* Miniature Karnataka flag leaves perched near each branch tip with gentle organic breeze sway */}
                  <g
                    transform={`translate(${slot.x + (slot.side === 'left' ? 76 : slot.side === 'right' ? -96 : 62)}, ${slot.y - 26}) rotate(${slot.side === 'left' ? -14 : 14})`}
                  >
                    <g
                      data-canopy-leaf={`tip-a-${idx}`}
                      className="hh-canopy-leaf-sway"
                      style={
                        {
                          '--hh-leaf-dur': `${4.2 + (idx % 4) * 0.6}s`,
                          '--hh-leaf-delay': `${-(idx * 0.7)}s`,
                        } as CSSProperties
                      }
                    >
                      <rect x="0" y="0" width="18" height="5" rx="0.9" fill="#F8C928" />
                      <rect x="0" y="5" width="18" height="5" rx="0.9" fill="#C92332" />
                    </g>
                  </g>
                  <g
                    transform={`translate(${slot.x + (slot.side === 'left' ? 58 : slot.side === 'right' ? -78 : -80)}, ${slot.y + 18}) rotate(${slot.side === 'left' ? 16 : -16})`}
                  >
                    <g
                      data-canopy-leaf={`tip-b-${idx}`}
                      className="hh-canopy-leaf-sway"
                      style={
                        {
                          '--hh-leaf-dur': `${4.8 + (idx % 3) * 0.7}s`,
                          '--hh-leaf-delay': `${-(idx * 0.95 + 0.4)}s`,
                        } as CSSProperties
                      }
                    >
                      <rect x="0" y="0" width="14" height="4" rx="0.7" fill="#F8C928" />
                      <rect x="0" y="4" width="14" height="4" rx="0.7" fill="#C92332" />
                    </g>
                  </g>
                </g>
              );
            })}

            {/* Central Trunk Crown Anchor */}
            <circle cx="600" cy="390" r="9.5" fill="#F8C928" stroke="#941D2A" strokeWidth="3" />
          </svg>

          {/* Mid-canopy falling Karnataka flags */}
          <div
            data-flag-layer="desktop-mid"
            className="hh-flag-layer pointer-events-none absolute inset-0 overflow-hidden z-[4]"
            aria-hidden="true"
          >
            {FALLING_FLAGS.filter((f) => f.depth === 'mid').map((f) => (
              <span
                key={f.id}
                data-falling-flag={f.id}
                className={`hh-falling-flag hh-flag-layer-mid ${f.variant}`}
                style={{
                  left: f.left,
                  top: f.top,
                  animationDelay: f.delay,
                  animationDuration: f.duration,
                }}
              >
                <span
                  className="hh-flag-flutter"
                  style={{
                    animationDuration: f.flutterDuration,
                    animationDelay: f.flutterDelay,
                  }}
                >
                  <WavingKarnatakaFlagSvg className={f.sizeClass} />
                </span>
              </span>
            ))}
          </div>

          {/* Interactive Branch Node Buttons Positioned on Exact Canopy Coordinates */}
          {branches.map((branch, idx) => {
            const slot = slots[idx];
            if (!slot) return null;
            const Icon = BRANCH_ICON_MAP[branch.id];
            const isSelected = modalBranchId === branch.id;

            return (
              <button
                key={branch.id}
                type="button"
                onClick={() => openBranchModal(branch)}
                onMouseEnter={() => setHoveredBranchId(branch.id)}
                onMouseLeave={() => setHoveredBranchId(null)}
                onFocus={() => setHoveredBranchId(branch.id)}
                onBlur={() => setHoveredBranchId(null)}
                style={{
                  left: `${(slot.x / 1200) * 100}%`,
                  top: `${(slot.y / 660) * 100}%`,
                }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 z-10 group flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-left transition-all duration-200 cursor-pointer max-w-[240px] ${
                  isSelected
                    ? 'bg-[#201C1B] text-[#FFFDF7] border-[#F8C928] shadow-[0_12px_28px_rgba(148,29,42,0.28)] scale-[1.05]'
                    : 'bg-[#FFFDF7]/96 text-[#292522] border-[#EADEC8] hover:border-[#C92332] hover:bg-[#FFFFFF] hover:shadow-[0_10px_24px_rgba(148,29,42,0.18)] hover:scale-[1.03]'
                }`}
              >
                <span
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                    isSelected
                      ? 'bg-[#C92332] text-[#F8C928]'
                      : 'bg-[#FBF6E8] text-[#941D2A] group-hover:bg-[#C92332] group-hover:text-[#FFFFFF]'
                  }`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <KarnatakaFlagLeafSvg className="w-3.5 h-2 shrink-0" />
                    <span
                      className={`text-[10px] font-semibold uppercase tracking-[0.12em] tabular-nums ${
                        isSelected ? 'text-[#F8C928]' : 'text-[#941D2A]'
                      }`}
                    >
                      {branch.entries.length}{' '}
                      {branch.entries.length === 1 ? 'Entry' : 'Entries'}
                    </span>
                  </div>
                  <p className="font-serif text-sm font-semibold leading-tight truncate mt-0.5">
                    {branch.shortLabel}
                  </p>
                </div>
              </button>
            );
          })}

          {/* Foreground depth falling Karnataka flags (never blocks clicks) */}
          <div
            data-flag-layer="desktop-fg"
            className="hh-flag-layer pointer-events-none absolute inset-0 overflow-hidden z-20"
            aria-hidden="true"
          >
            {FALLING_FLAGS.filter((f) => f.depth === 'fg').map((f) => (
              <span
                key={f.id}
                data-falling-flag={f.id}
                className={`hh-falling-flag hh-flag-layer-fg ${f.variant}`}
                style={{
                  left: f.left,
                  top: f.top,
                  animationDelay: f.delay,
                  animationDuration: f.duration,
                }}
              >
                <span
                  className="hh-flag-flutter"
                  style={{
                    animationDuration: f.flutterDuration,
                    animationDelay: f.flutterDelay,
                  }}
                >
                  <WavingKarnatakaFlagSvg className={f.sizeClass} />
                </span>
              </span>
            ))}
          </div>

          {/* Root Trunk Emblem displaying Selected District */}
          <div
            style={{ left: '50%', top: '83%' }}
            className="absolute -translate-x-1/2 -translate-y-1/2 z-10 text-center"
          >
            <div className="inline-flex flex-col items-center px-6 py-3 rounded-xl bg-[#201C1B]/95 border-2 border-[#F8C928] shadow-[0_12px_30px_rgba(32,28,27,0.32)]">
              <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F8C928]">
                <KarnatakaFlagLeafSvg className="w-4 h-2.5" />
                <span>Root District · {district.region}</span>
                <KarnatakaFlagLeafSvg className="w-4 h-2.5" />
              </div>
              <p className="mt-1 font-serif text-2xl font-semibold text-[#FFFDF7] leading-tight">
                {translatedDistrictName}
              </p>
              <p className="mt-0.5 text-[11px] text-[#FFFDF7]/75">
                Click any canopy branch to open details
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE & COMPACT VIEW: Framed Ancient Tree Banner + Clickable Branch Cards opening the same Responsive Modal */}
      <div className="lg:hidden space-y-5">
        <div className="relative rounded-2xl border border-[#EADEC8] bg-[#FFFDF7] overflow-hidden">
          <div className="relative aspect-[16/10] w-full overflow-hidden">
            <img
              src={treeArtworkUrl}
              alt={`Living Karnataka Heritage Tree for ${district.name}`}
              className="w-full h-full object-contain opacity-90 mix-blend-multiply"
            />
            <div
              data-flag-layer="mobile-canopy"
              className="hh-flag-layer pointer-events-none absolute inset-0 overflow-hidden z-[5]"
              aria-hidden="true"
            >
              {FALLING_FLAGS.filter((f) => f.depth !== 'bg')
                .slice(0, 12)
                .map((f) => (
                  <span
                    key={f.id}
                    data-falling-flag={`mobile-${f.id}`}
                    className={`hh-falling-flag hh-flag-layer-${f.depth} ${f.variant}`}
                    style={{
                      left: f.left,
                      top: f.top,
                      animationDelay: f.delay,
                      animationDuration: f.duration,
                    }}
                  >
                    <span
                      className="hh-flag-flutter"
                      style={{
                        animationDuration: f.flutterDuration,
                        animationDelay: f.flutterDelay,
                      }}
                    >
                      <WavingKarnatakaFlagSvg className={f.mobileSizeClass} />
                    </span>
                  </span>
                ))}
            </div>
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 px-4 py-2 rounded-lg bg-[#201C1B]/95 border border-[#F8C928] text-center whitespace-nowrap">
              <p className="text-[10px] uppercase tracking-[0.16em] text-[#F8C928] font-semibold">
                {district.region}
              </p>
              <p className="font-serif text-lg font-semibold text-[#FFFDF7]">
                {translatedDistrictName}
              </p>
            </div>
          </div>
        </div>

        {/* Vertical Rooted Branch Triggers */}
        <div className="relative pl-6 space-y-2.5">
          <div
            className="absolute left-2.5 top-2 bottom-2 w-[2px] bg-gradient-to-b from-[#C92332] via-[#F8C928] to-[#EADEC8]"
            aria-hidden="true"
          />
          {branches.map((branch) => {
            const Icon = BRANCH_ICON_MAP[branch.id];
            return (
              <div key={branch.id} className="relative">
                <span
                  className="absolute -left-6 top-6 w-4 h-[2px] bg-[#C92332]/60"
                  aria-hidden="true"
                />
                <button
                  type="button"
                  onClick={() => openBranchModal(branch)}
                  className="w-full rounded-xl border border-[#EADEC8] bg-[#FFFFFF] hover:border-[#C92332] px-4 py-3.5 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-lg bg-[#FBF6E8] text-[#941D2A] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <KarnatakaFlagLeafSvg className="w-3.5 h-2 shrink-0" />
                        <span className="text-[11px] font-semibold text-[#941D2A] tabular-nums">
                          {branch.entries.length}{' '}
                          {branch.entries.length === 1 ? 'entry' : 'entries'}
                        </span>
                      </div>
                      <p className="font-serif text-base font-semibold text-[#292522] truncate">
                        {branch.label}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#941D2A] shrink-0" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Compact Quick-Access Branch Ribbon beneath the tree so users can also jump directly */}
      <div className="hidden lg:flex flex-wrap items-center justify-center gap-2 pt-1">
        {branches.map((branch) => {
          const Icon = BRANCH_ICON_MAP[branch.id];
          return (
            <button
              key={branch.id}
              type="button"
              onClick={() => openBranchModal(branch)}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-[#EADEC8] bg-[#FFFFFF] hover:border-[#C92332] hover:bg-[#FBF6E8] text-xs font-medium text-[#292522] transition-colors cursor-pointer"
            >
              <Icon className="w-3.5 h-3.5 text-[#941D2A]" aria-hidden="true" />
              <span>{branch.shortLabel}</span>
              <span className="text-[#941D2A] font-semibold tabular-nums">
                ({branch.entries.length})
              </span>
            </button>
          );
        })}
      </div>

      {/* TWO-LEVEL FLOATING POPUP MODAL OVER THE LIVING HERITAGE TREE */}
      <AnimatePresence>
        {modalBranch && (
          <motion.div
            key="tree-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeModal}
            role="dialog"
            aria-modal="true"
            aria-label={`${modalBranch.label} in ${district.name}`}
            className="fixed inset-0 z-50 bg-[#201C1B]/55 backdrop-blur-[4px] flex items-end sm:items-center justify-center p-0 sm:p-6"
          >
            <motion.div
              key="tree-modal-panel"
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-3xl max-h-[88vh] bg-[#FFFDF7] border border-[#EADEC8] rounded-t-2xl sm:rounded-2xl shadow-[0_24px_60px_rgba(32,28,27,0.38)] flex flex-col overflow-hidden"
            >
              {/* Dual-band Karnataka Heritage Accent Rule */}
              <div className="hh-karnataka-rule w-full shrink-0" aria-hidden="true" />

              {/* Modal Header */}
              <div className="px-5 sm:px-7 py-4 bg-[#FFFFFF] border-b border-[#EADEC8] flex items-center justify-between gap-4 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  {modalEntry ? (
                    <button
                      type="button"
                      onClick={() => setModalEntry(null)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#EADEC8] bg-[#FBF6E8] hover:border-[#C92332] text-xs font-semibold text-[#941D2A] transition-colors cursor-pointer shrink-0"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Back to {modalBranch.shortLabel}</span>
                    </button>
                  ) : (
                    (() => {
                      const BranchIcon = BRANCH_ICON_MAP[modalBranch.id];
                      return (
                        <span className="w-10 h-10 rounded-xl bg-[#201C1B] text-[#F8C928] flex items-center justify-center shrink-0">
                          <BranchIcon className="w-5 h-5" aria-hidden="true" />
                        </span>
                      );
                    })()
                  )}
                  <div className="min-w-0">
                    <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#941D2A]">
                      <KarnatakaFlagLeafSvg className="w-3.5 h-2 shrink-0" />
                      <span className="truncate">
                        {translatedDistrictName} · {modalBranch.label}
                      </span>
                    </p>
                    {!modalEntry && (
                      <p className="text-xs text-[#77716B] truncate mt-0.5">
                        {modalBranch.tagline} ·{' '}
                        <strong className="text-[#292522] tabular-nums">
                          {modalBranch.entries.length}{' '}
                          {modalBranch.entries.length === 1 ? 'record' : 'records'}
                        </strong>
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="Close popup"
                  className="w-9 h-9 rounded-lg border border-[#EADEC8] bg-[#FFFDF7] hover:border-[#C92332] hover:text-[#C92332] text-[#292522] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {/* Modal Body: Smooth transition between Level 1 (Category Entries Grid) and Level 2 (Expanded Detail View) */}
              <div className="flex-1 overflow-y-auto p-5 sm:p-7">
                <AnimatePresence mode="wait">
                  {!modalEntry ? (
                    <motion.div
                      key={`level1-${modalBranch.id}`}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      transition={{ duration: 0.18 }}
                      className="space-y-5"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {modalBranch.entries.map((entry) => (
                          <button
                            key={entry.id}
                            type="button"
                            onClick={() => setModalEntry(entry)}
                            className="group text-left rounded-xl border border-[#EADEC8] bg-[#FFFFFF] hover:border-[#C92332] hover:shadow-[0_10px_24px_rgba(148,29,42,0.12)] overflow-hidden transition-all cursor-pointer flex flex-col"
                          >
                            {entry.imageKey && (
                              <div className="w-full border-b border-[#EADEC8]">
                                <HeritageImage
                                  src={resolveHeritageImage(entry.imageKey)}
                                  alt={entry.title}
                                  zoomOnHover
                                  containerClassName="aspect-[16/9] w-full"
                                />
                              </div>
                            )}
                            <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                              <div>
                                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#941D2A]">
                                  {entry.eraOrRecognition || modalBranch.shortLabel}
                                </p>
                                <h3 className="mt-1 font-serif text-lg font-medium text-[#292522] group-hover:text-[#941D2A] leading-snug">
                                  {entry.title}
                                </h3>
                                <p className="mt-1.5 text-xs text-[#77716B] line-clamp-2 leading-relaxed">
                                  {entry.description}
                                </p>
                              </div>
                              <div className="pt-2 border-t border-[#EADEC8]/70 flex items-center justify-between text-xs font-semibold text-[#C92332]">
                                <span>Inspect Heritage Entry</span>
                                <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key={`level2-${modalEntry.id}`}
                      initial={{ opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 14 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-5"
                    >
                      {modalEntry.imageKey && (
                        <div className="space-y-1.5">
                          <HeritageImage
                            src={resolveHeritageImage(modalEntry.imageKey)}
                            alt={modalEntry.title}
                            containerClassName="aspect-[16/9] w-full rounded-xl border border-[#EADEC8]"
                          />
                          <PhotoCredit imageKey={modalEntry.imageKey} />
                        </div>
                      )}

                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#941D2A]">
                            {modalBranch.label}
                            {modalEntry.eraOrRecognition
                              ? ` · ${modalEntry.eraOrRecognition}`
                              : ''}
                          </p>
                          <h3 className="mt-1 font-serif text-2xl sm:text-3xl font-medium text-[#292522] leading-tight">
                            {modalEntry.title}
                          </h3>
                          {modalEntry.location && (
                            <p className="mt-1 text-xs text-[#77716B] inline-flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-[#C92332]" aria-hidden="true" />
                              <span>{modalEntry.location}</span>
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <MarkAsVisitedButton
                            destinationKey={`${modalEntry.cultureSlug ? 'culture' : 'monument'}:${modalEntry.id}`}
                            destinationType={modalEntry.cultureSlug ? 'culture' : 'monument'}
                            destinationName={modalEntry.title}
                            districtId={district.id}
                            districtName={district.name}
                            categoryTag={modalBranch.id}
                            compact
                          />

                          {modalEntry.monumentId && (
                            <button
                              type="button"
                              onClick={async () => {
                                if (!user) {
                                  navigate('/auth');
                                  return;
                                }
                                await toggleFavoriteMonument({
                                  monumentId: modalEntry.monumentId!,
                                  monumentName: modalEntry.title,
                                  districtId: district.id,
                                  districtName: district.name,
                                  imageUrl: modalEntry.imageKey || district.monumentImageKey,
                                });
                              }}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] text-xs font-semibold rounded-md border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                                favoriteMonumentIds.has(modalEntry.monumentId)
                                  ? 'bg-[#C92332] text-[#FFFFFF] border-[#C92332]'
                                  : 'bg-[#FFFDF7] text-[#941D2A] border-[#EADEC8] hover:border-[#C92332]'
                              }`}
                            >
                              <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>
                                {favoriteMonumentIds.has(modalEntry.monumentId)
                                  ? t('map.savedFavorite')
                                  : t('map.saveFavorite')}
                              </span>
                            </button>
                          )}
                        </div>
                      </div>

                      <p className="text-sm sm:text-base text-[#292522] leading-[1.75]">
                        {modalEntry.description}
                      </p>

                      {modalEntry.significance && (
                        <div className="p-4 rounded-xl bg-[#FBF6E8] border border-[#EADEC8]">
                          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#941D2A] mb-1">
                            Cultural &amp; Historical Significance
                          </p>
                          <p className="text-sm text-[#77716B] leading-relaxed">
                            {modalEntry.significance}
                          </p>
                        </div>
                      )}

                      {modalEntry.verifiedFacts && modalEntry.verifiedFacts.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#941D2A] mb-2">
                            Key Heritage Notes
                          </p>
                          <ul className="space-y-1.5 text-sm text-[#292522]">
                            {modalEntry.verifiedFacts.slice(0, 4).map((fact) => (
                              <li key={fact} className="flex items-start gap-2 leading-relaxed">
                                <span className="text-[#C92332] font-serif" aria-hidden="true">
                                  —
                                </span>
                                <span>{fact}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Interconnected Action Row */}
                      <div className="pt-4 border-t border-[#EADEC8] flex flex-wrap items-center gap-3">
                        {modalEntry.cultureSlug && (
                          <Link
                            to={`/culture/${modalEntry.cultureSlug}`}
                            onClick={closeModal}
                            className="hh-btn-interactive inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FFFFFF] bg-[#C92332] hover:bg-[#941D2A] rounded-md whitespace-nowrap shrink-0"
                          >
                            <span>Full Cultural Monograph</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </Link>
                        )}

                        {districtStory && (
                          <Link
                            to={`/stories/${districtStory.slug}`}
                            onClick={closeModal}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#F8C928] bg-[#201C1B] hover:bg-[#941D2A] hover:text-[#FFFFFF] rounded-md whitespace-nowrap shrink-0 transition-colors"
                          >
                            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Open Story Mode</span>
                          </Link>
                        )}

                        {modalEntry.articleSlug && (
                          <Link
                            to={`/article/${modalEntry.articleSlug}`}
                            onClick={closeModal}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#FFFFFF] bg-[#941D2A] rounded-md whitespace-nowrap shrink-0"
                          >
                            <span>Read Published Feature</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </Link>
                        )}

                        <Link
                          to={`/trip-planner?district=${encodeURIComponent(district.id)}`}
                          onClick={closeModal}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#941D2A] border border-[#EADEC8] hover:border-[#C92332] bg-[#FFFFFF] rounded-md whitespace-nowrap shrink-0 transition-colors"
                        >
                          <Route className="w-3.5 h-3.5 text-[#C92332]" aria-hidden="true" />
                          <span>Add to Trip Planner</span>
                        </Link>

                        {modalEntry.sources && modalEntry.sources.length > 0 && (
                          <a
                            href={modalEntry.sources[0].url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#C92332] hover:underline whitespace-nowrap shrink-0"
                          >
                            <span>Primary Reference</span>
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
