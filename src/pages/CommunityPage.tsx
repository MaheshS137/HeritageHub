import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Edit3,
  Flag,
  Heart,
  ImagePlus,
  Loader2,
  MapPin,
  MessageSquare,
  Search,
  Send,
  Trash2,
  UserRound,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useDistrictArchive } from '../hooks/useDistrictArchive';

export interface CommunityPost {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  authorRole: string;
  authorDistrict: string;
  isSeeded: boolean;
  title: string;
  content: string;
  districtId: string;
  districtName: string;
  categorySlug: string;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
  likeCount: number;
  commentCount: number;
  likedByMe: boolean;
  isOwner: boolean;
  canDelete: boolean;
}

interface CommunityComment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  isOwner: boolean;
  canDelete: boolean;
}

export const COMMUNITY_CATEGORIES = [
  { slug: 'historical-monuments', label: 'Historical Monuments' },
  { slug: 'temples-religious', label: 'Temples & Religious Heritage' },
  { slug: 'forts-palaces', label: 'Forts & Palaces' },
  { slug: 'archaeological-sites', label: 'Archaeological Sites' },
  { slug: 'festivals-traditions', label: 'Festivals & Traditions' },
  { slug: 'folk-dance-music', label: 'Folk Dance & Music' },
  { slug: 'arts-handicrafts', label: 'Arts & Handicrafts' },
  { slug: 'traditional-food', label: 'Traditional Food' },
  { slug: 'travel-stories', label: 'Heritage Travel Stories' },
  { slug: 'general-heritage', label: 'General Karnataka Heritage' },
] as const;

export function getCategoryLabel(slug: string): string {
  return COMMUNITY_CATEGORIES.find((c) => c.slug === slug)?.label ?? 'Karnataka Heritage';
}

export function formatPostDate(iso: string): string {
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

export function AuthorAvatar({
  name,
  avatarUrl,
  size = 'md',
}: {
  name: string;
  avatarUrl?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const dims =
    size === 'sm' ? 'w-8 h-8 text-xs' : size === 'lg' ? 'w-16 h-16 text-xl' : 'w-10 h-10 text-sm';
  const initials = (name || 'K')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        className={`${dims} rounded-full object-cover border border-[#EADEC8] shrink-0`}
      />
    );
  }
  return (
    <div
      className={`${dims} rounded-full bg-[#201C1B] text-[#F8C928] border border-[#F8C928]/60 font-serif font-semibold flex items-center justify-center shrink-0`}
      aria-hidden="true"
    >
      {initials || 'K'}
    </div>
  );
}

export function CommunityPage() {
  const { user, setAuthenticatedUser } = useAuth();
  const { districts } = useDistrictArchive();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [districtFilter, setDistrictFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Composer State (supports prefill from Heritage Discovery of the Day)
  const [title, setTitle] = useState(() => searchParams.get('shareTitle') || '');
  const [content, setContent] = useState(() => searchParams.get('shareNote') || '');
  const [districtId, setDistrictId] = useState(() => searchParams.get('shareDistrict') || '');
  const [categorySlug, setCategorySlug] = useState('historical-monuments');
  const [imageUrl, setImageUrl] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [submittingPost, setSubmittingPost] = useState(false);

  // Edit Post State
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editDistrictId, setEditDistrictId] = useState('');
  const [editCategorySlug, setEditCategorySlug] = useState('historical-monuments');
  const [confirmDeletePostId, setConfirmDeletePostId] = useState<string | null>(null);

  // Comments State
  const [openCommentsPostId, setOpenCommentsPostId] = useState<string | null>(null);
  const [commentsByPost, setCommentsByPost] = useState<Record<string, CommunityComment[]>>({});
  const [loadingComments, setLoadingComments] = useState(false);
  const [newCommentText, setNewCommentText] = useState('');
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingCommentText, setEditingCommentText] = useState('');

  // Report Post State
  const [reportingPostId, setReportingPostId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState('');

  // Profile Quick Editor State
  const [showProfileEditor, setShowProfileEditor] = useState(false);
  const [profileBio, setProfileBio] = useState('');
  const [profileDistrict, setProfileDistrict] = useState('');
  const [profileInterests, setProfileInterests] = useState<string[]>([]);
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileBio(user.bioIntro || '');
      setProfileDistrict(user.homeDistrict || '');
      setProfileInterests(user.interests || []);
    }
  }, [user]);

  const loadPosts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (districtFilter !== 'all') params.set('district', districtFilter);
      if (categoryFilter !== 'all') params.set('category', categoryFilter);
      if (searchQuery.trim()) params.set('q', searchQuery.trim());
      const res = await fetch(`/api/community/posts?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setPosts(data.posts || []);
      }
    } finally {
      setLoading(false);
    }
  }, [districtFilter, categoryFilter, searchQuery]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const handleUploadPostImage = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setNotice(null);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await fetch('/api/community/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: 'err', text: data.error || 'Could not upload image.' });
        return;
      }
      setImageUrl(data.url);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleCreatePost = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/auth');
      return;
    }
    setSubmittingPost(true);
    setNotice(null);
    try {
      const res = await fetch('/api/community/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          content,
          districtId,
          categorySlug,
          imageUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: 'err', text: data.error || 'Could not publish post.' });
        return;
      }
      setTitle('');
      setContent('');
      setDistrictId('');
      setImageUrl('');
      setNotice({ type: 'ok', text: 'Your Karnataka heritage post has been shared with the community.' });
      loadPosts();
    } finally {
      setSubmittingPost(false);
    }
  };

  const handleSavePostEdit = async (postId: string) => {
    setNotice(null);
    const res = await fetch(`/api/community/posts/${encodeURIComponent(postId)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: editTitle,
        content: editContent,
        districtId: editDistrictId,
        categorySlug: editCategorySlug,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice({ type: 'err', text: data.error || 'Could not update post.' });
      return;
    }
    setEditingPostId(null);
    setPosts((prev) => prev.map((p) => (p.id === postId ? data.post : p)));
    setNotice({ type: 'ok', text: 'Post updated.' });
  };

  const handleDeletePost = async (postId: string) => {
    const res = await fetch(`/api/community/posts/${encodeURIComponent(postId)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      setConfirmDeletePostId(null);
      setNotice({ type: 'ok', text: 'Post deleted.' });
    }
  };

  const handleToggleLike = async (postId: string) => {
    if (!user) {
      navigate('/auth');
      return;
    }
    const res = await fetch(`/api/community/posts/${encodeURIComponent(postId)}/like`, {
      method: 'POST',
    });
    if (!res.ok) return;
    const data = await res.json();
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, likedByMe: data.liked, likeCount: data.likeCount } : p,
      ),
    );
  };

  const handleToggleComments = async (postId: string) => {
    if (openCommentsPostId === postId) {
      setOpenCommentsPostId(null);
      return;
    }
    setOpenCommentsPostId(postId);
    setNewCommentText('');
    setEditingCommentId(null);
    setLoadingComments(true);
    try {
      const res = await fetch(`/api/community/posts/${encodeURIComponent(postId)}/comments`);
      if (res.ok) {
        const data = await res.json();
        setCommentsByPost((prev) => ({ ...prev, [postId]: data.comments || [] }));
      }
    } finally {
      setLoadingComments(false);
    }
  };

  const handleAddComment = async (postId: string) => {
    if (!user) {
      navigate('/auth');
      return;
    }
    const trimmed = newCommentText.trim();
    if (trimmed.length < 2) return;
    const res = await fetch(`/api/community/posts/${encodeURIComponent(postId)}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: trimmed }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice({ type: 'err', text: data.error || 'Could not post comment.' });
      return;
    }
    setNewCommentText('');
    setCommentsByPost((prev) => ({
      ...prev,
      [postId]: [...(prev[postId] || []), data.comment],
    }));
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, commentCount: p.commentCount + 1 } : p)),
    );
  };

  const handleSaveCommentEdit = async (postId: string, commentId: string) => {
    const res = await fetch(`/api/community/comments/${encodeURIComponent(commentId)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: editingCommentText }),
    });
    if (!res.ok) return;
    const data = await res.json();
    setCommentsByPost((prev) => ({
      ...prev,
      [postId]: (prev[postId] || []).map((c) =>
        c.id === commentId ? { ...c, content: data.content, updatedAt: data.updatedAt } : c,
      ),
    }));
    setEditingCommentId(null);
    setEditingCommentText('');
  };

  const handleDeleteComment = async (postId: string, commentId: string) => {
    const res = await fetch(`/api/community/comments/${encodeURIComponent(commentId)}`, {
      method: 'DELETE',
    });
    if (!res.ok) return;
    setCommentsByPost((prev) => ({
      ...prev,
      [postId]: (prev[postId] || []).filter((c) => c.id !== commentId),
    }));
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, commentCount: Math.max(0, p.commentCount - 1) } : p,
      ),
    );
  };

  const handleSubmitReport = async (postId: string) => {
    if (!user) {
      navigate('/auth');
      return;
    }
    const res = await fetch(`/api/community/posts/${encodeURIComponent(postId)}/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason: reportReason }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice({ type: 'err', text: data.error || 'Could not submit report.' });
      return;
    }
    setReportingPostId(null);
    setReportReason('');
    setNotice({ type: 'ok', text: data.message });
  };

  const handleAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('image', file);
    const res = await fetch('/api/user/avatar', { method: 'POST', body: fd });
    const data = await res.json();
    if (res.ok && data.user) {
      setAuthenticatedUser(data.user);
      setNotice({ type: 'ok', text: 'Profile photograph updated.' });
      loadPosts();
    } else {
      setNotice({ type: 'err', text: data.error || 'Could not upload avatar.' });
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingProfile(true);
    try {
      const res = await fetch('/api/user/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: user.fullName,
          bioIntro: profileBio,
          homeDistrict: profileDistrict,
          interests: profileInterests,
          preferredLanguage: user.preferredLanguage,
        }),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setAuthenticatedUser(data.user);
        setShowProfileEditor(false);
        setNotice({ type: 'ok', text: 'Heritage profile updated.' });
        loadPosts();
      } else {
        setNotice({ type: 'err', text: data.error || 'Could not save profile.' });
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const toggleInterest = (slug: string) => {
    setProfileInterests((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
    );
  };

  return (
    <div className="bg-[#FFFDF7] min-h-screen pb-20">
      {/* Editorial Masthead */}
      <section className="bg-[#FFFFFF] border-b border-[#EADEC8] py-12 lg:py-14">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#C92332] text-[#FFFFFF] text-xs font-semibold">
                Heritage Community Feed
              </span>
              <Link
                to="/voices"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md border border-[#EADEC8] bg-[#FBF6E8] hover:border-[#C92332] text-[#941D2A] text-xs font-semibold transition-colors"
              >
                Voices of Karnataka Archive →
              </Link>
            </div>
            <h1 className="mt-1 font-serif text-4xl sm:text-5xl font-medium text-[#292522] leading-[1.08]">
              Heritage Community
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#77716B] max-w-[64ch] leading-relaxed">
              Share temple visits, historic monument discoveries, folk festivals, regional cuisine,
              and travel notes from across Karnataka&apos;s 31 districts—or contribute oral histories
              to the moderated Voices of Karnataka archive.
            </p>
          </div>

          {user ? (
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to={`/community/profile/${encodeURIComponent(user.id)}`}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#292522] border border-[#EADEC8] hover:border-[#C92332] bg-[#FFFDF7] rounded-md whitespace-nowrap shrink-0"
              >
                <UserRound className="w-3.5 h-3.5 text-[#C92332]" aria-hidden="true" />
                <span>View My Public Profile</span>
              </Link>
              <button
                type="button"
                onClick={() => setShowProfileEditor((v) => !v)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#FBF6E8] hover:bg-[#F8C928]/40 text-[#941D2A] border border-[#EADEC8] rounded-md whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{showProfileEditor ? 'Close Profile Editor' : 'Edit Community Profile'}</span>
              </button>
            </div>
          ) : (
            <Link
              to="/auth"
              className="hh-btn-interactive inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#C92332] hover:bg-[#941D2A] text-[#FFFFFF] rounded-md self-start lg:self-auto whitespace-nowrap shrink-0"
            >
              <span>Sign In to Share a Story</span>
            </Link>
          )}
        </div>
      </section>

      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 pt-8 space-y-6">
        {notice && (
          <div
            className={`p-3.5 rounded-lg border flex items-center justify-between gap-3 text-xs sm:text-sm ${
              notice.type === 'ok'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-[#C92332]/10 border-[#C92332]/40 text-[#941D2A]'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              {notice.type === 'ok' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{notice.text}</span>
            </span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="text-current opacity-70 hover:opacity-100 cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Inline Community Profile Editor */}
        {user && showProfileEditor && (
          <form
            onSubmit={handleSaveProfile}
            className="bg-[#FFFFFF] border border-[#EADEC8] rounded-2xl p-6 space-y-5 shadow-[0_8px_24px_rgba(32,28,27,0.04)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#EADEC8]">
              <div className="flex items-center gap-4">
                <AuthorAvatar name={user.fullName} avatarUrl={user.avatarUrl} size="lg" />
                <div>
                  <h2 className="font-serif text-xl text-[#292522]">{user.fullName}</h2>
                  <label className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#C92332] hover:underline cursor-pointer">
                    <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Upload Profile Picture</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleAvatarUpload}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowProfileEditor(false)}
                className="text-xs font-semibold text-[#77716B] hover:text-[#292522] cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#292522] mb-1.5">
                  Home / Favorite District (optional)
                </label>
                <select
                  value={profileDistrict}
                  onChange={(e) => setProfileDistrict(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#EADEC8] rounded-md bg-[#FFFDF7]"
                >
                  <option value="">Not shared publicly</option>
                  {districts.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#292522] mb-1.5">
                  Short Heritage Bio
                </label>
                <input
                  type="text"
                  value={profileBio}
                  onChange={(e) => setProfileBio(e.target.value)}
                  placeholder="Share what draws you to Karnataka's monuments, folk arts, or temples..."
                  className="w-full px-3 py-2 text-sm border border-[#EADEC8] rounded-md bg-[#FFFDF7]"
                />
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#292522] mb-2">Heritage Interests</p>
              <div className="flex flex-wrap gap-2">
                {COMMUNITY_CATEGORIES.map((cat) => {
                  const active = profileInterests.includes(cat.slug);
                  return (
                    <button
                      key={cat.slug}
                      type="button"
                      onClick={() => toggleInterest(cat.slug)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#C92332] text-[#FFFFFF] border-[#C92332]'
                          : 'bg-[#FFFDF7] text-[#292522] border-[#EADEC8] hover:border-[#C92332]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="submit"
                disabled={savingProfile}
                className="px-5 py-2 text-xs font-semibold bg-[#C92332] hover:bg-[#941D2A] text-[#FFFFFF] rounded-md cursor-pointer disabled:opacity-60"
              >
                {savingProfile ? 'Saving...' : 'Save Public Profile'}
              </button>
            </div>
          </form>
        )}

        {/* Main Two-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Composer + Feed */}
          <div className="lg:col-span-8 space-y-6">
            {/* Create Post Composer */}
            {user ? (
              <form
                onSubmit={handleCreatePost}
                className="bg-[#FFFFFF] border border-[#EADEC8] rounded-2xl p-6 space-y-4 shadow-[0_6px_20px_rgba(32,28,27,0.03)]"
              >
                <div className="flex items-center gap-3 pb-3 border-b border-[#EADEC8]">
                  <AuthorAvatar name={user.fullName} avatarUrl={user.avatarUrl} />
                  <div>
                    <p className="font-serif text-lg text-[#292522] leading-tight">
                      Share a Heritage Experience
                    </p>
                    <p className="text-xs text-[#77716B]">
                      Posting publicly as {user.fullName}
                    </p>
                  </div>
                </div>

                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Optional headline (e.g., Sunrise over Badami Sandstone Cliffs)"
                  maxLength={140}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#EADEC8] rounded-lg bg-[#FFFDF7] focus:outline-none focus:border-[#C92332]"
                />

                <textarea
                  rows={3}
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write about a monument visit, temple craft, regional festival, traditional dish, or travel tip in Karnataka..."
                  maxLength={3000}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#EADEC8] rounded-lg bg-[#FFFDF7] focus:outline-none focus:border-[#C92332]"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    aria-label="Select Karnataka District"
                    value={districtId}
                    onChange={(e) => setDistrictId(e.target.value)}
                    className="px-3 py-2 text-xs font-medium border border-[#EADEC8] rounded-md bg-[#FFFDF7]"
                  >
                    <option value="">All Karnataka / General</option>
                    {districts.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} ({d.region})
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Select Heritage Category"
                    value={categorySlug}
                    onChange={(e) => setCategorySlug(e.target.value)}
                    className="px-3 py-2 text-xs font-medium border border-[#EADEC8] rounded-md bg-[#FFFDF7]"
                  >
                    {COMMUNITY_CATEGORIES.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                {imageUrl && (
                  <div className="relative inline-block">
                    <img
                      src={imageUrl}
                      alt="Uploaded heritage preview"
                      className="max-h-56 rounded-xl border border-[#EADEC8] object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setImageUrl('')}
                      className="absolute top-2 right-2 p-1 rounded-full bg-[#201C1B]/85 text-[#FFFDF7] cursor-pointer"
                      aria-label="Remove uploaded photo"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#EADEC8]">
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#941D2A] bg-[#FBF6E8] hover:bg-[#F8C928]/35 border border-[#EADEC8] rounded-md cursor-pointer">
                    {uploadingPhoto ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <ImagePlus className="w-3.5 h-3.5" />
                    )}
                    <span>{uploadingPhoto ? 'Uploading...' : 'Attach Photograph'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleUploadPostImage}
                      className="sr-only"
                    />
                  </label>

                  <button
                    type="submit"
                    disabled={submittingPost || content.trim().length < 8}
                    className="hh-btn-interactive inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold bg-[#C92332] hover:bg-[#941D2A] text-[#FFFFFF] rounded-md cursor-pointer disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{submittingPost ? 'Publishing...' : 'Publish Post'}</span>
                  </button>
                </div>
              </form>
            ) : (
              <div className="bg-[#FBF6E8] border border-[#EADEC8] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-serif text-xl text-[#292522]">
                    Join the Karnataka Heritage Conversation
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-[#77716B]">
                    Browse all public community stories freely, or sign in to share photographs,
                    comment, and like posts.
                  </p>
                </div>
                <Link
                  to="/auth"
                  className="px-4 py-2 text-xs font-semibold bg-[#C92332] hover:bg-[#941D2A] text-[#FFFFFF] rounded-md whitespace-nowrap shrink-0 self-start sm:self-auto"
                >
                  Sign In / Register
                </Link>
              </div>
            )}

            {/* Feed Filter Bar */}
            <div className="bg-[#FFFFFF] border border-[#EADEC8] rounded-xl p-4 flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-[#77716B] absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search posts, monuments, stories..."
                  className="w-full pl-9 pr-3 py-2 text-xs border border-[#EADEC8] rounded-md bg-[#FFFDF7] focus:outline-none focus:border-[#C92332]"
                />
              </div>

              <select
                aria-label="Filter posts by district"
                value={districtFilter}
                onChange={(e) => setDistrictFilter(e.target.value)}
                className="px-3 py-2 text-xs border border-[#EADEC8] rounded-md bg-[#FFFDF7]"
              >
                <option value="all">All 31 Districts</option>
                {districts.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter posts by category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-2 text-xs border border-[#EADEC8] rounded-md bg-[#FFFDF7]"
              >
                <option value="all">All Categories</option>
                {COMMUNITY_CATEGORIES.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Posts Feed */}
            {loading ? (
              <div className="space-y-4" aria-busy="true">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-56 bg-[#EADEC8]/50 animate-pulse rounded-2xl border border-[#EADEC8]"
                  />
                ))}
              </div>
            ) : posts.length === 0 ? (
              <div className="bg-[#FFFFFF] border border-[#EADEC8] rounded-2xl p-12 text-center space-y-3">
                <p className="font-serif text-2xl text-[#292522]">
                  No heritage posts match your current filters
                </p>
                <p className="text-sm text-[#77716B] max-w-md mx-auto">
                  Try clearing your district or category filter, or be the first to share a story
                  from this part of Karnataka.
                </p>
                {(districtFilter !== 'all' || categoryFilter !== 'all' || searchQuery) && (
                  <button
                    type="button"
                    onClick={() => {
                      setDistrictFilter('all');
                      setCategoryFilter('all');
                      setSearchQuery('');
                    }}
                    className="mt-2 px-4 py-2 text-xs font-semibold text-[#C92332] border border-[#C92332] rounded-md cursor-pointer"
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-6">
                {posts.map((post) => {
                  const isEditing = editingPostId === post.id;
                  const commentsOpen = openCommentsPostId === post.id;
                  const postComments = commentsByPost[post.id] || [];

                  return (
                    <article
                      key={post.id}
                      className="bg-[#FFFFFF] border border-[#EADEC8] rounded-2xl overflow-hidden shadow-[0_6px_22px_rgba(32,28,27,0.03)]"
                    >
                      <div className="p-6 space-y-4">
                        {/* Author Header */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <Link to={`/community/profile/${encodeURIComponent(post.authorId)}`}>
                              <AuthorAvatar
                                name={post.authorName}
                                avatarUrl={post.authorAvatar}
                              />
                            </Link>
                            <div className="min-w-0">
                              <Link
                                to={`/community/profile/${encodeURIComponent(post.authorId)}`}
                                className="font-serif text-base font-semibold text-[#292522] hover:text-[#C92332] transition-colors block truncate"
                              >
                                {post.authorName}
                              </Link>
                              <p className="text-xs text-[#77716B] truncate">
                                {post.districtName && (
                                  <>
                                    <Link
                                      to={`/district/${post.districtId}`}
                                      className="text-[#941D2A] font-medium hover:underline"
                                    >
                                      {post.districtName}
                                    </Link>
                                    {' · '}
                                  </>
                                )}
                                <span>{getCategoryLabel(post.categorySlug)}</span>
                                {' · '}
                                <span>{formatPostDate(post.createdAt)}</span>
                              </p>
                            </div>
                          </div>

                          {/* Owner / Moderation Controls */}
                          <div className="flex items-center gap-1.5 shrink-0">
                            {post.isOwner && !isEditing && (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingPostId(post.id);
                                  setEditTitle(post.title);
                                  setEditContent(post.content);
                                  setEditDistrictId(post.districtId);
                                  setEditCategorySlug(post.categorySlug);
                                }}
                                className="p-1.5 text-[#77716B] hover:text-[#941D2A] rounded cursor-pointer"
                                aria-label="Edit post"
                                title="Edit post"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                            )}
                            {post.canDelete && (
                              <button
                                type="button"
                                onClick={() => setConfirmDeletePostId(post.id)}
                                className="p-1.5 text-[#77716B] hover:text-[#C92332] rounded cursor-pointer"
                                aria-label="Delete post"
                                title="Delete post"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                            {user && !post.isOwner && (
                              <button
                                type="button"
                                onClick={() => {
                                  setReportingPostId(
                                    reportingPostId === post.id ? null : post.id,
                                  );
                                  setReportReason('');
                                }}
                                className="p-1.5 text-[#77716B] hover:text-[#C92332] rounded cursor-pointer"
                                aria-label="Report post"
                                title="Report inappropriate content"
                              >
                                <Flag className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Delete Confirmation Inline */}
                        {confirmDeletePostId === post.id && (
                          <div className="p-3.5 rounded-lg bg-[#C92332]/10 border border-[#C92332]/30 flex flex-wrap items-center justify-between gap-3 text-xs">
                            <span className="font-medium text-[#941D2A]">
                              Delete this post permanently?
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleDeletePost(post.id)}
                                className="px-3 py-1.5 bg-[#C92332] text-[#FFFFFF] font-semibold rounded cursor-pointer"
                              >
                                Confirm Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeletePostId(null)}
                                className="px-3 py-1.5 text-[#77716B] font-semibold cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Edit Mode vs Display Mode */}
                        {isEditing ? (
                          <div className="space-y-3 p-4 bg-[#FBF6E8] rounded-xl border border-[#EADEC8]">
                            <input
                              type="text"
                              value={editTitle}
                              onChange={(e) => setEditTitle(e.target.value)}
                              placeholder="Headline"
                              className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#EADEC8] rounded-md"
                            />
                            <textarea
                              rows={3}
                              value={editContent}
                              onChange={(e) => setEditContent(e.target.value)}
                              className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#EADEC8] rounded-md"
                            />
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              <select
                                value={editDistrictId}
                                onChange={(e) => setEditDistrictId(e.target.value)}
                                className="px-3 py-1.5 text-xs bg-[#FFFFFF] border border-[#EADEC8] rounded-md"
                              >
                                <option value="">General Karnataka</option>
                                {districts.map((d) => (
                                  <option key={d.id} value={d.id}>
                                    {d.name}
                                  </option>
                                ))}
                              </select>
                              <select
                                value={editCategorySlug}
                                onChange={(e) => setEditCategorySlug(e.target.value)}
                                className="px-3 py-1.5 text-xs bg-[#FFFFFF] border border-[#EADEC8] rounded-md"
                              >
                                {COMMUNITY_CATEGORIES.map((c) => (
                                  <option key={c.slug} value={c.slug}>
                                    {c.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleSavePostEdit(post.id)}
                                className="px-4 py-1.5 text-xs font-semibold bg-[#C92332] text-[#FFFFFF] rounded-md cursor-pointer"
                              >
                                Save Changes
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingPostId(null)}
                                className="px-3 py-1.5 text-xs text-[#77716B] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            {post.title && (
                              <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#292522] leading-snug">
                                {post.title}
                              </h2>
                            )}
                            <p className="text-sm sm:text-base text-[#292522] leading-[1.75] whitespace-pre-line">
                              {post.content}
                            </p>
                          </>
                        )}

                        {post.imageUrl && (
                          <div className="rounded-xl overflow-hidden border border-[#EADEC8]">
                            <img
                              src={post.imageUrl}
                              alt={post.title || `Heritage photograph shared by ${post.authorName}`}
                              className="w-full max-h-[460px] object-cover"
                            />
                          </div>
                        )}

                        {/* Report Drawer */}
                        {reportingPostId === post.id && (
                          <div className="p-4 bg-[#FBF6E8] border border-[#EADEC8] rounded-xl space-y-2.5">
                            <p className="text-xs font-semibold text-[#941D2A]">
                              Report this post to HeritageHub moderators
                            </p>
                            <textarea
                              rows={2}
                              value={reportReason}
                              onChange={(e) => setReportReason(e.target.value)}
                              placeholder="Explain why this post is inappropriate or off-topic..."
                              className="w-full px-3 py-2 text-xs bg-[#FFFFFF] border border-[#EADEC8] rounded-md"
                            />
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleSubmitReport(post.id)}
                                className="px-3.5 py-1.5 text-xs font-semibold bg-[#C92332] text-[#FFFFFF] rounded-md cursor-pointer"
                              >
                                Submit Report
                              </button>
                              <button
                                type="button"
                                onClick={() => setReportingPostId(null)}
                                className="px-3 py-1.5 text-xs text-[#77716B] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Engagement Action Bar */}
                        <div className="pt-3 border-t border-[#EADEC8] flex items-center gap-5 text-xs font-semibold">
                          <button
                            type="button"
                            onClick={() => handleToggleLike(post.id)}
                            className={`inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                              post.likedByMe
                                ? 'text-[#C92332]'
                                : 'text-[#77716B] hover:text-[#C92332]'
                            }`}
                          >
                            <Heart
                              className={`w-4 h-4 ${post.likedByMe ? 'fill-[#C92332]' : ''}`}
                              aria-hidden="true"
                            />
                            <span className="tabular-nums">
                              {post.likeCount} {post.likeCount === 1 ? 'Like' : 'Likes'}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleComments(post.id)}
                            className={`inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                              commentsOpen
                                ? 'text-[#941D2A]'
                                : 'text-[#77716B] hover:text-[#292522]'
                            }`}
                          >
                            <MessageSquare className="w-4 h-4" aria-hidden="true" />
                            <span className="tabular-nums">
                              {post.commentCount}{' '}
                              {post.commentCount === 1 ? 'Comment' : 'Comments'}
                            </span>
                          </button>
                        </div>

                        {/* Comments Drawer */}
                        {commentsOpen && (
                          <div className="pt-4 border-t border-[#EADEC8] space-y-4">
                            {loadingComments ? (
                              <p className="text-xs text-[#77716B]">Loading comments...</p>
                            ) : postComments.length === 0 ? (
                              <p className="text-xs text-[#77716B] italic">
                                No comments yet. Start a respectful conversation about this
                                heritage post.
                              </p>
                            ) : (
                              <div className="space-y-3">
                                {postComments.map((c) => (
                                  <div
                                    key={c.id}
                                    className="p-3.5 rounded-xl bg-[#FFFDF7] border border-[#EADEC8]/80 space-y-1.5"
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <div className="flex items-center gap-2 min-w-0">
                                        <AuthorAvatar
                                          name={c.authorName}
                                          avatarUrl={c.authorAvatar}
                                          size="sm"
                                        />
                                        <Link
                                          to={`/community/profile/${encodeURIComponent(c.authorId)}`}
                                          className="text-xs font-semibold text-[#292522] hover:text-[#C92332] truncate"
                                        >
                                          {c.authorName}
                                        </Link>
                                        <span className="text-[11px] text-[#77716B]">
                                          · {formatPostDate(c.createdAt)}
                                        </span>
                                      </div>

                                      <div className="flex items-center gap-2 text-[11px]">
                                        {c.isOwner && (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setEditingCommentId(c.id);
                                              setEditingCommentText(c.content);
                                            }}
                                            className="text-[#941D2A] hover:underline cursor-pointer"
                                          >
                                            Edit
                                          </button>
                                        )}
                                        {c.canDelete && (
                                          <button
                                            type="button"
                                            onClick={() => handleDeleteComment(post.id, c.id)}
                                            className="text-[#C92332] hover:underline cursor-pointer"
                                          >
                                            Delete
                                          </button>
                                        )}
                                      </div>
                                    </div>

                                    {editingCommentId === c.id ? (
                                      <div className="flex gap-2 pt-1">
                                        <input
                                          type="text"
                                          value={editingCommentText}
                                          onChange={(e) => setEditingCommentText(e.target.value)}
                                          className="flex-1 px-3 py-1.5 text-xs bg-[#FFFFFF] border border-[#EADEC8] rounded-md"
                                        />
                                        <button
                                          type="button"
                                          onClick={() => handleSaveCommentEdit(post.id, c.id)}
                                          className="px-3 py-1.5 text-xs font-semibold bg-[#C92332] text-[#FFFFFF] rounded-md cursor-pointer"
                                        >
                                          Save
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setEditingCommentId(null)}
                                          className="px-2 py-1.5 text-xs text-[#77716B] cursor-pointer"
                                        >
                                          Cancel
                                        </button>
                                      </div>
                                    ) : (
                                      <p className="text-xs sm:text-sm text-[#292522] leading-relaxed pl-10">
                                        {c.content}
                                      </p>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Add Comment Input */}
                            {user ? (
                              <div className="flex items-center gap-2">
                                <input
                                  type="text"
                                  value={newCommentText}
                                  onChange={(e) => setNewCommentText(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      handleAddComment(post.id);
                                    }
                                  }}
                                  placeholder="Add a comment..."
                                  className="flex-1 px-3.5 py-2 text-xs bg-[#FFFDF7] border border-[#EADEC8] rounded-md focus:outline-none focus:border-[#C92332]"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleAddComment(post.id)}
                                  disabled={newCommentText.trim().length < 2}
                                  className="px-4 py-2 text-xs font-semibold bg-[#C92332] hover:bg-[#941D2A] text-[#FFFFFF] rounded-md cursor-pointer disabled:opacity-50"
                                >
                                  Comment
                                </button>
                              </div>
                            ) : (
                              <p className="text-xs text-[#77716B]">
                                <Link to="/auth" className="text-[#C92332] font-semibold hover:underline">
                                  Sign in
                                </Link>{' '}
                                to leave a comment.
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Sidebar: Community Charter & District Quick Links */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-[#FFFFFF] border border-[#EADEC8] rounded-2xl p-6 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#941D2A]">
                Community Guidelines
              </p>
              <h3 className="font-serif text-xl text-[#292522]">
                Celebrating Karnataka Responsibly
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-sm text-[#77716B] leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="text-[#C92332] font-serif">—</span>
                  <span>Keep posts focused on Karnataka&apos;s monuments, temples, festivals, crafts, food, and travel.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#C92332] font-serif">—</span>
                  <span>Share original photographs or clearly acknowledge community traditions with respect.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#C92332] font-serif">—</span>
                  <span>Flag off-topic or inappropriate content so HeritageHub moderators can review promptly.</span>
                </li>
              </ul>
            </div>

            <div className="bg-[#FBF6E8] border border-[#EADEC8] rounded-2xl p-6 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#941D2A]">
                Explore Featured Districts
              </p>
              <div className="grid grid-cols-2 gap-2">
                {['vijayanagara', 'mysuru', 'hassan', 'bagalkote', 'dakshina-kannada', 'bidar'].map(
                  (dId) => {
                    const d = districts.find((x) => x.id === dId);
                    if (!d) return null;
                    return (
                      <Link
                        key={d.id}
                        to={`/district/${d.id}`}
                        className="px-3 py-2 rounded-lg bg-[#FFFFFF] border border-[#EADEC8] hover:border-[#C92332] text-xs font-medium text-[#292522] flex items-center gap-1.5 truncate transition-colors"
                      >
                        <MapPin className="w-3 h-3 text-[#C92332] shrink-0" aria-hidden="true" />
                        <span className="truncate">{d.name}</span>
                      </Link>
                    );
                  },
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
