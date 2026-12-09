import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { OpeningExperience } from './OpeningExperience';
import { PageTransition, ScrollProgressBar } from './motion/MotionPrimitives';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.replace('#', ''));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF7] text-[#292522]">
      <ScrollProgressBar className="fixed top-0 left-0 right-0 z-[60] hh-no-print" />
      <OpeningExperience />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#C92332] focus:text-[#FFFFFF] focus:text-sm focus:font-semibold focus:rounded-md"
      >
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" className="flex-1">
        <PageTransition routeKey={pathname}>{children}</PageTransition>
      </main>
      <Footer />
    </div>
  );
}
