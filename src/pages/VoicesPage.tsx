import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  Feather,
  Flag,
  ImagePlus,
  Loader2,
  MapPin,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useDistrictArchive } from '../hooks/useDistrictArchive';

interface VoiceSubmission {
  id: string;
  authorId: string | null;
  authorName: string;
  authorAvatar: string;
  isSeeded: boolean;
  title: string;
  story: string;
  districtId: string;
  districtName: string;
  category: string;
  imageUrl: string;
  sourceContext: string;
  status: 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED';
  adminNote: string;
  reviewedAt: string | null;
  createdAt: string;
  isOwner: boolean;
  canDelete: boolean;
}

const VOICE_CATEGORY_OPTIONS = [
  { id: 'folk-story', label: 'Local Folk Story' },
  { id: 'traditional-recipe', label: 'Traditional Recipe' },
  { id: 'festival-photo', label: 'Festival Photograph & Memory' },
  { id: 'artisan-interview', label: 'Artisan Interview' },
  { id: 'traditional-art', label: 'Traditional Art Form' },
  { id: 'local-legend', label: 'Local Legend' },
  { id: 'oral-history', label: 'Oral History' },
  { id: 'cultural-tradition', label: 'Cultural Tradition' },
  { id: 'personal-discovery', label: 'Personal Cultural Discovery' },
] as const;

function getVoiceCategoryLabel(id: string): string {
  return VOICE_CATEGORY_OPTIONS.find((c) => c.id === id)?.label ?? 'Oral & Local Heritage';
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

export function VoicesPage() {
  const { user } = useAuth();
  const { districts } = useDistrictArchive();
  const navigate = useNavigate();

  const [submissions, setSubmissions] = useState<VoiceSubmission[]>([]);
  const [mySubmissions, setMySubmissions] = useState<VoiceSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [districtFilter, setDistrictFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Submission Composer
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [story, setStory] = useState('');
  const [districtId, setDistrictId] = useState('mysuru');
  const [category, setCategory] = useState('folk-story');
  const [imageUrl, setImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Report Modal / Inline Drawer
  const [reportingId, setReportingId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState('');

  const loadVoices = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (districtFilter !== 'all') params.set('district', districtFilter);
      if (categoryFilter !== 'all') params.set('category', categoryFilter);
      if (searchQuery.trim()) params.set('q', searchQuery.trim());
      const res = await fetch(`/api/voices?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setSubmissions(data.submissions || []);
        setMySubmissions(data.mySubmissions || []);
      }
    } finally {
      setLoading(false);
    }
  }, [districtFilter, categoryFilter, searchQuery]);

  useEffect(() => {
    loadVoices();
  }, [loadVoices]);

  const handleUploadImage = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setNotice(null);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await fetch('/api/voices/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: 'err', text: data.error || 'Could not upload photo.' });
        return;
      }
      setImageUrl(data.url);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmitVoice = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/auth');
      return;
    }
    setSubmitting(true);
    setNotice(null);
    try {
      const res = await fetch('/api/voices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          story,
          districtId,
          category,
          imageUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: 'err', text: data.error || 'Could not submit your cultural voice.' });
        return;
      }
      setTitle('');
      setStory('');
      setImageUrl('');
      setShowForm(false);
      setNotice({
        type: 'ok',
        text:
          data.message ||
          'Submitted for Admin review! You can track its approval status below.',
      });
      await loadVoices();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/voices/${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (res.ok) {
      setNotice({ type: 'ok', text: 'Submission removed.' });
      await loadVoices();
    }
  };

  const handleReport = async (id: string) => {
    if (!user) {
      navigate('/auth');
      return;
    }
    const res = await fetch(`/api/voices/${encodeURIComponent(id)}/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason: reportReason }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice({ type: 'err', text: data.error || 'Could not send report.' });
      return;
    }
    setReportingId(null);
    setReportReason('');
    setNotice({ type: 'ok', text: data.message || 'Report submitted for Admin moderation.' });
  };

  return (
    <div className="bg-[#FFFDF7] min-h-screen pb-24">
      {/* Header Band with Community Ecosystem Integration */}
      <section className="bg-[#201C1B] text-[#FFFDF7] border-b-4 border-[#C92332]">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-12 lg:py-16">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <Link
                  to="/community"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#FFFDF7]/20 text-xs font-semibold text-[#FFFDF7]/80 hover:border-[#F8C928] hover:text-[#F8C928] transition-colors"
                >
                  <Users className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Heritage Community Feed</span>
                </Link>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#C92332] border border-[#F8C928] text-xs font-semibold text-[#FFFFFF]">
                  <Feather className="w-3.5 h-3.5 text-[#F8C928]" aria-hidden="true" />
                  <span>Voices of Karnataka Archive</span>
                </span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl font-medium leading-[1.1] text-[#FFFDF7]">
                Voices of Karnataka
              </h1>
              <p className="mt-3 text-sm sm:text-base text-[#FFFDF7]/80 max-w-[66ch] leading-relaxed">
                A community-curated cultural archive preserving oral histories, family recipes,
                artisan interviews, festival photographs, and local legends across all 31
                districts. Every submission is reviewed by HeritageHub Admins prior to public
                archiving.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {user ? (
                <button
                  type="button"
                  onClick={() => setShowForm((prev) => !prev)}
                  className="hh-btn-interactive inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#F8C928] text-[#201C1B] hover:bg-[#eab915] rounded-md cursor-pointer"
                >
                  <Feather className="w-4 h-4" aria-hidden="true" />
                  <span>{showForm ? 'Close Submission Form' : 'Contribute a Cultural Voice'}</span>
                </button>
              ) : (
                <Link
                  to="/auth"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#F8C928] text-[#201C1B] hover:bg-[#eab915] rounded-md"
                >
                  <span>Sign In to Contribute</span>
                </Link>
              )}
            </div>
          </div>

          {/* Clear Archival Provenance Distinction Banner */}
          <div className="mt-8 p-4 rounded-xl bg-[#292522] border border-[#FFFDF7]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#FFFDF7]/80">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#F8C928] shrink-0 mt-0.5" aria-hidden="true" />
              <p className="leading-relaxed">
                <strong className="text-[#F8C928]">Archival Provenance Notice:</strong> Entries in{' '}
                <em>Voices of Karnataka</em> represent{' '}
                <strong className="text-[#FFFDF7]">Community-Submitted Oral &amp; Local Heritage</strong>{' '}
                approved by moderators, visually distinguished from HeritageHub’s editorially
                referenced district records and monuments.
              </p>
            </div>
            <Link
              to="/culture"
              className="text-[#F8C928] hover:underline font-semibold whitespace-nowrap shrink-0"
            >
              Browse Editorial Archive →
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 pt-10 space-y-10">
        {notice && (
          <div
            role="status"
            className={`p-4 rounded-xl border text-sm flex items-start justify-between gap-3 ${
              notice.type === 'ok'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-[#C92332]/10 border-[#C92332]/40 text-[#941D2A]'
            }`}
          >
            <div className="flex items-start gap-2">
              {notice.type === 'ok' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span>{notice.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Dismiss notice"
              className="cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Contribution Composer */}
        {showForm && user && (
          <section className="bg-[#FFFFFF] border border-[#EADEC8] rounded-2xl p-6 sm:p-8 shadow-[0_12px_30px_rgba(32,28,27,0.06)]">
            <div className="pb-4 border-b border-[#EADEC8] mb-6 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#941D2A]">
                  Preserve Living Memory
                </p>
                <h2 className="mt-1 font-serif text-2xl text-[#292522]">
                  Submit to Voices of Karnataka
                </h2>
              </div>
              <span className="text-xs text-[#77716B]">Reviewed by Admin before public archive</span>
            </div>

            <form onSubmit={handleSubmitVoice} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-1">
                  <label className="block text-xs font-semibold text-[#292522] mb-1.5">
                    District
                  </label>
                  <select
                    value={districtId}
                    onChange={(e) => setDistrictId(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FFFDF7] border border-[#EADEC8] rounded-md focus:outline-none focus:border-[#C92332]"
                  >
                    {districts.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#292522] mb-1.5">
                    Heritage Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FFFDF7] border border-[#EADEC8] rounded-md focus:outline-none focus:border-[#C92332]"
                  >
                    {VOICE_CATEGORY_OPTIONS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#292522] mb-1.5">
                  Title of Your Story, Recipe, Interview, or Discovery
                </label>
                <input
                  type="text"
                  required
                  minLength={4}
                  maxLength={160}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., My Grandmother’s Holige Recipe for Ugadi in Mandya"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FFFDF7] border border-[#EADEC8] rounded-md focus:outline-none focus:border-[#C92332]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#292522] mb-1.5">
                  Full Story / Oral History / Recipe Details
                </label>
                <textarea
                  required
                  minLength={30}
                  maxLength={5000}
                  rows={5}
                  value={story}
                  onChange={(e) => setStory(e.target.value)}
                  placeholder="Share the story, local context, names of crafts or traditions, or how your family preserves this heritage..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FFFDF7] border border-[#EADEC8] rounded-md focus:outline-none focus:border-[#C92332]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold border border-[#EADEC8] bg-[#FBF6E8] hover:border-[#C92332] rounded-md cursor-pointer text-[#292522]">
                    {uploading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <ImagePlus className="w-3.5 h-3.5 text-[#941D2A]" />
                    )}
                    <span>{imageUrl ? 'Replace Photograph' : 'Attach Optional Photograph'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleUploadImage}
                      className="hidden"
                    />
                  </label>
                  {imageUrl && (
                    <div className="flex items-center gap-2">
                      <img
                        src={imageUrl}
                        alt="Uploaded preview"
                        className="w-10 h-10 rounded-md object-cover border border-[#EADEC8]"
                      />
                      <button
                        type="button"
                        onClick={() => setImageUrl('')}
                        className="text-xs text-[#941D2A] hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="hh-btn-interactive inline-flex items-center gap-2 px-6 py-2.5 text-xs font-semibold bg-[#C92332] hover:bg-[#941D2A] text-[#FFFFFF] rounded-md cursor-pointer disabled:opacity-50"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  <span>Submit for Admin Review</span>
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Signed-in User's Own Submissions Status Tracker */}
        {user && mySubmissions.length > 0 && (
          <section className="bg-[#FBF6E8] border border-[#EADEC8] rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-serif text-xl text-[#292522]">
                Your Voices Submissions ({mySubmissions.length})
              </h2>
              <span className="text-xs text-[#77716B]">Live moderation status</span>
            </div>
            <div className="divide-y divide-[#EADEC8]">
              {mySubmissions.map((item) => (
                <div
                  key={item.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={`font-semibold uppercase tracking-[0.1em] ${
                          item.status === 'APPROVED'
                            ? 'text-emerald-700'
                            : item.status === 'REJECTED'
                              ? 'text-[#C92332]'
                              : 'text-amber-700'
                        }`}
                      >
                        {item.status === 'PENDING_REVIEW'
                          ? 'Pending Admin Review'
                          : item.status === 'APPROVED'
                            ? 'Approved & Published'
                            : 'Declined'}
                      </span>
                      <span className="text-[#77716B]">·</span>
                      <span className="text-[#77716B]">{item.districtName}</span>
                      <span className="text-[#77716B]">·</span>
                      <span className="text-[#77716B]">{formatDate(item.createdAt)}</span>
                    </div>
                    <p className="font-serif text-base text-[#292522] mt-0.5">{item.title}</p>
                    {item.adminNote && (
                      <p className="text-xs text-[#77716B] mt-1">
                        Moderator note: <em>{item.adminNote}</em>
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="inline-flex items-center gap-1 text-xs text-[#77716B] hover:text-[#C92332] cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Withdraw</span>
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Filter Bar */}
        <div className="bg-[#FFFFFF] border border-[#EADEC8] rounded-xl p-4 flex flex-col md:flex-row md:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#941D2A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search folk stories, recipes, artisans, districts..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-[#FFFDF7] border border-[#EADEC8] rounded-md focus:outline-none focus:border-[#C92332]"
            />
          </div>
          <select
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            aria-label="Filter voices by district"
            className="px-3 py-2 text-xs bg-[#FFFDF7] border border-[#EADEC8] rounded-md"
          >
            <option value="all">All 31 Districts</option>
            {districts.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter voices by category"
            className="px-3 py-2 text-xs bg-[#FFFDF7] border border-[#EADEC8] rounded-md"
          >
            <option value="all">All Voice Categories</option>
            {VOICE_CATEGORY_OPTIONS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        {/* Public Approved Voices Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-64 rounded-xl bg-[#FBF6E8] animate-pulse" />
            ))}
          </div>
        ) : submissions.length === 0 ? (
          <div className="bg-[#FFFFFF] border border-[#EADEC8] rounded-xl p-12 text-center space-y-3">
            <BookOpen className="w-8 h-8 text-[#941D2A] mx-auto" />
            <h3 className="font-serif text-2xl text-[#292522]">No matching voices found</h3>
            <p className="text-sm text-[#77716B] max-w-md mx-auto">
              Try clearing your filters or be the first to contribute a cultural story from this
              district.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {submissions.map((item) => (
              <article
                key={item.id}
                className="bg-[#FFFFFF] border border-[#EADEC8] rounded-2xl overflow-hidden flex flex-col justify-between shadow-[0_6px_20px_rgba(32,28,27,0.04)]"
              >
                <div>
                  {item.imageUrl && (
                    <div className="aspect-[16/9] w-full overflow-hidden border-b border-[#EADEC8] bg-[#FBF6E8]">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-6 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold uppercase tracking-[0.12em] text-[#941D2A]">
                        {getVoiceCategoryLabel(item.category)}
                      </span>
                      <Link
                        to={`/district/${item.districtId}`}
                        className="inline-flex items-center gap-1 text-[#77716B] hover:text-[#941D2A]"
                      >
                        <MapPin className="w-3.5 h-3.5 text-[#C92332]" />
                        <span>{item.districtName}</span>
                      </Link>
                    </div>

                    <h3 className="font-serif text-2xl font-medium text-[#292522] leading-snug">
                      {item.title}
                    </h3>

                    <p className="text-sm text-[#292522]/90 leading-[1.75] whitespace-pre-line">
                      {item.story}
                    </p>
                  </div>
                </div>

                <div className="px-6 py-4 bg-[#FFFDF7] border-t border-[#EADEC8] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#77716B]">
                    <div>
                      <span className="font-semibold text-[#292522]">{item.authorName}</span>
                      <span className="mx-1.5">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDate(item.createdAt)}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      {user && (
                        <button
                          type="button"
                          onClick={() =>
                            setReportingId(reportingId === item.id ? null : item.id)
                          }
                          className="inline-flex items-center gap-1 text-[#77716B] hover:text-[#C92332] cursor-pointer"
                        >
                          <Flag className="w-3 h-3" />
                          <span>Report</span>
                        </button>
                      )}
                      {item.canDelete && (
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="inline-flex items-center gap-1 text-[#77716B] hover:text-[#C92332] cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="text-[11px] text-[#941D2A]/85">
                    {item.sourceContext}
                  </p>

                  {reportingId === item.id && (
                    <div className="pt-2 border-t border-[#EADEC8] flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={reportReason}
                        onChange={(e) => setReportReason(e.target.value)}
                        placeholder="Reason for moderation review (min 8 characters)..."
                        className="flex-1 px-3 py-1.5 text-xs border border-[#EADEC8] rounded-md bg-[#FFFFFF]"
                      />
                      <button
                        type="button"
                        onClick={() => handleReport(item.id)}
                        className="px-3 py-1.5 text-xs font-semibold bg-[#C92332] text-[#FFFFFF] rounded-md cursor-pointer"
                      >
                        Send Report
                      </button>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
