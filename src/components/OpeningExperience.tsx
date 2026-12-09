import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';

const INTRO_SESSION_KEY = 'hh_intro_seen_v1';
export const REPLAY_INTRO_EVENT = 'hh:replay-intro';

export function triggerReplayIntro() {
  window.dispatchEvent(new CustomEvent(REPLAY_INTRO_EVENT));
}

const FALLING_LEAVES = [
  { id: 1, x: '22%', delay: 1.55, dur: 2.4, rot: -14, scale: 0.9 },
  { id: 2, x: '34%', delay: 1.75, dur: 2.2, rot: 12, scale: 1.05 },
  { id: 3, x: '48%', delay: 1.65, dur: 2.5, rot: -8, scale: 0.85 },
  { id: 4, x: '62%', delay: 1.85, dur: 2.3, rot: 16, scale: 1.0 },
  { id: 5, x: '75%', delay: 1.6, dur: 2.4, rot: -12, scale: 0.9 },
  { id: 6, x: '40%', delay: 2.05, dur: 2.1, rot: 10, scale: 0.8 },
  { id: 7, x: '56%', delay: 2.1, dur: 2.2, rot: -16, scale: 0.95 },
];

export function OpeningExperience() {
  const { pathname } = useLocation();
  const [visible, setVisible] = useState(false);
  const [playId, setPlayId] = useState(0);

  const dismiss = useCallback(() => {
    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // ignore storage errors in private browsing
    }
    setVisible(false);
  }, []);

  // Auto-play once per session on initial homepage landing unless reduced motion is preferred
  useEffect(() => {
    if (pathname !== '/') return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    try {
      if (sessionStorage.getItem(INTRO_SESSION_KEY) === '1') return;
      sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // proceed once in memory
    }
    setPlayId((n) => n + 1);
    setVisible(true);
  }, [pathname]);

  // Listen for explicit Replay Intro requests from Footer or Hero
  useEffect(() => {
    const handleReplay = () => {
      setPlayId((n) => n + 1);
      setVisible(true);
    };
    window.addEventListener(REPLAY_INTRO_EVENT, handleReplay);
    return () => window.removeEventListener(REPLAY_INTRO_EVENT, handleReplay);
  }, []);

  // Auto-dismiss after ~3.9 seconds and support Escape key skip
  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => {
      dismiss();
    }, 3900);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        dismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [visible, playId, dismiss]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key={playId}
          role="dialog"
          aria-modal="true"
          aria-label="HeritageHub Karnataka opening experience"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: 1.015,
            transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
          }}
          className="fixed inset-0 z-[120] flex flex-col items-center justify-center overflow-hidden bg-[#181311] text-[#FFFDF7] select-none"
        >
          {/* Subtle warm radial glow behind the Karnataka silhouette */}
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 0.92, scale: 1.06 }}
            transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute w-[540px] h-[540px] rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(248,201,40,0.22) 0%, rgba(201,35,50,0.16) 45%, rgba(24,19,17,0) 74%)',
            }}
          />

          {/* Top-right Skip Intro button (always immediately accessible) */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={dismiss}
            className="absolute top-5 right-5 z-20 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold tracking-wider uppercase text-[#FFFDF7]/90 bg-[#29211E]/90 hover:bg-[#C92332] border border-[#F8C928]/40 rounded-md transition-colors cursor-pointer"
          >
            <span>Skip Intro</span>
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </motion.button>

          {/* Falling miniature Karnataka yellow-and-red flag leaves */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            {FALLING_LEAVES.map((leaf) => (
              <motion.div
                key={leaf.id}
                initial={{ opacity: 0, y: -30, x: 0, rotate: leaf.rot }}
                animate={{
                  opacity: [0, 0.95, 0.95, 0],
                  y: ['14vh', '84vh'],
                  x: [0, leaf.id % 2 === 0 ? 22 : -22, leaf.id % 2 === 0 ? -12 : 12],
                  rotate: [leaf.rot, leaf.rot + 26, leaf.rot - 14],
                }}
                transition={{
                  delay: Math.max(0.95, leaf.delay - 0.35),
                  duration: leaf.dur,
                  ease: 'easeInOut',
                }}
                style={{ left: leaf.x, scale: leaf.scale }}
                className="absolute top-0 w-7 h-4 rounded-[2px] overflow-hidden shadow-md border border-[#FFFDF7]/25"
              >
                <div className="h-1/2 w-full bg-[#F8C928]" />
                <div className="h-1/2 w-full bg-[#C92332]" />
              </motion.div>
            ))}
          </div>

          {/* Centerpiece SVG: Karnataka Silhouette + Yellow/Red Band Reveal + Heritage Tree */}
          <div className="relative z-10 flex flex-col items-center px-6 text-center">
            <div className="relative w-52 h-60 sm:w-60 sm:h-68 flex items-center justify-center">
              <svg
                viewBox="0 0 240 280"
                className="w-full h-full drop-shadow-[0_12px_30px_rgba(0,0,0,0.45)]"
                aria-hidden="true"
              >
                <defs>
                  <clipPath id="hh-karnataka-clip">
                    <path d="M122 18 L156 32 L176 58 L168 88 L194 114 L182 146 L160 164 L168 198 L142 224 L118 256 L92 246 L78 214 L62 186 L54 148 L66 112 L58 84 L82 54 L102 34 Z" />
                  </clipPath>
                </defs>

                {/* Stage 2: Karnataka Yellow & Red fill inside silhouette */}
                <g clipPath="url(#hh-karnataka-clip)">
                  <motion.rect
                    x="40"
                    y="10"
                    width="170"
                    height="130"
                    fill="#F8C928"
                    initial={{ opacity: 0, y: -22 }}
                    animate={{ opacity: 0.92, y: 0 }}
                    transition={{ delay: 0.65, duration: 0.68, ease: [0.16, 1, 0.3, 1] }}
                  />
                  <motion.rect
                    x="40"
                    y="140"
                    width="170"
                    height="130"
                    fill="#C92332"
                    initial={{ opacity: 0, y: 22 }}
                    animate={{ opacity: 0.94, y: 0 }}
                    transition={{ delay: 0.74, duration: 0.68, ease: [0.16, 1, 0.3, 1] }}
                  />
                </g>

                {/* Stage 1: Illuminated Golden Karnataka Outline */}
                <motion.path
                  d="M122 18 L156 32 L176 58 L168 88 L194 114 L182 146 L160 164 L168 198 L142 224 L118 256 L92 246 L78 214 L62 186 L54 148 L66 112 L58 84 L82 54 L102 34 Z"
                  fill="none"
                  stroke="#F8C928"
                  strokeWidth="2.6"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0, opacity: 0.35 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.88, ease: [0.22, 1, 0.36, 1] }}
                />

                {/* Stage 3: Ancient Heritage Tree Trunk & Branches growing from the center */}
                <motion.path
                  d="M118 228 C117 195 119 166 118 128"
                  fill="none"
                  stroke="#FFFDF7"
                  strokeWidth="4.2"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ delay: 1.0, duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                />
                <motion.path
                  d="M118 164 C102 152 90 136 82 118 M118 156 C136 144 148 130 156 112 M118 136 C106 118 100 100 104 82 M118 136 C132 118 138 100 134 82"
                  fill="none"
                  stroke="#FFFDF7"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ delay: 1.28, duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
                />

                {/* Glowing canopy blossom nodes */}
                {[
                  { cx: 82, cy: 116, delay: 1.55 },
                  { cx: 104, cy: 80, delay: 1.63 },
                  { cx: 134, cy: 80, delay: 1.69 },
                  { cx: 156, cy: 110, delay: 1.75 },
                  { cx: 118, cy: 68, delay: 1.81 },
                ].map((node, i) => (
                  <motion.circle
                    key={i}
                    cx={node.cx}
                    cy={node.cy}
                    r="5.5"
                    fill="#FFFDF7"
                    stroke="#201C1B"
                    strokeWidth="1.5"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: node.delay, duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                  />
                ))}
              </svg>
            </div>

            {/* Stage 4: HeritageHub Wordmark & Motto */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.85, duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="mt-4"
            >
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 1.9, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="mx-auto w-24 h-[3px] rounded-full bg-gradient-to-r from-[#F8C928] via-[#FFFDF7] to-[#C92332] mb-4 origin-center"
              />
              <h1 className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#FFFDF7]">
                HeritageHub
              </h1>
              <p className="mt-2.5 text-xs sm:text-sm font-semibold uppercase tracking-[0.28em] text-[#F8C928]">
                Discover. Explore. Preserve.
              </p>
              <p className="mt-2 text-xs text-[#FFFDF7]/65 tracking-wide">
                Karnataka Cultural Heritage Platform
              </p>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
