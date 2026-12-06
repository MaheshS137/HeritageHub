import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Compass,
  Heart,
  History,
  MapPin,
  Mic,
  Route,
  Share2,
  Sparkles,
  Stamp,
} from 'lucide-react';
import {
  formatLocalDateKey,
  getDiscoveryForDateKey,
  getRecentDiscoveries,
  type DailyDiscoveryItem,
} from '../../data/dailyDiscovery';
import { resolveHeritageImage } from '../../data/imageAssets';
import { useAuth } from '../../context/AuthContext';
import { HeritageImage } from '../HeritageImage';

function formatReadableDate(dateKey: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!match) return dateKey;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return date.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function DailyDiscoverySection() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const initialDateKey = useMemo(() => formatLocalDateKey(), []);
  const [todayItem, setTodayItem] = useState<DailyDiscoveryItem>(() =>
    getDiscoveryForDateKey(initialDateKey),
  );
  const [recentItems, setRecentItems] = useState<DailyDiscoveryItem[]>(() =>
    getRecentDiscoveries(10),
  );
  const [selectedItem, setSelectedItem] = useState<DailyDiscoveryItem>(() =>
    getDiscoveryForDateKey(initialDateKey),
  );
  const [showArchive, setShowArchive] = useState(false);
  const [savedIds, setSavedIds] = useState<Set<string>>(() => new Set());
  const [savingId, setSavingId] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/platform/daily-discovery?date=${encodeURIComponent(initialDateKey)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.today) return;
        setTodayItem(data.today);
        setSelectedItem((prev) => (prev.dateKey === initialDateKey ? data.today : prev));
        if (Array.isArray(data.recent) && data.recent.length > 0) {
          setRecentItems(data.recent);
        }
      })
      .catch(() => {
        // Deterministic local fallback already active
      });
    return () => {
      active = false;
    };
  }, [initialDateKey]);

  const activeImageUrl = resolveHeritageImage(selectedItem.imageKey);
  const isTodaySelected = selectedItem.dateKey === todayItem.dateKey;
  const isSaved = savedIds.has(selectedItem.id);

  const handleSaveFavorite = async () => {
    if (!user) {
      navigate('/auth');
      return;
    }
    setSavingId(selectedItem.id);
    setSaveMessage(null);
    try {
      const monumentId = selectedItem.monumentId || selectedItem.id;
      const res = await fetch('/api/user/favorites/monuments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          monumentId,
          monumentName: selectedItem.title,
          districtId: selectedItem.districtId,
          districtName: selectedItem.districtName,
          imageUrl: activeImageUrl,
        }),
      });
      if (res.ok) {
        setSavedIds((prev) => {
          const next = new Set(prev);
          next.add(selectedItem.id);
          return next;
        });
        setSaveMessage('Saved to your Heritage Favorites.');
      } else {
        setSaveMessage('Could not save right now. Please try again.');
      }
    } catch {
      setSaveMessage('Network error while saving favorite.');
    } finally {
      setSavingId(null);
    }
  };

  const shareHref = `/community?shareTitle=${encodeURIComponent(
    `Heritage Discovery: ${selectedItem.title}`,
  )}&shareNote=${encodeURIComponent(
    `${selectedItem.summary} (${selectedItem.districtName} District)`,
  )}&shareDistrict=${encodeURIComponent(selectedItem.districtName)}`;

  const plannerHref = `/trip-planner?district=${encodeURIComponent(selectedItem.districtId)}`;

  return (
    <section
      aria-labelledby="daily-discovery-heading"
      className="bg-[#FFFDF7] border-b border-[#EADEC8]"
    >
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-16 lg:py-20">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#941D2A]">
              <Sparkles className="w-3.5 h-3.5 text-[#C92332]" aria-hidden="true" />
              <span>Daily Curated Spotlight</span>
            </p>
            <h2
              id="daily-discovery-heading"
              className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-[#201C1B] tracking-tight"
            >
              Heritage Discovery of the Day
            </h2>
          </div>
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#5C5650] bg-[#FBF6E8] border border-[#EADEC8] px-3.5 py-2 rounded-md self-start md:self-auto">
            <CalendarDays className="w-4 h-4 text-[#C92332]" aria-hidden="true" />
            <span>{formatReadableDate(selectedItem.dateKey)}</span>
            {!isTodaySelected && (
              <button
                type="button"
                onClick={() => {
                  setSelectedItem(todayItem);
                  setSaveMessage(null);
                }}
                className="ml-2 text-[#941D2A] underline font-semibold hover:text-[#C92332] cursor-pointer"
              >
                Return to Today
              </button>
            )}
          </div>
        </div>

        {/* Main Featured Discovery Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-xl overflow-hidden border border-[#EADEC8] bg-[#FFFFFF] shadow-[0_14px_38px_rgba(32,28,27,0.07)]">
          {/* Left: High-Resolution Photograph */}
          <div className="lg:col-span-6 relative min-h-[290px] sm:min-h-[360px] bg-[#201C1B]">
            <HeritageImage
              src={activeImageUrl}
              alt={selectedItem.title}
              containerClassName="w-full h-full min-h-[290px] sm:min-h-[360px]"
              className="w-full h-full object-cover"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#201C1B]/80 via-[#201C1B]/15 to-transparent pointer-events-none" />
            <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] bg-[#F8C928] text-[#201C1B] rounded-sm shadow-xs">
                {selectedItem.category}
              </span>
              <span className="px-3 py-1 text-[11px] font-semibold bg-[#201C1B]/85 text-[#FFFDF7] rounded-sm inline-flex items-center gap-1.5 backdrop-blur-xs">
                <MapPin className="w-3 h-3 text-[#F8C928]" aria-hidden="true" />
                <span>{selectedItem.districtName}</span>
              </span>
            </div>
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-[11px] text-[#FFFDF7]/85">
              <span>{isTodaySelected ? 'Featured Today across HeritageHub' : `Archive Pick · ${selectedItem.dateKey}`}</span>
              <span className="opacity-80">Karnataka Heritage Archive</span>
            </div>
          </div>

          {/* Right: Editorial Details & Actions */}
          <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between bg-[#FFFFFF]">
            <div>
              <div className="h-1 w-14 bg-gradient-to-r from-[#C92332] to-[#F8C928] rounded-full mb-5" />
              <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#201C1B] leading-snug">
                {selectedItem.title}
              </h3>
              <p className="mt-4 text-sm sm:text-base text-[#524C47] leading-relaxed">
                {selectedItem.summary}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-[#6B645D]">
                <Link
                  to={`/district/${selectedItem.districtId}`}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#941D2A] hover:text-[#C92332] underline underline-offset-4"
                >
                  <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Open {selectedItem.districtName} Living Tree</span>
                </Link>
                {selectedItem.storySlug && (
                  <Link
                    to={`/stories/${selectedItem.storySlug}`}
                    className="inline-flex items-center gap-1.5 font-semibold text-[#941D2A] hover:text-[#C92332] underline underline-offset-4"
                  >
                    <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Read Story Mode</span>
                  </Link>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-8 pt-6 border-t border-[#EADEC8] space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  to={selectedItem.explorePath}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] bg-[#C92332] hover:bg-[#941D2A] text-[#FFFFFF] rounded-md transition-colors"
                >
                  <span>Explore More</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>

                <button
                  type="button"
                  disabled={savingId === selectedItem.id}
                  onClick={handleSaveFavorite}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                    isSaved
                      ? 'bg-[#FBF6E8] border-[#C92332] text-[#941D2A]'
                      : 'bg-[#FFFDF7] border-[#EADEC8] text-[#292522] hover:border-[#C92332] hover:text-[#941D2A]'
                  }`}
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${isSaved ? 'fill-[#C92332] text-[#C92332]' : 'text-[#C92332]'}`}
                    aria-hidden="true"
                  />
                  <span>{isSaved ? 'Saved' : 'Save Favorite'}</span>
                </button>

                <Link
                  to={shareHref}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold rounded-md border border-[#EADEC8] bg-[#FFFDF7] text-[#292522] hover:border-[#C92332] hover:text-[#941D2A] transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5 text-[#C92332]" aria-hidden="true" />
                  <span>Share to Community</span>
                </Link>

                <Link
                  to={plannerHref}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold rounded-md border border-[#EADEC8] bg-[#FFFDF7] text-[#292522] hover:border-[#C92332] hover:text-[#941D2A] transition-colors"
                >
                  <Route className="w-3.5 h-3.5 text-[#C92332]" aria-hidden="true" />
                  <span>Add to Trip Planner</span>
                </Link>
              </div>

              {saveMessage && (
                <p className="text-xs font-medium text-[#941D2A]" role="status">
                  {saveMessage}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Previous Discoveries Drawer Toggle */}
        <div className="mt-5">
          <button
            type="button"
            onClick={() => setShowArchive((prev) => !prev)}
            aria-expanded={showArchive}
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#941D2A] hover:text-[#C92332] transition-colors cursor-pointer"
          >
            {showArchive ? (
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            )}
            <span>
              {showArchive
                ? 'Hide Previous Discoveries'
                : `Browse Previous Discoveries (${recentItems.length} Days)`}
            </span>
          </button>

          {showArchive && (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {recentItems.map((item) => {
                const thumbUrl = resolveHeritageImage(item.imageKey);
                const isSelected = item.dateKey === selectedItem.dateKey;
                return (
                  <button
                    key={item.dateKey}
                    type="button"
                    onClick={() => {
                      setSelectedItem(item);
                      setSaveMessage(null);
                    }}
                    className={`text-left rounded-lg border overflow-hidden transition-all cursor-pointer group ${
                      isSelected
                        ? 'border-[#C92332] ring-2 ring-[#F8C928]/60 bg-[#FBF6E8]'
                        : 'border-[#EADEC8] bg-[#FFFFFF] hover:border-[#C92332]/60'
                    }`}
                  >
                    <div className="h-24 w-full overflow-hidden bg-[#201C1B] relative">
                      <img
                        src={thumbUrl}
                        alt={item.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 text-[10px] font-semibold bg-[#201C1B]/85 text-[#F8C928] rounded-xs">
                        {item.dateKey}
                      </span>
                    </div>
                    <div className="p-2.5">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#941D2A]">
                        {item.category}
                      </p>
                      <p className="mt-0.5 font-serif text-xs font-semibold text-[#201C1B] line-clamp-2">
                        {item.title}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Seamless Gateway Strip to Interactive Platform Pillars */}
        <div className="mt-10 pt-8 border-t border-[#EADEC8] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            to="/timeline"
            className="group p-4 rounded-lg border border-[#EADEC8] bg-[#FBF6E8]/70 hover:bg-[#FFFFFF] hover:border-[#C92332] transition-colors flex items-start gap-3"
          >
            <span className="w-9 h-9 rounded-md bg-[#C92332] text-[#F8C928] flex items-center justify-center shrink-0">
              <History className="w-4 h-4" aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-serif text-sm font-semibold text-[#201C1B] group-hover:text-[#941D2A]">
                Karnataka Through Time
              </h3>
              <p className="mt-0.5 text-xs text-[#6B645D] leading-snug">
                Scrub 11 historical eras from Kadambas to Modern Karnataka.
              </p>
            </div>
          </Link>

          <Link
            to="/stories"
            className="group p-4 rounded-lg border border-[#EADEC8] bg-[#FBF6E8]/70 hover:bg-[#FFFFFF] hover:border-[#C92332] transition-colors flex items-start gap-3"
          >
            <span className="w-9 h-9 rounded-md bg-[#C92332] text-[#F8C928] flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4" aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-serif text-sm font-semibold text-[#201C1B] group-hover:text-[#941D2A]">
                Story Mode
              </h3>
              <p className="mt-0.5 text-xs text-[#6B645D] leading-snug">
                Cinematic 6-chapter journeys with EN/KN/HI voice narration.
              </p>
            </div>
          </Link>

          <Link
            to="/voices"
            className="group p-4 rounded-lg border border-[#EADEC8] bg-[#FBF6E8]/70 hover:bg-[#FFFFFF] hover:border-[#C92332] transition-colors flex items-start gap-3"
          >
            <span className="w-9 h-9 rounded-md bg-[#C92332] text-[#F8C928] flex items-center justify-center shrink-0">
              <Mic className="w-4 h-4" aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-serif text-sm font-semibold text-[#201C1B] group-hover:text-[#941D2A]">
                Voices of Karnataka
              </h3>
              <p className="mt-0.5 text-xs text-[#6B645D] leading-snug">
                Community folklore, family recipes, and regional traditions.
              </p>
            </div>
          </Link>

          <Link
            to="/passport"
            className="group p-4 rounded-lg border border-[#EADEC8] bg-[#FBF6E8]/70 hover:bg-[#FFFFFF] hover:border-[#C92332] transition-colors flex items-start gap-3"
          >
            <span className="w-9 h-9 rounded-md bg-[#C92332] text-[#F8C928] flex items-center justify-center shrink-0">
              <Stamp className="w-4 h-4" aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-serif text-sm font-semibold text-[#201C1B] group-hover:text-[#941D2A]">
                My Heritage Passport
              </h3>
              <p className="mt-0.5 text-xs text-[#6B645D] leading-snug">
                Record visited monuments, track 31 districts, and earn badges.
              </p>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
