import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  Award,
  Bookmark,
  Calendar,
  CheckCircle2,
  Compass,
  Copy,
  Globe,
  ImagePlus,
  Loader2,
  Lock,
  MapPin,
  Plus,
  Share2,
  Stamp,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useDistrictArchive } from '../hooks/useDistrictArchive';
import { resolveHeritageImage } from '../data/imageAssets';
import { invalidateVisitedCache } from '../components/passport/MarkAsVisitedButton';

interface PassportVisit {
  id: string;
  destinationKey: string;
  destinationType: 'monument' | 'district' | 'culture' | 'story';
  destinationName: string;
  districtId: string;
  districtName: string;
  categoryTag: string;
  visitedDate: string;
  personalNote: string;
  photoUrl: string;
  createdAt: string;
}

interface PassportBadge {
  id: string;
  name: string;
  description: string;
  earned: boolean;
  progress: number;
  target: number;
  criteriaNote: string;
}

interface PassportData {
  holder: {
    id: string;
    fullName: string;
    role: string;
    bioIntro: string;
    avatarUrl: string;
    homeDistrict: string;
    interests: string[];
    memberSince: string;
    email?: string;
  };
  settings: {
    isPublic: boolean;
    tagline: string;
    sharePath: string;
  };
  stats: {
    visitedDestinationsCount: number;
    visitedDistrictsCount: number;
    totalDistricts: number;
    tripsPlannedCount: number;
    approvedVoicesCount: number;
    communityPostsCount: number;
    uploadedPhotosCount: number;
    favoritesCount: number;
    earnedBadgesCount: number;
    totalBadgesCount: number;
  };
  visitedDistrictIds: string[];
  visits: PassportVisit[];
  favoriteMonuments: Array<{
    monumentId: string;
    monumentName: string;
    districtId: string;
    districtName: string;
    imageUrl: string;
  }>;
  badges: PassportBadge[];
}

export function PassportPage() {
  const { accountId } = useParams<{ accountId?: string }>();
  const isPublicView = Boolean(accountId);
  const { user } = useAuth();
  const { districts } = useDistrictArchive();

  const [passport, setPassport] = useState<PassportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Explicit Log New Visit Form
  const [showLogForm, setShowLogForm] = useState(false);
  const [visitDistrictId, setVisitDistrictId] = useState('vijayanagara');
  const [visitSiteName, setVisitSiteName] = useState('');
  const [visitCategoryTag, setVisitCategoryTag] = useState('monument');
  const [visitDate, setVisitDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [visitNote, setVisitNote] = useState('');
  const [visitPhotoUrl, setVisitPhotoUrl] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [savingVisit, setSavingVisit] = useState(false);

  // Settings (Public sharing toggle & passport tagline)
  const [taglineInput, setTaglineInput] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const loadPassport = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const endpoint = isPublicView
        ? `/api/passport/public/${encodeURIComponent(accountId!)}`
        : '/api/passport/me';
      if (!isPublicView && !user) {
        setPassport(null);
        setLoading(false);
        return;
      }
      const res = await fetch(endpoint);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not load Heritage Passport.');
        setPassport(null);
        return;
      }
      setPassport(data);
      setTaglineInput(data.settings?.tagline || '');
    } catch {
      setError('Network error while loading Heritage Passport.');
    } finally {
      setLoading(false);
    }
  }, [isPublicView, accountId, user]);

  useEffect(() => {
    loadPassport();
  }, [loadPassport]);

  const visitedDistrictSet = useMemo(
    () => new Set(passport?.visitedDistrictIds || []),
    [passport],
  );

  const coveragePercent = useMemo(() => {
    if (!passport || !passport.stats.totalDistricts) return 0;
    return Math.round(
      (passport.stats.visitedDistrictsCount / passport.stats.totalDistricts) * 100,
    );
  }, [passport]);

  const handleUploadVisitPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await fetch('/api/passport/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (res.ok) {
        setVisitPhotoUrl(data.url);
      } else {
        setError(data.error || 'Could not upload photo.');
      }
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleLogVisit = async (e: FormEvent) => {
    e.preventDefault();
    const chosenDistrict = districts.find((d) => d.id === visitDistrictId);
    const siteName = visitSiteName.trim() || chosenDistrict?.monumentName || chosenDistrict?.name || '';
    if (!siteName) return;

    setSavingVisit(true);
    setError(null);
    try {
      const slugKey = siteName.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 50);
      const res = await fetch('/api/passport/visits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          destinationKey: `monument:${visitDistrictId}:${slugKey}`,
          destinationType: 'monument',
          destinationName: siteName,
          districtId: visitDistrictId,
          districtName: chosenDistrict?.name || visitDistrictId,
          categoryTag: visitCategoryTag,
          visitedDate: visitDate,
          personalNote: visitNote,
          photoUrl: visitPhotoUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not save visit.');
        return;
      }
      invalidateVisitedCache();
      setPassport(data);
      setVisitSiteName('');
      setVisitNote('');
      setVisitPhotoUrl('');
      setShowLogForm(false);
      setNotice(`Stamp added! "${siteName}" has been recorded in your Heritage Passport.`);
    } finally {
      setSavingVisit(false);
    }
  };

  const handleDeleteVisit = async (visitId: string) => {
    const res = await fetch(`/api/passport/visits/${encodeURIComponent(visitId)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      const data = await res.json();
      invalidateVisitedCache();
      setPassport(data);
      setNotice('Visit record removed from your passport.');
    }
  };

  const handleUpdateSharing = async (nextPublic: boolean) => {
    if (!passport) return;
    setSavingSettings(true);
    try {
      const res = await fetch('/api/passport/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isPublic: nextPublic,
          tagline: taglineInput,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setPassport(data);
        setNotice(
          nextPublic
            ? 'Public Passport Sharing enabled. Your email and private details remain hidden.'
            : 'Passport set to private.',
        );
      }
    } finally {
      setSavingSettings(false);
    }
  };

  const handleCopyShareLink = async () => {
    if (!passport) return;
    const url = `${window.location.origin}${passport.settings.sharePath}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      setNotice(`Shareable Passport URL: ${url}`);
    }
  };

  if (!isPublicView && !user) {
    return (
      <div className="bg-[#FFFDF7] min-h-screen py-20 px-5 sm:px-8">
        <div className="max-w-2xl mx-auto bg-[#FFFFFF] border border-[#EADEC8] rounded-2xl p-8 sm:p-12 text-center space-y-5 shadow-[0_14px_34px_rgba(32,28,27,0.06)]">
          <div className="w-14 h-14 rounded-2xl bg-[#201C1B] text-[#F8C928] flex items-center justify-center mx-auto">
            <Stamp className="w-7 h-7" aria-hidden="true" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#941D2A]">
            Personal Digital Ledger
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#292522]">
            My Karnataka Heritage Passport
          </h1>
          <p className="text-sm sm:text-base text-[#77716B] leading-relaxed">
            Sign in to stamp the Karnataka monuments, temples, forts, and districts you have truly
            visited, preserve personal travel photos and notes, track coverage across all 31
            districts, and unlock genuine explorer achievements.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Link
              to="/auth"
              className="hh-btn-interactive px-6 py-2.5 text-xs font-semibold bg-[#C92332] hover:bg-[#941D2A] text-[#FFFFFF] rounded-md"
            >
              Sign In or Create Account
            </Link>
            <Link
              to="/explore"
              className="px-6 py-2.5 text-xs font-semibold border border-[#EADEC8] text-[#941D2A] hover:border-[#C92332] rounded-md"
            >
              Explore Karnataka Map First
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="bg-[#FFFDF7] min-h-screen py-20 px-5 sm:px-8">
        <div className="max-w-[1240px] mx-auto space-y-6">
          <div className="h-52 rounded-2xl bg-[#FBF6E8] animate-pulse" />
          <div className="h-72 rounded-2xl bg-[#FBF6E8] animate-pulse" />
        </div>
      </div>
    );
  }

  if (error && !passport) {
    return (
      <div className="bg-[#FFFDF7] min-h-screen py-20 px-5 sm:px-8">
        <div className="max-w-xl mx-auto bg-[#FFFFFF] border border-[#EADEC8] rounded-2xl p-8 text-center space-y-4">
          <AlertCircle className="w-8 h-8 text-[#C92332] mx-auto" />
          <h1 className="font-serif text-2xl text-[#292522]">Heritage Passport Unavailable</h1>
          <p className="text-sm text-[#77716B]">{error}</p>
          <Link
            to="/"
            className="inline-flex px-5 py-2 text-xs font-semibold bg-[#C92332] text-[#FFFFFF] rounded-md"
          >
            Return Home
          </Link>
        </div>
      </div>
    );
  }

  if (!passport) return null;

  return (
    <div className="bg-[#FFFDF7] min-h-screen pb-24">
      {/* Embossed Karnataka Heritage Passport Cover Banner */}
      <section className="bg-[#201C1B] text-[#FFFDF7] border-b-4 border-[#C92332]">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-12 lg:py-14">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="flex items-start gap-5">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-[#C92332] to-[#941D2A] border-2 border-[#F8C928] flex items-center justify-center shrink-0 shadow-[0_10px_28px_rgba(201,35,50,0.4)]">
                {passport.holder.avatarUrl ? (
                  <img
                    src={passport.holder.avatarUrl}
                    alt={passport.holder.fullName}
                    className="w-full h-full object-cover rounded-xl"
                  />
                ) : (
                  <Stamp className="w-8 h-8 text-[#F8C928]" aria-hidden="true" />
                )}
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F8C928]">
                  {isPublicView ? 'Shared Public Heritage Passport' : 'Official HeritageHub Digital Passport'}
                </p>
                <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-medium text-[#FFFDF7]">
                  {passport.holder.fullName}
                </h1>
                <p className="mt-1.5 text-sm text-[#FFFDF7]/80 max-w-[60ch]">
                  {passport.settings.tagline ||
                    passport.holder.bioIntro ||
                    'Documenting real heritage journeys across the 31 districts of Karnataka.'}
                </p>
                <p className="mt-2 text-xs text-[#FFFDF7]/65">
                  {passport.holder.homeDistrict ? `Home District: ${passport.holder.homeDistrict} · ` : ''}
                  Member since {new Date(passport.holder.memberSince).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                </p>
              </div>
            </div>

            {!isPublicView && (
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowLogForm((v) => !v)}
                  className="hh-btn-interactive inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#F8C928] text-[#201C1B] hover:bg-[#eab915] rounded-md cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>{showLogForm ? 'Close Visit Form' : 'Record a Visited Place'}</span>
                </button>
                <Link
                  to="/trip-planner"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold border border-[#FFFDF7]/25 text-[#FFFDF7] hover:border-[#F8C928] hover:text-[#F8C928] rounded-md transition-colors"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Trip Planner</span>
                </Link>
              </div>
            )}
          </div>

          {/* Truthful Tabular Passport Counters */}
          <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
            {[
              {
                label: 'Districts Explored',
                value: `${passport.stats.visitedDistrictsCount} / ${passport.stats.totalDistricts}`,
              },
              { label: 'Visited Destinations', value: passport.stats.visitedDestinationsCount },
              {
                label: 'Achievements Earned',
                value: `${passport.stats.earnedBadgesCount} / ${passport.stats.totalBadgesCount}`,
              },
              { label: 'Planned Trips', value: passport.stats.tripsPlannedCount },
              { label: 'Uploaded Photos', value: passport.stats.uploadedPhotosCount },
            ].map((s) => (
              <div
                key={s.label}
                className="bg-[#292522] border border-[#FFFDF7]/15 rounded-xl px-4 py-3.5"
              >
                <p className="font-serif text-2xl text-[#F8C928] tabular-nums">{s.value}</p>
                <p className="mt-0.5 text-xs text-[#FFFDF7]/75">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 pt-10 space-y-12">
        {notice && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-sm flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {notice}
            </span>
            <button type="button" onClick={() => setNotice(null)} className="cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Record an Explicit Visit Form (Private Owner Only) */}
        {!isPublicView && showLogForm && (
          <section className="bg-[#FFFFFF] border border-[#EADEC8] rounded-2xl p-6 sm:p-8 shadow-[0_12px_30px_rgba(32,28,27,0.06)]">
            <div className="pb-4 border-b border-[#EADEC8] mb-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#941D2A]">
                Truthful Travel Stamp
              </p>
              <h2 className="mt-1 font-serif text-2xl text-[#292522]">
                Log a Karnataka Heritage Place You Have Visited
              </h2>
              <p className="mt-1 text-xs text-[#77716B]">
                HeritageHub never auto-marks places when you browse. Add only places you have
                personally visited, with optional date, travel reflection, and photo.
              </p>
            </div>

            <form onSubmit={handleLogVisit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#292522] mb-1.5">
                    District
                  </label>
                  <select
                    value={visitDistrictId}
                    onChange={(e) => setVisitDistrictId(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm bg-[#FFFDF7] border border-[#EADEC8] rounded-md"
                  >
                    {districts.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#292522] mb-1.5">
                    Site Category
                  </label>
                  <select
                    value={visitCategoryTag}
                    onChange={(e) => setVisitCategoryTag(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm bg-[#FFFDF7] border border-[#EADEC8] rounded-md"
                  >
                    <option value="monument">Historical Monument</option>
                    <option value="temple">Temple / Shrine / Cave</option>
                    <option value="fort">Fort / Royal Palace</option>
                    <option value="archaeological">Archaeological Site</option>
                    <option value="culture">Festival / Living Craft Hub</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#292522] mb-1.5">
                    Visit Date
                  </label>
                  <input
                    type="date"
                    value={visitDate}
                    onChange={(e) => setVisitDate(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm bg-[#FFFDF7] border border-[#EADEC8] rounded-md"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#292522] mb-1.5">
                  Monument / Heritage Destination Name
                </label>
                <input
                  type="text"
                  required
                  value={visitSiteName}
                  onChange={(e) => setVisitSiteName(e.target.value)}
                  placeholder="e.g., Vittala Temple Stone Chariot, Chitradurga Hill Fort, Chennakeshava Temple"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FFFDF7] border border-[#EADEC8] rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#292522] mb-1.5">
                  Personal Travel Note (Optional)
                </label>
                <textarea
                  rows={3}
                  value={visitNote}
                  onChange={(e) => setVisitNote(e.target.value)}
                  placeholder="Capture a memory, architecture detail, or tip from your visit..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FFFDF7] border border-[#EADEC8] rounded-md"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold border border-[#EADEC8] bg-[#FBF6E8] hover:border-[#C92332] rounded-md cursor-pointer">
                    {uploadingPhoto ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <ImagePlus className="w-3.5 h-3.5 text-[#941D2A]" />
                    )}
                    <span>{visitPhotoUrl ? 'Change Visit Photo' : 'Upload Personal Photo'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleUploadVisitPhoto}
                      className="hidden"
                    />
                  </label>
                  {visitPhotoUrl && (
                    <img
                      src={visitPhotoUrl}
                      alt="Visit preview"
                      className="w-10 h-10 rounded-md object-cover border border-[#EADEC8]"
                    />
                  )}
                </div>

                <button
                  type="submit"
                  disabled={savingVisit}
                  className="hh-btn-interactive inline-flex items-center gap-2 px-6 py-2.5 text-xs font-semibold bg-[#C92332] hover:bg-[#941D2A] text-[#FFFFFF] rounded-md cursor-pointer"
                >
                  {savingVisit ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Stamp className="w-4 h-4" />
                  )}
                  <span>Stamp Visit in Passport</span>
                </button>
              </div>
            </form>
          </section>
        )}

        {/* 31-District Karnataka Exploration Progress Tracker */}
        <section className="bg-[#FFFFFF] border border-[#EADEC8] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#941D2A]">
                All 31 Districts of Karnataka
              </p>
              <h2 className="mt-1 font-serif text-2xl sm:text-3xl text-[#292522]">
                District Exploration Stamp Grid
              </h2>
            </div>
            <div className="text-right tabular-nums">
              <span className="font-serif text-2xl text-[#C92332]">{coveragePercent}%</span>
              <span className="ml-2 text-xs text-[#77716B]">
                ({passport.stats.visitedDistrictsCount} of {passport.stats.totalDistricts} districts
                stamped)
              </span>
            </div>
          </div>

          <div className="w-full h-2.5 bg-[#FBF6E8] rounded-full overflow-hidden border border-[#EADEC8]">
            <div
              className="h-full bg-gradient-to-r from-[#C92332] to-[#F8C928] transition-all duration-500"
              style={{ width: `${coveragePercent}%` }}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-2.5">
            {districts.map((d) => {
              const stamped = visitedDistrictSet.has(d.id);
              return (
                <Link
                  key={d.id}
                  to={`/district/${d.id}`}
                  className={`px-3 py-2.5 rounded-lg border text-xs font-medium flex items-center justify-between gap-2 transition-colors ${
                    stamped
                      ? 'bg-[#FBF6E8] border-[#C92332] text-[#292522] font-semibold'
                      : 'bg-[#FFFDF7] border-[#EADEC8] text-[#77716B] hover:border-[#941D2A] hover:text-[#292522]'
                  }`}
                >
                  <span className="truncate">{d.name}</span>
                  {stamped ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-[#EADEC8] shrink-0" />
                  )}
                </Link>
              );
            })}
          </div>
        </section>

        {/* Genuine Earned Achievement Badges */}
        <section className="space-y-5">
          <div className="flex items-end justify-between gap-4 pb-3 border-b border-[#EADEC8]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#941D2A]">
                Verified Milestones
              </p>
              <h2 className="mt-1 font-serif text-2xl sm:text-3xl text-[#292522]">
                Heritage Achievements &amp; Badges
              </h2>
            </div>
            <span className="text-xs text-[#77716B]">
              Calculated strictly from real persisted visits, stories &amp; photos
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {passport.badges.map((b) => {
              const pct = Math.min(100, Math.round((b.progress / Math.max(1, b.target)) * 100));
              return (
                <div
                  key={b.id}
                  className={`rounded-xl border p-5 space-y-3 transition-colors ${
                    b.earned
                      ? 'bg-[#FBF6E8] border-[#C92332] shadow-[0_8px_20px_rgba(148,29,42,0.08)]'
                      : 'bg-[#FFFFFF] border-[#EADEC8]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        b.earned
                          ? 'bg-[#C92332] text-[#F8C928]'
                          : 'bg-[#FBF6E8] text-[#77716B]'
                      }`}
                    >
                      <Award className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <span
                      className={`text-[11px] font-semibold uppercase tracking-[0.12em] ${
                        b.earned ? 'text-emerald-700' : 'text-[#77716B]'
                      }`}
                    >
                      {b.earned ? 'Unlocked' : `${b.progress} / ${b.target}`}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-serif text-lg font-medium text-[#292522]">{b.name}</h3>
                    <p className="mt-1 text-xs text-[#77716B] leading-relaxed">{b.description}</p>
                  </div>
                  <div className="space-y-1">
                    <div className="w-full h-1.5 bg-[#EADEC8]/70 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${b.earned ? 'bg-emerald-600' : 'bg-[#C92332]'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-[#77716B]">{b.criteriaNote}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Visited Destinations Journal */}
        <section className="space-y-5">
          <div className="flex items-end justify-between gap-4 pb-3 border-b border-[#EADEC8]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#941D2A]">
                Personal Travel Ledger
              </p>
              <h2 className="mt-1 font-serif text-2xl sm:text-3xl text-[#292522]">
                Visited Heritage Destinations ({passport.visits.length})
              </h2>
            </div>
          </div>

          {passport.visits.length === 0 ? (
            <div className="bg-[#FFFFFF] border border-[#EADEC8] rounded-xl p-10 text-center space-y-3">
              <Compass className="w-8 h-8 text-[#941D2A] mx-auto" />
              <p className="font-serif text-xl text-[#292522]">No visits stamped yet</p>
              <p className="text-sm text-[#77716B] max-w-md mx-auto">
                Explore any District Tree, Living Map location, or Story Mode chapter and click{' '}
                <strong>Mark as Visited</strong>—or use <strong>Record a Visited Place</strong>{' '}
                above to add your first stamp.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {passport.visits.map((v) => (
                <article
                  key={v.id}
                  className="bg-[#FFFFFF] border border-[#EADEC8] rounded-xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    {v.photoUrl && (
                      <img
                        src={v.photoUrl}
                        alt={v.destinationName}
                        className="w-full h-48 object-cover border-b border-[#EADEC8]"
                      />
                    )}
                    <div className="p-5 space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#77716B]">
                        <Link
                          to={`/district/${v.districtId}`}
                          className="inline-flex items-center gap-1 font-semibold text-[#941D2A] hover:underline"
                        >
                          <MapPin className="w-3.5 h-3.5 text-[#C92332]" />
                          <span>{v.districtName}</span>
                        </Link>
                        {v.visitedDate && (
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Calendar className="w-3 h-3" />
                            {v.visitedDate}
                          </span>
                        )}
                      </div>
                      <h3 className="font-serif text-xl text-[#292522]">{v.destinationName}</h3>
                      {v.personalNote && (
                        <p className="text-sm text-[#77716B] leading-relaxed">{v.personalNote}</p>
                      )}
                    </div>
                  </div>
                  <div className="px-5 py-3 bg-[#FFFDF7] border-t border-[#EADEC8] flex items-center justify-between text-xs">
                    <span className="uppercase tracking-[0.12em] text-[#77716B]">
                      {v.categoryTag}
                    </span>
                    {!isPublicView && (
                      <button
                        type="button"
                        onClick={() => handleDeleteVisit(v.id)}
                        className="inline-flex items-center gap-1 text-[#77716B] hover:text-[#C92332] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove Stamp</span>
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Favorite Monuments + Public Passport Sharing Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <section className="lg:col-span-7 bg-[#FFFFFF] border border-[#EADEC8] rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-[#EADEC8]">
              <Bookmark className="w-4 h-4 text-[#C92332]" />
              <h2 className="font-serif text-xl text-[#292522]">
                Saved Favorite Monuments ({passport.favoriteMonuments.length})
              </h2>
            </div>
            {passport.favoriteMonuments.length === 0 ? (
              <p className="text-sm text-[#77716B]">
                No favorite monuments saved yet. Bookmark sites across Karnataka to keep them here.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {passport.favoriteMonuments.slice(0, 6).map((m) => (
                  <Link
                    key={m.monumentId}
                    to={`/district/${m.districtId}`}
                    className="flex items-center gap-3 p-2.5 rounded-lg border border-[#EADEC8] hover:border-[#C92332] bg-[#FFFDF7] transition-colors"
                  >
                    <img
                      src={resolveHeritageImage(m.imageUrl) || '/images/hero-hampi.jpg'}
                      alt={m.monumentName}
                      className="w-12 h-12 rounded-md object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-serif text-sm font-medium text-[#292522] truncate">
                        {m.monumentName}
                      </p>
                      <p className="text-xs text-[#941D2A] truncate">{m.districtName}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {!isPublicView && (
            <section className="lg:col-span-5 bg-[#FFFFFF] border border-[#EADEC8] rounded-xl p-6 space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-[#EADEC8]">
                <Share2 className="w-4 h-4 text-[#C92332]" />
                <h2 className="font-serif text-xl text-[#292522]">Public Passport Sharing</h2>
              </div>
              <p className="text-xs text-[#77716B] leading-relaxed">
                Opt in to share a read-only view of your explored Karnataka districts, visited
                monuments, and earned badges. Your email and private account details are never
                shown.
              </p>

              <div>
                <label className="block text-xs font-semibold text-[#292522] mb-1">
                  Passport Tagline
                </label>
                <input
                  type="text"
                  maxLength={180}
                  value={taglineInput}
                  onChange={(e) => setTaglineInput(e.target.value)}
                  placeholder="e.g., Exploring Hoysala temples and Malnad trails"
                  className="w-full px-3 py-2 text-xs bg-[#FFFDF7] border border-[#EADEC8] rounded-md"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={savingSettings}
                  onClick={() => handleUpdateSharing(!passport.settings.isPublic)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
                    passport.settings.isPublic
                      ? 'bg-[#201C1B] text-[#F8C928]'
                      : 'bg-[#C92332] text-[#FFFFFF]'
                  }`}
                >
                  {passport.settings.isPublic ? (
                    <>
                      <Globe className="w-3.5 h-3.5" />
                      <span>Public Sharing On (Switch Private)</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      <span>Enable Public Share Link</span>
                    </>
                  )}
                </button>

                {passport.settings.isPublic && (
                  <button
                    type="button"
                    onClick={handleCopyShareLink}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-[#EADEC8] hover:border-[#C92332] rounded-md cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5 text-[#941D2A]" />
                    <span>{copiedLink ? 'Link Copied!' : 'Copy Public Link'}</span>
                  </button>
                )}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
