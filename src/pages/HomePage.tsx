import { HeroSection } from '../components/home/HeroSection';
import { DailyDiscoverySection } from '../components/home/DailyDiscoverySection';
import { HomepageMapSection } from '../components/home/HomepageMapSection';
import { IntroSection } from '../components/home/IntroSection';
import { FeaturedCategories } from '../components/home/FeaturedCategories';
import { FeaturedDestinations } from '../components/home/FeaturedDestinations';
import { FestivalsAndArtsSection } from '../components/home/FestivalsAndArtsSection';
import { CulinaryAndCraftsSection } from '../components/home/CulinaryAndCraftsSection';
import { AboutTeaserSection } from '../components/home/AboutTeaserSection';

export function HomePage() {
  return (
    <>
      <HeroSection />
      <DailyDiscoverySection />
      <HomepageMapSection />
      <IntroSection />
      <FeaturedCategories />
      <FeaturedDestinations />
      <FestivalsAndArtsSection />
      <CulinaryAndCraftsSection />
      <AboutTeaserSection />
    </>
  );
}
