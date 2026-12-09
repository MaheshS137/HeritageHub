import { useEffect, useRef, type ReactNode } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type HTMLMotionProps,
} from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export const HERITAGE_EASE = [0.16, 1, 0.3, 1] as const;

export const HERITAGE_SPRING = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 30,
  mass: 0.85,
};

export const HERITAGE_VIEWPORT = {
  once: true,
  amount: 'some' as const,
};

interface RevealSectionProps extends HTMLMotionProps<'section'> {
  children: ReactNode;
  delay?: number;
}

export function RevealSection({
  children,
  delay = 0,
  className = '',
  ...rest
}: RevealSectionProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={HERITAGE_VIEWPORT}
      transition={{ duration: 0.48, delay, ease: HERITAGE_EASE }}
      className={className}
      {...rest}
    >
      {children}
    </motion.section>
  );
}

interface RevealBlockProps extends HTMLMotionProps<'div'> {
  children: ReactNode;
  delay?: number;
}

export function RevealBlock({
  children,
  delay = 0,
  className = '',
  ...rest
}: RevealBlockProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={HERITAGE_VIEWPORT}
      transition={{ duration: 0.44, delay, ease: HERITAGE_EASE }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

interface StaggerGridProps {
  children: ReactNode;
  className?: string;
  staggerDelay?: number;
}

export function StaggerGrid({
  children,
  className = '',
  staggerDelay = 0.06,
}: StaggerGridProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={HERITAGE_VIEWPORT}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
            delayChildren: 0.04,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface StaggerItemProps {
  children: ReactNode;
  className?: string;
}

export function StaggerItem({ children, className = '' }: StaggerItemProps) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 16 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.42, ease: HERITAGE_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface PageTransitionProps {
  routeKey: string;
  children: ReactNode;
}

export function PageTransition({ routeKey, children }: PageTransitionProps) {
  return (
    <motion.div
      key={routeKey}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.34, ease: HERITAGE_EASE }}
    >
      {children}
    </motion.div>
  );
}

export function ScrollProgressBar({ className = '' }: { className?: string }) {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  if (prefersReduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className={`h-[2px] w-full bg-gradient-to-r from-[#C92332] via-[#F8C928] to-[#941D2A] pointer-events-none ${className}`}
    />
  );
}

interface ParallaxFrameProps {
  children: ReactNode;
  className?: string;
  offsetPx?: number;
}

export function ParallaxFrame({
  children,
  className = '',
  offsetPx = 28,
}: ParallaxFrameProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-offsetPx, offsetPx]);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.div
        style={prefersReduced ? undefined : { y, scale: 1.07 }}
        className="w-full h-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

interface GsapParallaxFrameProps {
  children: ReactNode;
  className?: string;
  yPercent?: number;
}

/**
 * GSAP ScrollTrigger-powered subtle editorial parallax container.
 * Uses GPU transforms only and cleanly reverts on unmount or reduced motion.
 */
export function GsapParallaxFrame({
  children,
  className = '',
  yPercent = 8,
}: GsapParallaxFrameProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mediaRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const media = mediaRef.current;
    if (!container || !media) return;

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        media,
        { yPercent: -yPercent, scale: 1.08 },
        {
          yPercent,
          scale: 1.08,
          ease: 'none',
          scrollTrigger: {
            trigger: container,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.65,
          },
        },
      );
    });

    return () => {
      mm.revert();
    };
  }, [yPercent]);

  return (
    <div ref={containerRef} className={`relative overflow-hidden ${className}`}>
      <div ref={mediaRef} className="w-full h-full will-change-transform">
        {children}
      </div>
    </div>
  );
}
