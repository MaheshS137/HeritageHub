import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  ExternalLink,
  Globe,
  MapPin,
  PenTool,
  Route,
} from 'lucide-react';
import { useDistrictArchive } from '../hooks/useDistrictArchive';
import { resolveHeritageImage } from '../data/imageAssets';
import { HeritageImage } from '../components/HeritageImage';
import { PhotoCredit } from '../components/PhotoCredit';
import {
  RevealSection,
  StaggerGrid,
  StaggerItem,
} from '../components/motion/MotionPrimitives';
import { CulturalRecordCard } from '../components/culture/CulturalRecordCard';
import { UnavailableNotice } from '../components/culture/UnavailableNotice';
import { KarnatakaHeritageTree } from '../components/district/KarnatakaHeritageTree';
import {
  buildDistrictHeritageTree,
  type DbMonumentItem,
  type DistrictArticleItem,
} from '../lib/districtTreeData';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/I18nContext';

export function DistrictDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { status, districts, categories, records, errorMessage, retry } = useDistrictArchive();
  const {
    user,
    favoriteDistrictIds,
    toggleFavoriteDistrict,
    recordRecentView,
  } = useAuth();
  const { lang, t, translateDistrict, translateRegion, translateCategory } = useI18n();

  const [extraMonuments, setExtraMonuments] = useState<DbMonumentItem[]>([]);
  const [districtArticles, setDistrictArticles] = useState<DistrictArticleItem[]>([]);

  // Allow direct /district-explorer route to default cleanly to Mysuru (or ?district=...)
  const resolvedId = id || searchParams.get('district') || 'mysuru';
  const district = districts.find((d) => d.id === resolvedId) ?? (!id ? districts[0] : undefined);

  useEffect(() => {
    const targetId = district?.id;
    if (!targetId) return;
    let active = true;
    Promise.all([
      fetch(`/api/heritage/monuments?districtId=${encodeURIComponent(targetId)}`).then((r) =>
        r.ok ? r.json() : { monuments: [] },
      ),
      fetch(`/api/heritage/articles?district=${encodeURIComponent(targetId)}`).then((r) =>
        r.ok ? r.json() : { articles: [] },
      ),
    ])
      .then(([mData, aData]) => {
        if (!active) return;
        setExtraMonuments(mData.monuments || []);
        setDistrictArticles(aData.articles || []);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [district?.id]);

  useEffect(() => {
    if (!district) return;
    recordRecentView({
      itemType: 'district',
      itemId: district.id,
      itemTitle: `${district.name} — ${district.monumentName}`,
      districtId: district.id,
      imageUrl: district.monumentImageKey,
      routePath: `/district/${district.id}`,
    });
  }, [district, recordRecentView]);

  const districtRecords = useMemo(() => {
    if (!district) return [];
    return records.filter((r) => r.district.toLowerCase() === district.name.toLowerCase());
  }, [district, records]);

  const treeBranches = useMemo(() => {
    if (!district) return [];
    return buildDistrictHeritageTree(district, districtRecords, extraMonuments, districtArticles);
  }, [district, districtRecords, extraMonuments, districtArticles]);

  if (status === 'loading') {
    return (
      <div className="bg-[#FFFDF7] py-20 px-5 sm:px-8" aria-busy="true">
        <div className="max-w-[1240px] mx-auto space-y-6">
          <div className="h-12 w-1/2 bg-[#EADEC8] animate-pulse rounded-md" />
          <div className="h-96 bg-[#EADEC8] animate-pulse rounded-2xl" />
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="bg-[#FFFDF7] py-20 px-5 sm:px-8">
        <UnavailableNotice
          title="Unable to Load District Explorer"
          message={errorMessage ?? 'District archive data failed to load.'}
          onReset={retry}
          resetLabel="Retry Loading District"
        />
      </div>
    );
  }

  if (!district) {
    return (
      <div className="bg-[#FFFDF7] py-20 px-5 sm:px-8">
        <UnavailableNotice
          title="District Not Found"
          message="The requested Karnataka district identifier was not recognized."
          detail="Use the Interactive Karnataka Map to select any of the 31 official districts."
        />
        <div className="mt-6 text-center">
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] bg-[#C92332] hover:bg-[#941D2A] rounded-md"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Open Explore Karnataka Map</span>
          </Link>
        </div>
      </div>
    );
  }

  const trDistrict = translateDistrict(district);
  const categoryMap = new Map(categories.map((c) => [c.slug, translateCategory(c).title]));
  const relatedDistricts = districts
    .filter((d) => d.id !== district.id && (d.region === district.region || d.documented))
    .slice(0, 4);

  const galleryKeys = Array.from(
    new Set([
      ...(district.monumentImageKey ? [district.monumentImageKey] : []),
      ...(district.galleryImages ?? []),
      ...(district.images ?? []),
    ]),
  );

  const isDistrictSaved = favoriteDistrictIds.has(district.id);
  const bannerPhotoUrl = resolveHeritageImage(district.monumentImageKey);

  return (
    <article className="bg-[#FFFDF7] min-h-screen">
      {/* District Banner Header */}
      <header className="relative border-b border-[#EADEC8] bg-[#201C1B] text-[#FFFDF7] overflow-hidden">
        {bannerPhotoUrl && (
          <img
            src={bannerPhotoUrl}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-35"
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(100deg, rgba(32,28,27,0.92) 0%, rgba(32,28,27,0.78) 58%, rgba(148,29,42,0.58) 100%)',
          }}
        />

        <div className="relative max-w-[1240px] mx-auto px-5 sm:px-8 py-10 lg:py-14">
          {/* Top Action & District Switcher Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#FFFDF7]/15">
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#F8C928] hover:text-[#FFFDF7] transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Interactive Karnataka Map</span>
            </Link>

            <div className="flex flex-wrap items-center gap-3">
              {/* Quick Switch Across All 31 Districts */}
              <label className="inline-flex items-center gap-2 text-xs text-[#FFFDF7]/85">
                <span className="hidden sm:inline font-medium">Switch District:</span>
                <select
                  aria-label="Switch Karnataka District"
                  value={district.id}
                  onChange={(e) => navigate(`/district/${e.target.value}`)}
                  className="bg-[#201C1B]/90 text-[#FFFDF7] border border-[#F8C928]/50 rounded-md px-3 py-1.5 text-xs font-medium focus:outline-none focus:border-[#F8C928] cursor-pointer"
                >
                  {districts.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.region})
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                onClick={async () => {
                  if (!user) {
                    navigate('/auth');
                    return;
                  }
                  await toggleFavoriteDistrict({
                    districtId: district.id,
                    districtName: district.name,
                    region: district.region,
                    imageUrl: district.monumentImageKey,
                  });
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isDistrictSaved
                    ? 'bg-[#F8C928] text-[#201C1B] border-[#F8C928]'
                    : 'bg-[#FFFDF7]/10 text-[#FFFDF7] border-[#FFFDF7]/30 hover:border-[#F8C928]'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isDistrictSaved ? t('map.savedFavorite') : 'Save District'}</span>
              </button>

              <Link
                to={`/trip-planner?district=${encodeURIComponent(district.id)}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md bg-[#C92332] hover:bg-[#941D2A] text-[#FFFFFF] whitespace-nowrap shrink-0 transition-colors"
              >
                <Route className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add to Trip Planner</span>
              </Link>

              <Link
                to={`/explore?district=${encodeURIComponent(district.id)}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFFDF7]/90 hover:text-[#F8C928] whitespace-nowrap shrink-0"
              >
                <MapPin className="w-3.5 h-3.5 text-[#F8C928]" aria-hidden="true" />
                <span>Locate on Map</span>
              </Link>
            </div>
          </div>

          {/* District Identity & Introduction */}
          <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8">
              <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] uppercase text-[#F8C928]">
                <span className="inline-block w-4 h-[2px] bg-[#C92332]" aria-hidden="true" />
                <span>
                  {translateRegion(district.region)} · {district.division} Division
                </span>
              </p>
              <h1 className="mt-2.5 font-serif text-4xl sm:text-5xl font-medium text-[#FFFDF7] leading-[1.08]">
                {trDistrict.name}
              </h1>
              <p className="mt-3.5 text-sm sm:text-base text-[#FFFDF7]/85 leading-relaxed max-w-[66ch]">
                {district.description}
              </p>

              {lang !== 'en' && (
                <div className="mt-4 inline-flex items-center gap-2 rounded-md border border-[#F8C928]/35 bg-[#201C1B]/60 px-3.5 py-1.5 text-xs font-medium text-[#F8C928]">
                  <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{t('culture.englishFallbackNote')}</span>
                </div>
              )}
            </div>

            <div className="lg:col-span-4 lg:text-right space-y-1.5 text-xs text-[#FFFDF7]/80">
              <p className="uppercase tracking-[0.16em] text-[#F8C928] font-semibold">
                Signature Landmark
              </p>
              <p className="font-serif text-xl text-[#FFFDF7]">{trDistrict.monumentName}</p>
              <p className="tabular-nums">
                {district.monumentLocation} · {district.monumentLat.toFixed(4)}° N,{' '}
                {district.monumentLng.toFixed(4)}° E
              </p>
            </div>
          </div>

          {district.geoBoundaryNote && (
            <p className="mt-5 text-xs text-[#FFFDF7]/80 border-t border-[#FFFDF7]/15 pt-4 max-w-3xl">
              <strong className="text-[#F8C928]">Geographic Note:</strong>{' '}
              {district.geoBoundaryNote}
            </p>
          )}
        </div>
      </header>

      {/* PRIMARY EXPERIENCE: LIVING KARNATAKA HERITAGE TREE EXPLORER */}
      <section className="py-12 lg:py-16 border-b border-[#EADEC8]">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
          <KarnatakaHeritageTree
            district={district}
            branches={treeBranches}
            translatedDistrictName={trDistrict.name}
          />
        </div>
      </section>

      {/* Historical Chronicle, Gallery & Primary Source References */}
      <section className="py-14 lg:py-16 border-b border-[#EADEC8] bg-[#FFFFFF]">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6 space-y-5">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#941D2A]">
                Historical Background &amp; Context
              </p>
              <h2 className="mt-1.5 font-serif text-2xl sm:text-3xl font-medium text-[#292522]">
                Chronicle of {trDistrict.name}
              </h2>
            </div>
            <p className="text-base text-[#77716B] leading-[1.8]">
              {district.history || 'Historical overview currently awaiting expanded citations.'}
            </p>

            {district.sources.length > 0 && (
              <div className="pt-4 border-t border-[#EADEC8]">
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#941D2A] mb-3">
                  Archival &amp; Institutional Sources
                </p>
                <ul className="space-y-2.5 text-sm">
                  {district.sources.map((src) => (
                    <li key={src.title} className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <span className="font-medium text-[#292522]">{src.title}</span>
                        <span className="text-xs text-[#77716B]"> · {src.organization}</span>
                      </div>
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#C92332] hover:underline whitespace-nowrap shrink-0"
                      >
                        <span>Source</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="lg:col-span-6">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#941D2A] mb-3">
              District Heritage Photo Gallery
            </p>
            <div
              className={`grid gap-4 ${
                galleryKeys.length > 1 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
              }`}
            >
              {galleryKeys.map((imgKey, idx) => (
                <div key={`${imgKey}-${idx}`} className="space-y-1.5">
                  <HeritageImage
                    src={resolveHeritageImage(imgKey)}
                    alt={`${district.name} District cultural heritage photograph ${idx + 1}`}
                    zoomOnHover
                    containerClassName="aspect-[4/3] w-full rounded-xl border border-[#EADEC8]"
                  />
                  <PhotoCredit imageKey={imgKey} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Published Journalist Articles for This District */}
      {districtArticles.length > 0 && (
        <section className="py-14 lg:py-16 border-b border-[#EADEC8] bg-[#FBF6E8]">
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#941D2A] mb-2">
              Community Dispatch
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#292522] mb-8">
              {t('culture.communityArticlesTitle')}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {districtArticles.map((art) => (
                <Link
                  key={art.id}
                  to={`/article/${art.slug}`}
                  className="group bg-[#FFFFFF] border border-[#EADEC8] hover:border-[#C92332] rounded-xl overflow-hidden flex flex-col justify-between"
                >
                  {art.cover_image_url && (
                    <HeritageImage
                      src={resolveHeritageImage(art.cover_image_url)}
                      alt={art.title}
                      zoomOnHover
                      containerClassName="aspect-[16/10] w-full"
                    />
                  )}
                  <div className="p-6 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-[#941D2A]">{art.category_title}</p>
                      <h3 className="mt-1.5 font-serif text-xl font-medium text-[#292522] group-hover:text-[#941D2A]">
                        {art.title}
                      </h3>
                      <p className="mt-2 text-sm text-[#77716B] line-clamp-3">
                        {art.short_description}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-[#EADEC8] flex items-center justify-between text-xs text-[#77716B]">
                      <span className="inline-flex items-center gap-1">
                        <PenTool className="w-3.5 h-3.5 text-[#C92332]" aria-hidden="true" />
                        {art.author_name}
                      </span>
                      <span className="font-semibold text-[#C92332]">Read Feature →</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Verified Cultural Records for This District */}
      {districtRecords.length > 0 && (
        <RevealSection className="py-14 lg:py-16 border-b border-[#EADEC8] bg-[#FFFDF7]">
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
            <div className="flex items-end justify-between gap-4 pb-6 border-b border-[#EADEC8]">
              <div>
                <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#941D2A] mb-2">
                  Detailed Citations
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#292522]">
                  Verified Cultural Records in {trDistrict.name}
                </h2>
              </div>
              <Link
                to={`/culture?district=${encodeURIComponent(district.name)}`}
                className="editorial-link text-sm font-semibold text-[#C92332] whitespace-nowrap shrink-0"
              >
                Filter in Cultural Archive →
              </Link>
            </div>

            <StaggerGrid className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {districtRecords.map((rec) => (
                <StaggerItem key={rec.id}>
                  <CulturalRecordCard
                    record={rec}
                    categoryTitle={categoryMap.get(rec.categorySlug) ?? rec.categorySlug}
                  />
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </RevealSection>
      )}

      {/* Related Districts */}
      <RevealSection className="py-14 lg:py-16 bg-[#FBF6E8]">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
          <div className="flex items-end justify-between gap-4 pb-6 border-b border-[#EADEC8]">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#941D2A] mb-2">
                Continue Exploring Karnataka
              </p>
              <h2 className="font-serif text-2xl font-medium text-[#292522]">
                Related &amp; Regional Districts
              </h2>
            </div>
            <Link
              to="/explore"
              className="editorial-link text-sm font-semibold text-[#C92332] whitespace-nowrap shrink-0"
            >
              View All 31 Districts →
            </Link>
          </div>

          <StaggerGrid className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {relatedDistricts.map((rel) => {
              const trRel = translateDistrict(rel);
              return (
                <StaggerItem key={rel.id}>
                  <Link
                    to={`/district/${rel.id}`}
                    className="group h-full p-5 bg-[#FFFFFF] border border-[#EADEC8] hover:border-[#C92332] rounded-xl shadow-[0_4px_12px_rgba(32,28,27,0.03)] hover:shadow-[0_10px_24px_rgba(148,29,42,0.09)] hover:-translate-y-1 transition-[transform,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] flex flex-col justify-between gap-3"
                  >
                    <div>
                      <p className="text-xs text-[#77716B]">{translateRegion(rel.region)}</p>
                      <h3 className="mt-1 font-serif text-lg font-medium text-[#292522] group-hover:text-[#941D2A] transition-colors">
                        {trRel.name}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-[#941D2A] truncate">
                        {trRel.monumentName}
                      </p>
                      <p className="mt-2 text-xs text-[#77716B] line-clamp-2">{rel.description}</p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C92332]">
                      <span>{t('map.exploreDistrict')}</span>
                      <ArrowRight
                        className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </Link>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </RevealSection>
    </article>
  );
}
