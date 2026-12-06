import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Heart, MapPin, MessageSquare } from 'lucide-react';
import {
  AuthorAvatar,
  formatPostDate,
  getCategoryLabel,
  type CommunityPost,
} from './CommunityPage';
import { UnavailableNotice } from '../components/culture/UnavailableNotice';

interface PublicProfile {
  id: string;
  fullName: string;
  role: string;
  avatarUrl: string;
  bioIntro: string;
  homeDistrict: string;
  interests: string[];
  memberSince: string;
  isOwnProfile: boolean;
}

export function CommunityProfilePage() {
  const { accountId } = useParams<{ accountId: string }>();
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [isPrivateError, setIsPrivateError] = useState(false);

  useEffect(() => {
    if (!accountId) return;
    let active = true;
    setLoading(true);
    setNotFound(false);
    setIsPrivateError(false);
    fetch(`/api/community/profiles/${encodeURIComponent(accountId)}`)
      .then(async (res) => {
        if (!active) return;
        if (res.status === 403) {
          setIsPrivateError(true);
          return;
        }
        if (!res.ok) {
          setNotFound(true);
          return;
        }
        const data = await res.json();
        setProfile(data.profile || null);
        setPosts(data.posts || []);
      })
      .catch(() => {
        if (active) setNotFound(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [accountId]);

  if (loading) {
    return (
      <div className="bg-[#FFFDF7] min-h-screen py-16 px-5 sm:px-8" aria-busy="true">
        <div className="max-w-[960px] mx-auto space-y-6">
          <div className="h-36 bg-[#EADEC8]/60 animate-pulse rounded-2xl" />
          <div className="h-60 bg-[#EADEC8]/40 animate-pulse rounded-2xl" />
        </div>
      </div>
    );
  }

  if (isPrivateError || notFound || !profile) {
    return (
      <div className="bg-[#FFFDF7] min-h-screen py-20 px-5 sm:px-8">
        <UnavailableNotice
          title={isPrivateError ? 'This Profile Is Private' : 'Contributor Profile Not Found'}
          message={
            isPrivateError
              ? 'This HeritageHub member keeps their profile private.'
              : 'This Heritage Community contributor profile could not be found.'
          }
          detail="Return to the Heritage Community feed to browse public Karnataka heritage posts."
        />
        <div className="mt-6 text-center">
          <Link
            to="/community"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#C92332] text-[#FFFFFF] rounded-md"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Heritage Community</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FFFDF7] min-h-screen pb-20">
      <section className="bg-[#FFFFFF] border-b border-[#EADEC8] py-10">
        <div className="max-w-[960px] mx-auto px-5 sm:px-8 space-y-6">
          <Link
            to="/community"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#941D2A] hover:text-[#C92332]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Heritage Community Feed</span>
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-start gap-6">
            <AuthorAvatar name={profile.fullName} avatarUrl={profile.avatarUrl} size="lg" />
            <div className="flex-1 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#941D2A]">
                    {profile.role === 'JOURNALIST'
                      ? 'Heritage Journalist'
                      : profile.role === 'ADMIN'
                        ? 'Platform Curator'
                        : 'Community Contributor'}
                  </p>
                  <h1 className="mt-1 font-serif text-3xl sm:text-4xl text-[#292522]">
                    {profile.fullName}
                  </h1>
                </div>
                {profile.isOwnProfile && (
                  <Link
                    to="/community"
                    className="px-3.5 py-2 text-xs font-semibold border border-[#EADEC8] hover:border-[#C92332] text-[#941D2A] rounded-md"
                  >
                    Edit Profile in Community
                  </Link>
                )}
              </div>

              {profile.bioIntro && (
                <p className="text-sm sm:text-base text-[#77716B] leading-relaxed max-w-[62ch]">
                  {profile.bioIntro}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-4 text-xs text-[#77716B] pt-1">
                {profile.homeDistrict && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#C92332]" aria-hidden="true" />
                    <span>{profile.homeDistrict}, Karnataka</span>
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#C92332]" aria-hidden="true" />
                  <span>Joined {formatPostDate(profile.memberSince)}</span>
                </span>
                <span className="tabular-nums font-semibold text-[#292522]">
                  {posts.length} {posts.length === 1 ? 'Published Post' : 'Published Posts'}
                </span>
              </div>

              {profile.interests.length > 0 && (
                <div className="pt-2 flex flex-wrap items-center gap-2 text-xs text-[#941D2A]">
                  <span className="font-semibold text-[#292522]">Interests:</span>
                  {profile.interests.map((slug, idx) => (
                    <span key={slug}>
                      {getCategoryLabel(slug)}
                      {idx < profile.interests.length - 1 ? ' · ' : ''}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Contributor's Published Posts */}
      <section className="max-w-[960px] mx-auto px-5 sm:px-8 pt-10 space-y-6">
        <h2 className="font-serif text-2xl text-[#292522] pb-3 border-b border-[#EADEC8]">
          Shared Heritage Stories
        </h2>

        {posts.length === 0 ? (
          <div className="bg-[#FFFFFF] border border-[#EADEC8] rounded-2xl p-10 text-center text-sm text-[#77716B]">
            No public community posts shared yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {posts.map((post) => (
              <article
                key={post.id}
                className="bg-[#FFFFFF] border border-[#EADEC8] rounded-2xl p-6 space-y-4"
              >
                <p className="text-xs text-[#77716B]">
                  {post.districtName && (
                    <>
                      <Link
                        to={`/district/${post.districtId}`}
                        className="font-semibold text-[#941D2A] hover:underline"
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

                {post.title && (
                  <h3 className="font-serif text-xl sm:text-2xl text-[#292522]">{post.title}</h3>
                )}

                <p className="text-sm sm:text-base text-[#292522] leading-relaxed whitespace-pre-line">
                  {post.content}
                </p>

                {post.imageUrl && (
                  <img
                    src={post.imageUrl}
                    alt={post.title || profile.fullName}
                    className="w-full max-h-96 object-cover rounded-xl border border-[#EADEC8]"
                  />
                )}

                <div className="pt-3 border-t border-[#EADEC8] flex items-center justify-between text-xs text-[#77716B]">
                  <div className="flex items-center gap-4 tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Heart className="w-3.5 h-3.5 text-[#C92332]" />
                      {post.likeCount}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MessageSquare className="w-3.5 h-3.5 text-[#941D2A]" />
                      {post.commentCount}
                    </span>
                  </div>
                  <Link
                    to="/community"
                    className="font-semibold text-[#C92332] hover:underline"
                  >
                    Open in Community Feed →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
