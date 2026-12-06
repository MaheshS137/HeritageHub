import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  MapPin,
  Pause,
  Play,
  Route,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { HERITAGE_STORIES, type HeritageStory } from '../data/heritageStories';
import { resolveHeritageImage } from '../data/imageAssets';
import { HeritageImage } from '../components/HeritageImage';
import { PhotoCredit } from '../components/PhotoCredit';
import { MarkAsVisitedButton } from '../components/passport/MarkAsVisitedButton';
import { useI18n, type SupportedLanguage } from '../i18n/I18nContext';

function pickVoiceForLang(lang: SupportedLanguage): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const targetPrefix = lang === 'kn' ? 'kn' : lang === 'hi' ? 'hi' : 'en-IN';
  const exact = voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix.toLowerCase()));
  if (exact) return exact;
  if (lang === 'en') {
    return voices.find((v) => v.lang.toLowerCase().startsWith('en')) || null;
  }
  return null;
}

export function StoryModePage() {
  const { slug } = useParams<{ slug?: string }>();
  const { lang, setLang } = useI18n();

  const activeStory: HeritageStory | null = useMemo(() => {
    if (!slug) return null;
    return HERITAGE_STORIES.find((s) => s.slug === slug) ?? null;
  }, [slug]);

  const [readProgress, setReadProgress] = useState(0);
  const [speechSupported] = useState(
    () => typeof window !== 'undefined' && 'speechSynthesis' in window,
  );
  const [speakingChapter, setSpeakingChapter] = useState<number | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);

  // Cleanly stop browser speech narration on route/language change or unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [slug, lang]);

  useEffect(() => {
    if (!activeStory) return;
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      if (total <= 0) {
        setReadProgress(0);
        return;
      }
      setReadProgress(Math.min(100, Math.max(0, Math.round((window.scrollY / total) * 100))));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [activeStory]);

  const pickLang = (obj: { en: string; kn: string; hi: string }) => obj[lang] || obj.en;

  const stopNarration = () => {
    if (speechSupported) {
      window.speechSynthesis.cancel();
    }
    setSpeakingChapter(null);
    setIsPaused(false);
  };

  const toggleChapterNarration = (chapterNum: number, textToRead: string) => {
    if (!speechSupported) return;

    if (speakingChapter === chapterNum) {
      if (isPaused) {
        window.speechSynthesis.resume();
        setIsPaused(false);
      } else {
        window.speechSynthesis.pause();
        setIsPaused(true);
      }
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = lang === 'kn' ? 'kn-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
    utterance.rate = 0.96;

    const matchedVoice = pickVoiceForLang(lang);
    if (matchedVoice) {
      utterance.voice = matchedVoice;
      setVoiceNote(null);
    } else if (lang !== 'en') {
      setVoiceNote(
        `Your browser does not have a dedicated ${lang === 'kn' ? 'Kannada' : 'Hindi'} system voice installed; playback uses the browser default voice.`,
      );
    } else {
      setVoiceNote(null);
    }

    utterance.onend = () => {
      setSpeakingChapter(null);
      setIsPaused(false);
    };
    utterance.onerror = () => {
      setSpeakingChapter(null);
      setIsPaused(false);
    };

    setSpeakingChapter(chapterNum);
    setIsPaused(false);
    window.speechSynthesis.speak(utterance);
  };

  // STORIES INDEX VIEW (/stories)
  if (!slug) {
    return (
      <div className="bg-[#FFFDF7] min-h-screen pb-24">
        <section className="bg-[#201C1B] text-[#FFFDF7] border-b-4 border-[#C92332] py-14 lg:py-18">
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#F8C928]">
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Immersive 6-Chapter Storytelling</span>
            </p>
            <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-medium leading-[1.1]">
              Karnataka Story Mode
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#FFFDF7]/80 max-w-[66ch] leading-relaxed">
              Step inside Karnataka’s flagship monuments and living traditions through chapter-based
              editorial storytelling in English, Kannada, and Hindi—complete with built-in voice
              narration, historical photography, and direct links to the District Tree and Trip
              Planner.
            </p>
          </div>
        </section>

        <section className="max-w-[1240px] mx-auto px-5 sm:px-8 pt-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {HERITAGE_STORIES.map((story) => (
              <Link
                key={story.slug}
                to={`/stories/${story.slug}`}
                className="group bg-[#FFFFFF] border border-[#EADEC8] hover:border-[#C92332] rounded-2xl overflow-hidden shadow-[0_8px_24px_rgba(32,28,27,0.05)] hover:shadow-[0_14px_34px_rgba(148,29,42,0.12)] transition-all flex flex-col justify-between"
              >
                <div>
                  <HeritageImage
                    src={resolveHeritageImage(story.coverImageKey)}
                    alt={story.title.en}
                    zoomOnHover
                    containerClassName="aspect-[16/10] w-full border-b border-[#EADEC8]"
                  />
                  <div className="p-6 space-y-2.5">
                    <div className="flex items-center justify-between text-xs text-[#941D2A] font-semibold uppercase tracking-[0.12em]">
                      <span>{story.districtName}</span>
                      <span className="inline-flex items-center gap-1 text-[#77716B] font-normal normal-case tracking-normal tabular-nums">
                        <Clock className="w-3 h-3" />
                        {story.readingMinutes} min · 6 Chapters
                      </span>
                    </div>
                    <h2 className="font-serif text-2xl font-medium text-[#292522] group-hover:text-[#941D2A] leading-snug">
                      {pickLang(story.title)}
                    </h2>
                    <p className="text-sm text-[#77716B] leading-relaxed line-clamp-3">
                      {pickLang(story.summary)}
                    </p>
                  </div>
                </div>
                <div className="px-6 py-4 bg-[#FFFDF7] border-t border-[#EADEC8] flex items-center justify-between text-xs font-semibold text-[#C92332]">
                  <span>Enter Story Mode</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    );
  }

  // NOT FOUND STORY
  if (!activeStory) {
    return (
      <div className="bg-[#FFFDF7] min-h-screen py-20 px-5 sm:px-8 text-center space-y-4">
        <h1 className="font-serif text-3xl text-[#292522]">Story Not Found</h1>
        <Link
          to="/stories"
          className="inline-flex px-5 py-2.5 text-xs font-semibold bg-[#C92332] text-[#FFFFFF] rounded-md"
        >
          Browse All Karnataka Stories
        </Link>
      </div>
    );
  }

  const relatedStories = HERITAGE_STORIES.filter((s) =>
    activeStory.relatedStorySlugs.includes(s.slug),
  );

  return (
    <div className="bg-[#FFFDF7] min-h-screen">
      {/* Sticky Chapter Reading Progress Bar */}
      <div className="sticky top-16 z-30 bg-[#201C1B]/95 backdrop-blur-md border-b border-[#FFFDF7]/15 text-[#FFFDF7]">
        <div className="h-[3px] w-full bg-[#FFFDF7]/15">
          <div
            className="h-full bg-gradient-to-r from-[#F8C928] to-[#C92332] transition-[width] duration-150"
            style={{ width: `${readProgress}%` }}
          />
        </div>
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/stories"
              className="inline-flex items-center gap-1 text-[#F8C928] hover:underline shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Stories</span>
            </Link>
            <span className="text-[#FFFDF7]/35">|</span>
            <span className="font-serif text-sm truncate">{pickLang(activeStory.title)}</span>
          </div>

          <div className="flex items-center gap-3">
            {/* Language Toggle inside Story Mode */}
            <div className="inline-flex items-center border border-[#FFFDF7]/20 rounded-md overflow-hidden">
              {(['en', 'kn', 'hi'] as SupportedLanguage[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    stopNarration();
                    setLang(code);
                  }}
                  className={`px-2 py-1 text-[11px] font-semibold cursor-pointer ${
                    lang === code
                      ? 'bg-[#F8C928] text-[#201C1B]'
                      : 'text-[#FFFDF7]/75 hover:text-[#FFFDF7]'
                  }`}
                >
                  {code === 'en' ? 'EN' : code === 'kn' ? 'ಕನ್ನಡ' : 'हिन्दी'}
                </button>
              ))}
            </div>

            {speakingChapter !== null && (
              <button
                type="button"
                onClick={stopNarration}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#C92332] text-[#FFFFFF] font-semibold cursor-pointer"
              >
                <Square className="w-3 h-3" />
                <span>Stop Audio</span>
              </button>
            )}

            <span className="tabular-nums text-[#F8C928] font-semibold">{readProgress}%</span>
          </div>
        </div>
      </div>

      {/* Full-Bleed Editorial Hero */}
      <section className="relative bg-[#201C1B] text-[#FFFDF7] overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={resolveHeritageImage(activeStory.coverImageKey)}
            alt={activeStory.title.en}
            className="w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#201C1B] via-[#201C1B]/65 to-[#201C1B]/30" />
        </div>

        <div className="relative max-w-[1000px] mx-auto px-5 sm:px-8 py-20 sm:py-28 space-y-6">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#F8C928]">
            <span>{activeStory.districtName} District</span>
            <span>·</span>
            <span>{activeStory.eraLabel}</span>
            <span>·</span>
            <span className="tabular-nums">{activeStory.readingMinutes} min read</span>
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium leading-[1.08] text-[#FFFDF7]">
            {pickLang(activeStory.title)}
          </h1>
          <p className="font-serif text-lg sm:text-xl text-[#FFFDF7]/85 max-w-[60ch] leading-relaxed">
            {pickLang(activeStory.subtitle)}
          </p>

          <div className="pt-3 flex flex-wrap items-center gap-3">
            <MarkAsVisitedButton
              destinationKey={`story:${activeStory.slug}`}
              destinationType="story"
              destinationName={activeStory.title.en}
              districtId={activeStory.districtId}
              districtName={activeStory.districtName}
              categoryTag={activeStory.categoryTag}
            />
            <Link
              to={`/district/${activeStory.districtId}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#F8C928] text-[#201C1B] hover:bg-[#eab915] rounded-md"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Open {activeStory.districtName} District Tree</span>
            </Link>
            <Link
              to={`/trip-planner?district=${encodeURIComponent(activeStory.districtId)}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border border-[#FFFDF7]/30 text-[#FFFDF7] hover:border-[#F8C928] hover:text-[#F8C928] rounded-md"
            >
              <Route className="w-3.5 h-3.5" />
              <span>Add to Trip Planner</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Historical Framing & Audio Notice */}
      <div className="bg-[#FBF6E8] border-b border-[#EADEC8]">
        <div className="max-w-[1000px] mx-auto px-5 sm:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#77716B]">
          <p>
            <strong className="text-[#941D2A]">Archival Note:</strong>{' '}
            {activeStory.historicalFramingNote}
          </p>
          {!speechSupported && (
            <span className="inline-flex items-center gap-1 text-[#941D2A] shrink-0">
              <VolumeX className="w-3.5 h-3.5" />
              Voice narration unavailable in this browser
            </span>
          )}
        </div>
        {voiceNote && (
          <div className="max-w-[1000px] mx-auto px-5 sm:px-8 pb-3 text-xs text-[#941D2A]">
            {voiceNote}
          </div>
        )}
      </div>

      {/* 6 Immersive Alternating Dark & Light Chapters */}
      <div>
        {activeStory.chapters.map((chapter, idx) => {
          const isDark = idx % 2 === 1;
          const isSpeakingThis = speakingChapter === chapter.number;
          const narrationText = `${pickLang(chapter.title)}. ${pickLang(chapter.body)}`;

          return (
            <section
              key={chapter.number}
              className={`py-16 sm:py-20 border-b ${
                isDark
                  ? 'bg-[#201C1B] text-[#FFFDF7] border-[#FFFDF7]/10'
                  : 'bg-[#FFFDF7] text-[#292522] border-[#EADEC8]'
              }`}
            >
              <div className="max-w-[820px] mx-auto px-5 sm:px-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p
                    className={`text-xs font-semibold uppercase tracking-[0.18em] ${
                      isDark ? 'text-[#F8C928]' : 'text-[#941D2A]'
                    }`}
                  >
                    {pickLang(chapter.label)}
                  </p>

                  {speechSupported && (
                    <button
                      type="button"
                      onClick={() => toggleChapterNarration(chapter.number, narrationText)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                        isSpeakingThis
                          ? 'bg-[#C92332] text-[#FFFFFF] border-[#C92332]'
                          : isDark
                            ? 'border-[#FFFDF7]/25 text-[#F8C928] hover:border-[#F8C928]'
                            : 'border-[#EADEC8] bg-[#FBF6E8] text-[#941D2A] hover:border-[#C92332]'
                      }`}
                    >
                      {isSpeakingThis && !isPaused ? (
                        <>
                          <Pause className="w-3.5 h-3.5" />
                          <span>Pause Narration</span>
                        </>
                      ) : isSpeakingThis && isPaused ? (
                        <>
                          <Play className="w-3.5 h-3.5" />
                          <span>Resume Narration</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Listen to Chapter</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                <h2 className="font-serif text-3xl sm:text-4xl font-medium leading-[1.15]">
                  {pickLang(chapter.title)}
                </h2>

                <p
                  className={`text-base sm:text-lg leading-[1.85] max-w-[68ch] ${
                    isDark ? 'text-[#FFFDF7]/88' : 'text-[#292522]'
                  }`}
                >
                  {pickLang(chapter.body)}
                </p>

                {chapter.pullQuote && (
                  <blockquote
                    className={`my-6 py-4 px-6 rounded-xl border font-serif text-xl sm:text-2xl italic leading-snug ${
                      isDark
                        ? 'bg-[#292522] border-[#F8C928]/40 text-[#F8C928]'
                        : 'bg-[#FBF6E8] border-[#EADEC8] text-[#941D2A]'
                    }`}
                  >
                    &ldquo;{pickLang(chapter.pullQuote)}&rdquo;
                  </blockquote>
                )}

                {chapter.imageKey && (
                  <figure className="pt-2 space-y-2">
                    <HeritageImage
                      src={resolveHeritageImage(chapter.imageKey)}
                      alt={chapter.imageCaption || chapter.title.en}
                      containerClassName="aspect-[16/9] w-full rounded-xl border border-[#EADEC8]/40 shadow-[0_14px_34px_rgba(0,0,0,0.2)]"
                    />
                    <figcaption
                      className={`text-xs flex flex-wrap items-center justify-between gap-2 ${
                        isDark ? 'text-[#FFFDF7]/70' : 'text-[#77716B]'
                      }`}
                    >
                      <span>{chapter.imageCaption}</span>
                      <PhotoCredit imageKey={chapter.imageKey} />
                    </figcaption>
                  </figure>
                )}
              </div>
            </section>
          );
        })}
      </div>

      {/* Story Closing Actions & Related Stories */}
      <section className="bg-[#FBF6E8] py-16">
        <div className="max-w-[1000px] mx-auto px-5 sm:px-8 space-y-10">
          <div className="bg-[#FFFFFF] border border-[#EADEC8] rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#941D2A]">
                Continue Your Journey
              </p>
              <h3 className="mt-1 font-serif text-2xl text-[#292522]">
                Explore {activeStory.districtName} in Person &amp; Across Time
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to={`/timeline?era=${encodeURIComponent(activeStory.eraId)}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border border-[#EADEC8] bg-[#FFFDF7] hover:border-[#C92332] text-[#941D2A] rounded-md"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>View Era in Timeline</span>
              </Link>
              <Link
                to={`/district/${activeStory.districtId}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#C92332] hover:bg-[#941D2A] text-[#FFFFFF] rounded-md"
              >
                <span>Open District Tree</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {relatedStories.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-serif text-2xl text-[#292522]">Related Karnataka Stories</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {relatedStories.map((rs) => (
                  <Link
                    key={rs.slug}
                    to={`/stories/${rs.slug}`}
                    className="group bg-[#FFFFFF] border border-[#EADEC8] hover:border-[#C92332] rounded-xl overflow-hidden flex items-center gap-4 p-3 transition-colors"
                  >
                    <img
                      src={resolveHeritageImage(rs.coverImageKey)}
                      alt={rs.title.en}
                      className="w-24 h-20 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#941D2A]">
                        {rs.districtName}
                      </p>
                      <h4 className="font-serif text-lg text-[#292522] group-hover:text-[#941D2A] truncate">
                        {pickLang(rs.title)}
                      </h4>
                      <span className="text-xs text-[#C92332] font-semibold">Read Story →</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
