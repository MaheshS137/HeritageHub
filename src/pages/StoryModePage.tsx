import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Globe,
  Loader2,
  MapPin,
  Pause,
  Play,
  Route,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { HERITAGE_STORIES, type HeritageStory, type StoryChapter } from '../data/heritageStories';
import { resolveHeritageImage } from '../data/imageAssets';
import { HeritageImage } from '../components/HeritageImage';
import { PhotoCredit } from '../components/PhotoCredit';
import { MarkAsVisitedButton } from '../components/passport/MarkAsVisitedButton';
import { GsapParallaxFrame, RevealBlock } from '../components/motion/MotionPrimitives';
import { useI18n, type SupportedLanguage } from '../i18n/I18nContext';

function AudioWaveBars() {
  return (
    <span
      data-testid="audio-wave-bars"
      aria-hidden="true"
      className="inline-flex items-end gap-[2px] h-3 shrink-0"
    >
      <span className="hh-audio-wave-bar" style={{ animationDelay: '0s' }} />
      <span className="hh-audio-wave-bar" style={{ animationDelay: '0.18s' }} />
      <span className="hh-audio-wave-bar" style={{ animationDelay: '0.34s' }} />
    </span>
  );
}

interface NarrationLangMeta {
  code: SupportedLanguage;
  bcp47: 'en-IN' | 'kn-IN' | 'hi-IN';
  englishName: string;
  nativeLabel: string;
}

const NARRATION_LANGUAGES: NarrationLangMeta[] = [
  { code: 'en', bcp47: 'en-IN', englishName: 'English', nativeLabel: 'English' },
  { code: 'kn', bcp47: 'kn-IN', englishName: 'Kannada', nativeLabel: 'ಕನ್ನಡ' },
  { code: 'hi', bcp47: 'hi-IN', englishName: 'Hindi', nativeLabel: 'हिंदी' },
];

const NARRATION_LANG_MAP: Record<SupportedLanguage, NarrationLangMeta> = {
  en: NARRATION_LANGUAGES[0],
  kn: NARRATION_LANGUAGES[1],
  hi: NARRATION_LANGUAGES[2],
};

const KANNADA_SCRIPT_REGEX = /[\u0C80-\u0CFF]/;

function normalizeBcp47(tag: string): string {
  return (tag || '').trim().toLowerCase().replace(/_/g, '-');
}

function isEnglishOrHindiTag(langTag: string): boolean {
  const norm = normalizeBcp47(langTag);
  return norm === 'en' || norm.startsWith('en-') || norm === 'hi' || norm.startsWith('hi-');
}

/**
 * Strictly finds a SpeechSynthesisVoice matching the selected narration language.
 * For Kannada (kn-IN), matches kn-in, regional/script variants (kn, kn-*), or native
 * Kannada voice names while strictly excluding English and Hindi voices.
 */
function findVoiceForLanguage(
  voices: SpeechSynthesisVoice[],
  targetLang: SupportedLanguage,
): SpeechSynthesisVoice | null {
  if (!voices.length) return null;

  if (targetLang === 'kn') {
    const nonEnHi = voices.filter((v) => !isEnglishOrHindiTag(v.lang));
    return (
      nonEnHi.find((v) => normalizeBcp47(v.lang) === 'kn-in') ||
      nonEnHi.find((v) => {
        const tag = normalizeBcp47(v.lang);
        return tag === 'kn' || tag.startsWith('kn-');
      }) ||
      nonEnHi.find((v) => {
        const nameLower = (v.name || '').toLowerCase();
        return nameLower.includes('kannada') || (v.name || '').includes('ಕನ್ನಡ');
      }) ||
      null
    );
  }

  if (targetLang === 'hi') {
    const nonEnKn = voices.filter((v) => {
      const tag = normalizeBcp47(v.lang);
      return tag !== 'en' && !tag.startsWith('en-') && tag !== 'kn' && !tag.startsWith('kn-');
    });
    return (
      nonEnKn.find((v) => normalizeBcp47(v.lang) === 'hi-in') ||
      nonEnKn.find((v) => {
        const tag = normalizeBcp47(v.lang);
        return tag === 'hi' || tag.startsWith('hi-');
      }) ||
      nonEnKn.find((v) => {
        const nameLower = (v.name || '').toLowerCase();
        return nameLower.includes('hindi') || (v.name || '').includes('हिन्दी') || (v.name || '').includes('हिंदी');
      }) ||
      null
    );
  }

  return (
    voices.find((v) => normalizeBcp47(v.lang) === 'en-in') ||
    voices.find((v) => normalizeBcp47(v.lang).startsWith('en-')) ||
    voices.find((v) => normalizeBcp47(v.lang) === 'en') ||
    null
  );
}

/**
 * Splits narration text into natural sentence chunks (handling English punctuation
 * as well as Devanagari danda '।' used in Hindi) to keep playback responsive.
 */
function splitNarrationChunks(text: string, maxChunkChars = 240): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  const rawParts = cleaned
    .split(/(?<=[.!?।])\s+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let current = '';

  for (const part of rawParts) {
    if (part.length > maxChunkChars) {
      if (current.trim()) {
        chunks.push(current.trim());
        current = '';
      }
      const subParts = part.split(/(?<=[,;:])\s+/).filter(Boolean);
      let buf = '';
      for (const sp of subParts) {
        if ((buf + ' ' + sp).trim().length > maxChunkChars - 20 && buf) {
          chunks.push(buf.trim());
          buf = sp;
        } else {
          buf = (buf ? `${buf} ` : '') + sp;
        }
      }
      if (buf.trim()) chunks.push(buf.trim());
      continue;
    }

    if (maxChunkChars > 300) {
      // Group adjacent sentences up to maxChunkChars for cloud TTS fluency
      if ((current + ' ' + part).trim().length <= maxChunkChars) {
        current = (current ? `${current} ` : '') + part;
      } else {
        if (current.trim()) chunks.push(current.trim());
        current = part;
      }
    } else {
      chunks.push(part);
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks.length > 0 ? chunks : [cleaned];
}

function buildChapterNarrationText(chapter: StoryChapter, targetLang: SupportedLanguage): string {
  // Never substitute English text when Kannada or Hindi narration is selected
  const label = chapter.label[targetLang] || (targetLang === 'en' ? chapter.label.en : '');
  const title = chapter.title[targetLang] || (targetLang === 'en' ? chapter.title.en : '');
  const body = chapter.body[targetLang] || (targetLang === 'en' ? chapter.body.en : '');
  const quote = chapter.pullQuote
    ? chapter.pullQuote[targetLang] || (targetLang === 'en' ? chapter.pullQuote.en : '')
    : '';
  const sep = targetLang === 'hi' ? '। ' : '. ';
  return [label, title, body, quote].filter(Boolean).join(sep);
}

type PlaybackMode = 'idle' | 'story' | 'chapter';
type AudioEngine = 'none' | 'speech' | 'cloud-audio';

interface QueueSegment {
  chapterNumber: number;
  text: string;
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
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() =>
    typeof window !== 'undefined' && 'speechSynthesis' in window
      ? window.speechSynthesis.getVoices()
      : [],
  );
  const [kannadaCloudStatus, setKannadaCloudStatus] = useState<'unknown' | 'available' | 'unavailable'>('unknown');
  const [playbackMode, setPlaybackMode] = useState<PlaybackMode>('idle');
  const [speakingChapter, setSpeakingChapter] = useState<number | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState<string | null>(null);
  const [activeVoiceName, setActiveVoiceName] = useState<string | null>(null);

  // Monotonic token + engine refs prevent overlapping narrations or stale callbacks
  const playbackRunIdRef = useRef(0);
  const audioEngineRef = useRef<AudioEngine>('none');
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);
  const activeAudioUrlRef = useRef<string | null>(null);
  const fetchAbortRef = useRef<AbortController | null>(null);

  // Load and listen for browser SpeechSynthesis voices (many browsers populate asynchronously)
  useEffect(() => {
    if (!speechSupported) return;
    const synth = window.speechSynthesis;
    const syncVoices = () => {
      const list = synth.getVoices();
      if (list.length > 0) {
        setVoices(list);
      }
    };
    syncVoices();
    synth.addEventListener?.('voiceschanged', syncVoices);
    const prevHandler = synth.onvoiceschanged;
    synth.onvoiceschanged = syncVoices;
    const t1 = window.setTimeout(syncVoices, 200);
    const t2 = window.setTimeout(syncVoices, 650);
    const t3 = window.setTimeout(syncVoices, 1500);
    return () => {
      synth.removeEventListener?.('voiceschanged', syncVoices);
      if (synth.onvoiceschanged === syncVoices) {
        synth.onvoiceschanged = prevHandler ?? null;
      }
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [speechSupported]);

  // Check whether server-side Kannada (kn-IN) cloud narration is available as fallback
  useEffect(() => {
    let cancelled = false;
    fetch('/api/heritage/narration/status', { credentials: 'same-origin' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled) {
          setKannadaCloudStatus(data?.kannadaCloudAvailable ? 'available' : 'unavailable');
        }
      })
      .catch(() => {
        if (!cancelled) setKannadaCloudStatus('unavailable');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const cleanupCloudAudio = useCallback(() => {
    if (fetchAbortRef.current) {
      fetchAbortRef.current.abort();
      fetchAbortRef.current = null;
    }
    if (activeAudioRef.current) {
      activeAudioRef.current.onended = null;
      activeAudioRef.current.onerror = null;
      activeAudioRef.current.pause();
      activeAudioRef.current.src = '';
      activeAudioRef.current = null;
    }
    if (activeAudioUrlRef.current) {
      URL.revokeObjectURL(activeAudioUrlRef.current);
      activeAudioUrlRef.current = null;
    }
  }, []);

  const stopNarration = useCallback(() => {
    playbackRunIdRef.current += 1;
    audioEngineRef.current = 'none';
    cleanupCloudAudio();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setPlaybackMode('idle');
    setSpeakingChapter(null);
    setIsPaused(false);
    setIsLoadingAudio(false);
    setActiveVoiceName(null);
  }, [cleanupCloudAudio]);

  // Stop narration cleanly when switching story route or unmounting
  useEffect(() => {
    stopNarration();
    setVoiceMessage(null);
    return () => {
      stopNarration();
    };
  }, [slug, stopNarration]);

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

  const currentLangMeta = NARRATION_LANG_MAP[lang];
  const matchedVoiceForCurrentLang = useMemo(
    () => findVoiceForLanguage(voices, lang),
    [voices, lang],
  );
  const kannadaCloudReady = kannadaCloudStatus !== 'unavailable';
  const canNarrateCurrentLang =
    Boolean(matchedVoiceForCurrentLang) || (lang === 'kn' && kannadaCloudReady);
  const showNarrationControls = speechSupported || (lang === 'kn' && kannadaCloudReady);

  const pickLang = (obj: { en: string; kn: string; hi: string }) => obj[lang] || obj.en;

  /**
   * Plays genuine Kannada (kn-IN) narration via server-side Gemini TTS when the user's
   * browser/device does not have a native Kannada SpeechSynthesis voice installed.
   */
  const startKannadaCloudNarration = useCallback(
    (mode: 'story' | 'chapter', segments: QueueSegment[], runId: number) => {
      const flatQueue: Array<{ chapterNumber: number; chunk: string }> = [];
      for (const seg of segments) {
        for (const chunk of splitNarrationChunks(seg.text, 480)) {
          if (KANNADA_SCRIPT_REGEX.test(chunk)) {
            flatQueue.push({ chapterNumber: seg.chapterNumber, chunk });
          }
        }
      }

      if (flatQueue.length === 0) {
        setPlaybackMode('idle');
        setSpeakingChapter(null);
        setIsPaused(false);
        setIsLoadingAudio(false);
        setVoiceMessage(
          'Kannada text is unavailable for this section. Audio was not started in English or Hindi.',
        );
        return;
      }

      audioEngineRef.current = 'cloud-audio';
      setVoiceMessage(null);
      setPlaybackMode(mode);
      setSpeakingChapter(flatQueue[0].chapterNumber);
      setIsPaused(false);
      setIsLoadingAudio(true);
      setActiveVoiceName('Kannada Cloud Narration (kn-IN)');

      const controller = new AbortController();
      fetchAbortRef.current = controller;

      const fetchChunkBlob = async (text: string): Promise<{ blob: Blob; voiceLabel: string }> => {
        const res = await fetch('/api/heritage/narration/tts', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ lang: 'kn', text }),
          signal: controller.signal,
        });
        if (!res.ok) {
          let errMsg =
            'Kannada (kn-IN) voice narration is unavailable on this browser or device right now. Audio was not started in English or Hindi—you can still read the Kannada story below.';
          try {
            const payload = (await res.json()) as { error?: string };
            if (payload?.error) errMsg = payload.error;
          } catch {
            // Keep default clear Kannada message
          }
          throw new Error(errMsg);
        }
        const voiceLabel = res.headers.get('X-Narration-Voice') || 'Kannada Cloud Narration (kn-IN)';
        const blob = await res.blob();
        return { blob, voiceLabel };
      };

      const prefetched = new Map<number, Promise<{ blob: Blob; voiceLabel: string }>>();
      const getChunk = (index: number) => {
        if (!prefetched.has(index)) {
          prefetched.set(index, fetchChunkBlob(flatQueue[index].chunk));
        }
        return prefetched.get(index)!;
      };

      const playIndex = async (idx: number) => {
        if (playbackRunIdRef.current !== runId) return;
        if (idx >= flatQueue.length) {
          cleanupCloudAudio();
          audioEngineRef.current = 'none';
          setPlaybackMode('idle');
          setSpeakingChapter(null);
          setIsPaused(false);
          setIsLoadingAudio(false);
          setActiveVoiceName(null);
          return;
        }

        const item = flatQueue[idx];
        setSpeakingChapter(item.chapterNumber);
        setIsLoadingAudio(true);

        try {
          const { blob, voiceLabel } = await getChunk(idx);
          if (playbackRunIdRef.current !== runId) return;

          // Prefetch the next Kannada segment while this one plays
          if (idx + 1 < flatQueue.length) {
            void getChunk(idx + 1).catch(() => {});
          }

          if (activeAudioUrlRef.current) {
            URL.revokeObjectURL(activeAudioUrlRef.current);
            activeAudioUrlRef.current = null;
          }
          const url = URL.createObjectURL(blob);
          activeAudioUrlRef.current = url;

          const audio = new Audio(url);
          activeAudioRef.current = audio;
          setActiveVoiceName(voiceLabel);
          setIsLoadingAudio(false);

          audio.onended = () => {
            if (playbackRunIdRef.current !== runId) return;
            void playIndex(idx + 1);
          };

          audio.onerror = () => {
            if (playbackRunIdRef.current !== runId) return;
            cleanupCloudAudio();
            audioEngineRef.current = 'none';
            setPlaybackMode('idle');
            setSpeakingChapter(null);
            setIsPaused(false);
            setIsLoadingAudio(false);
            setActiveVoiceName(null);
            setVoiceMessage(
              'Unable to play Kannada (kn-IN) narration audio in this browser. The Kannada story text remains available below.',
            );
          };

          await audio.play();
        } catch (err) {
          if (playbackRunIdRef.current !== runId) return;
          if (err instanceof DOMException && err.name === 'AbortError') return;
          cleanupCloudAudio();
          audioEngineRef.current = 'none';
          setPlaybackMode('idle');
          setSpeakingChapter(null);
          setIsPaused(false);
          setIsLoadingAudio(false);
          setActiveVoiceName(null);
          setVoiceMessage(
            err instanceof Error
              ? err.message
              : 'Kannada (kn-IN) voice narration is unavailable on this device. Audio was not started in English or Hindi—you can continue reading the Kannada story below.',
          );
        }
      };

      void playIndex(0);
    },
    [cleanupCloudAudio],
  );

  /**
   * Starts speaking a sequence of chapter segments strictly in targetLang.
   * Checks native voice availability first (never falling back to English or Hindi for Kannada).
   * For Kannada without a native device voice, uses the dedicated server-side Kannada TTS service.
   */
  const startNarrationSegments = useCallback(
    (mode: 'story' | 'chapter', segments: QueueSegment[], targetLang: SupportedLanguage) => {
      if (segments.length === 0) return;

      // Always stop both SpeechSynthesis and Cloud Audio first to prevent simultaneous playback
      playbackRunIdRef.current += 1;
      const runId = playbackRunIdRef.current;
      audioEngineRef.current = 'none';
      cleanupCloudAudio();
      if (speechSupported) {
        window.speechSynthesis.cancel();
      }
      setIsLoadingAudio(false);

      const meta = NARRATION_LANG_MAP[targetLang];

      // Verify translated Kannada script exists before attempting Kannada narration
      if (targetLang === 'kn' && !segments.some((s) => KANNADA_SCRIPT_REGEX.test(s.text))) {
        setPlaybackMode('idle');
        setSpeakingChapter(null);
        setIsPaused(false);
        setActiveVoiceName(null);
        setVoiceMessage(
          'Kannada translation text is missing for this story section. Narration was not started in English or Hindi.',
        );
        return;
      }

      const synth = speechSupported ? window.speechSynthesis : null;
      const latestVoices = synth ? synth.getVoices() : [];
      const voicePool = latestVoices.length > 0 ? latestVoices : voices;
      if (latestVoices.length > 0 && latestVoices.length !== voices.length) {
        setVoices(latestVoices);
      }

      const matchedVoice = findVoiceForLanguage(voicePool, targetLang);

      if (!matchedVoice) {
        // For Kannada, automatically use the server-side Kannada TTS service unless explicitly unavailable
        if (targetLang === 'kn' && kannadaCloudStatus !== 'unavailable') {
          startKannadaCloudNarration(mode, segments, runId);
          return;
        }

        setPlaybackMode('idle');
        setSpeakingChapter(null);
        setIsPaused(false);
        setActiveVoiceName(null);
        setVoiceMessage(
          targetLang === 'kn'
            ? 'Kannada (kn-IN) narration voice is unavailable on this browser or device. Audio was not started in English or Hindi. The Kannada story text remains visible below so you can continue reading, or install a Kannada (kn-IN) system voice to listen.'
            : `${meta.englishName} (${meta.bcp47}) narration voice is not installed in this browser or device. Audio was not started in another language. Install a ${meta.englishName} system voice or switch to an available language to listen.`,
        );
        return;
      }

      if (!synth) return;

      const flatQueue: Array<{ chapterNumber: number; chunk: string }> = [];
      for (const seg of segments) {
        for (const chunk of splitNarrationChunks(seg.text)) {
          flatQueue.push({ chapterNumber: seg.chapterNumber, chunk });
        }
      }
      if (flatQueue.length === 0) return;

      audioEngineRef.current = 'speech';
      setVoiceMessage(null);
      setPlaybackMode(mode);
      setSpeakingChapter(flatQueue[0].chapterNumber);
      setIsPaused(false);
      setActiveVoiceName(matchedVoice.name);

      const speakIndex = (idx: number) => {
        if (playbackRunIdRef.current !== runId) return;
        if (idx >= flatQueue.length) {
          audioEngineRef.current = 'none';
          setPlaybackMode('idle');
          setSpeakingChapter(null);
          setIsPaused(false);
          setActiveVoiceName(null);
          return;
        }

        const item = flatQueue[idx];
        setSpeakingChapter(item.chapterNumber);

        const utterance = new SpeechSynthesisUtterance(item.chunk);
        utterance.lang = meta.bcp47;
        utterance.voice = matchedVoice;
        utterance.rate = targetLang === 'en' ? 0.96 : 0.92;

        utterance.onend = () => {
          if (playbackRunIdRef.current !== runId) return;
          speakIndex(idx + 1);
        };

        utterance.onerror = (ev) => {
          if (playbackRunIdRef.current !== runId) return;
          // Ignore intentional interruption errors triggered by cancel()
          if (ev.error === 'interrupted' || ev.error === 'canceled') return;
          audioEngineRef.current = 'none';
          setPlaybackMode('idle');
          setSpeakingChapter(null);
          setIsPaused(false);
          setActiveVoiceName(null);
          setVoiceMessage(
            `Unable to play ${meta.englishName} (${meta.bcp47}) narration in this browser. Please check device audio or voice settings.`,
          );
        };

        synth.speak(utterance);
      };

      speakIndex(0);
    },
    [speechSupported, voices, kannadaCloudStatus, cleanupCloudAudio, startKannadaCloudNarration],
  );

  const playFullStory = useCallback(
    (targetLang: SupportedLanguage = lang) => {
      if (!activeStory) return;
      const titleText = activeStory.title[targetLang] || (targetLang === 'en' ? activeStory.title.en : '');
      const subtitleText =
        activeStory.subtitle[targetLang] || (targetLang === 'en' ? activeStory.subtitle.en : '');
      const sep = targetLang === 'hi' ? '। ' : '. ';
      const segments: QueueSegment[] = activeStory.chapters.map((ch, idx) => ({
        chapterNumber: ch.number,
        text:
          idx === 0
            ? [titleText, subtitleText, buildChapterNarrationText(ch, targetLang)]
                .filter(Boolean)
                .join(sep)
            : buildChapterNarrationText(ch, targetLang),
      }));
      startNarrationSegments('story', segments, targetLang);
    },
    [activeStory, lang, startNarrationSegments],
  );

  const playChapter = useCallback(
    (chapterNumber: number, targetLang: SupportedLanguage = lang) => {
      if (!activeStory) return;
      const ch = activeStory.chapters.find((c) => c.number === chapterNumber);
      if (!ch) return;
      startNarrationSegments(
        'chapter',
        [{ chapterNumber: ch.number, text: buildChapterNarrationText(ch, targetLang) }],
        targetLang,
      );
    },
    [activeStory, lang, startNarrationSegments],
  );

  const pauseNarration = useCallback(() => {
    if (playbackMode === 'idle' || isPaused) return;
    if (audioEngineRef.current === 'cloud-audio' && activeAudioRef.current) {
      activeAudioRef.current.pause();
      setIsPaused(true);
      return;
    }
    if (speechSupported && audioEngineRef.current === 'speech') {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  }, [speechSupported, playbackMode, isPaused]);

  const resumeNarration = useCallback(() => {
    if (playbackMode === 'idle' || !isPaused) return;
    if (audioEngineRef.current === 'cloud-audio' && activeAudioRef.current) {
      void activeAudioRef.current.play().catch(() => {});
      setIsPaused(false);
      return;
    }
    if (speechSupported && audioEngineRef.current === 'speech') {
      window.speechSynthesis.resume();
      setIsPaused(false);
    }
  }, [speechSupported, playbackMode, isPaused]);

  /**
   * Switches narration & reading language.
   * If audio is active (playing or paused), immediately stops previous narration
   * and starts the newly selected language from the beginning.
   */
  const handleSelectNarrationLanguage = useCallback(
    (nextLang: SupportedLanguage) => {
      const wasActive = playbackMode !== 'idle';
      const prevMode = playbackMode;
      const prevChapter = speakingChapter;

      setLang(nextLang);
      setVoiceMessage(null);

      if (wasActive && activeStory) {
        if (prevMode === 'chapter' && prevChapter !== null) {
          playChapter(prevChapter, nextLang);
        } else {
          playFullStory(nextLang);
        }
      } else {
        stopNarration();
      }
    },
    [playbackMode, speakingChapter, activeStory, setLang, playChapter, playFullStory, stopNarration],
  );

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
              editorial storytelling in English, Kannada, and Hindi—complete with multilingual voice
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

  const isNarrating = playbackMode !== 'idle';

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

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Language Toggle inside Story Mode Sticky Bar */}
            <div
              role="group"
              aria-label="Story Mode Language"
              className="inline-flex items-center border border-[#FFFDF7]/20 rounded-md overflow-hidden"
            >
              {NARRATION_LANGUAGES.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  aria-pressed={lang === item.code}
                  onClick={() => handleSelectNarrationLanguage(item.code)}
                  className={`px-2.5 py-1 text-[11px] font-semibold cursor-pointer transition-colors ${
                    lang === item.code
                      ? 'bg-[#F8C928] text-[#201C1B]'
                      : 'text-[#FFFDF7]/75 hover:text-[#FFFDF7]'
                  }`}
                >
                  {item.nativeLabel}
                </button>
              ))}
            </div>

            {isNarrating && (
              <div className="inline-flex items-center gap-1.5">
                {isPaused ? (
                  <button
                    type="button"
                    onClick={resumeNarration}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#F8C928] text-[#201C1B] font-semibold cursor-pointer"
                  >
                    <Play className="w-3 h-3" />
                    <span>Resume</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={pauseNarration}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#F8C928]/50 text-[#F8C928] font-semibold cursor-pointer"
                  >
                    <Pause className="w-3 h-3" />
                    <span>Pause</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={stopNarration}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#C92332] text-[#FFFFFF] font-semibold cursor-pointer"
                >
                  <Square className="w-3 h-3" />
                  <span>Stop</span>
                </button>
              </div>
            )}

            <span className="tabular-nums text-[#F8C928] font-semibold">{readProgress}%</span>
          </div>
        </div>
      </div>

      {/* Full-Bleed Editorial Hero */}
      <section className="relative bg-[#201C1B] text-[#FFFDF7] overflow-hidden">
        <GsapParallaxFrame yPercent={6} className="absolute inset-0 w-full h-full pointer-events-none">
          <img
            src={resolveHeritageImage(activeStory.coverImageKey)}
            alt={activeStory.title.en}
            className="w-full h-full object-cover opacity-40"
          />
        </GsapParallaxFrame>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#201C1B] via-[#201C1B]/65 to-[#201C1B]/30"
        />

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

      {/* Historical Framing & Multilingual Listen Control Panel */}
      <div className="bg-[#FBF6E8] border-b border-[#EADEC8]">
        <div className="max-w-[1000px] mx-auto px-5 sm:px-8 py-5 space-y-4">
          {/* Listen Panel with English / ಕನ್ನಡ / हिंदी Selector & Play / Pause / Resume / Stop */}
          <div
            data-testid="story-narration-panel"
            className="bg-[#FFFFFF] border border-[#EADEC8] rounded-xl p-4 sm:p-5 shadow-[0_4px_14px_rgba(32,28,27,0.04)] space-y-3"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-[0.14em] text-[#941D2A]">
                    <Volume2 className="w-4 h-4 text-[#C92332]" aria-hidden="true" />
                    <span>Listen to Story Narration</span>
                  </span>
                  <span
                    data-testid="active-narration-lang"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#FBF6E8] border border-[#EADEC8] text-[11px] font-semibold text-[#292522]"
                  >
                    <Globe className="w-3 h-3 text-[#941D2A]" aria-hidden="true" />
                    <span>
                      {currentLangMeta.nativeLabel} ({currentLangMeta.bcp47})
                    </span>
                  </span>
                  {isNarrating && speakingChapter !== null && (
                    <span
                      data-testid="narration-status"
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#C92332]/10 text-[#941D2A] text-[11px] font-semibold"
                    >
                      {isLoadingAudio ? (
                        <>
                          <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                          <span>Loading Kannada audio · Chapter {speakingChapter}</span>
                        </>
                      ) : isPaused ? (
                        `Paused · Chapter ${speakingChapter}`
                      ) : (
                        <>
                          <AudioWaveBars />
                          <span>Playing · Chapter {speakingChapter}</span>
                        </>
                      )}
                    </span>
                  )}
                </div>

                {showNarrationControls ? (
                  <p className="text-xs text-[#77716B] flex flex-wrap items-center gap-1.5">
                    {canNarrateCurrentLang ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
                        <span>
                          Voice ready:{' '}
                          <strong className="font-medium text-[#292522]">
                            {activeVoiceName ||
                              matchedVoiceForCurrentLang?.name ||
                              'Kannada Cloud Narration (kn-IN)'}
                          </strong>
                        </span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-3.5 h-3.5 text-[#C92332] shrink-0" aria-hidden="true" />
                        <span className="text-[#941D2A]">
                          No {currentLangMeta.englishName} ({currentLangMeta.bcp47}) voice detected
                          on this device. You can still read the {currentLangMeta.englishName} text below.
                        </span>
                      </>
                    )}
                  </p>
                ) : (
                  <p className="text-xs text-[#941D2A] inline-flex items-center gap-1">
                    <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Voice narration is not supported in this browser.</span>
                  </p>
                )}
              </div>

              {showNarrationControls && (
                <div className="flex flex-wrap items-center gap-2.5">
                  {/* Narration Language Selector (English / ಕನ್ನಡ / हिंदी) */}
                  <div
                    role="group"
                    aria-label="Narration language"
                    className="inline-flex items-center rounded-md border border-[#EADEC8] bg-[#FBF6E8] p-0.5"
                  >
                    {NARRATION_LANGUAGES.map((item) => {
                      const active = lang === item.code;
                      return (
                        <button
                          key={item.code}
                          type="button"
                          data-narration-lang={item.code}
                          aria-pressed={active}
                          onClick={() => handleSelectNarrationLanguage(item.code)}
                          className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#201C1B] text-[#F8C928] shadow-xs'
                              : 'text-[#292522] hover:text-[#941D2A]'
                          }`}
                        >
                          {item.nativeLabel}
                        </button>
                      );
                    })}
                  </div>

                  {/* Playback Controls: Play / Pause / Resume / Stop */}
                  <div className="flex flex-wrap items-center gap-2">
                    {!isNarrating && (
                      <button
                        type="button"
                        data-testid="narration-play-btn"
                        onClick={() => playFullStory(lang)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold bg-[#C92332] hover:bg-[#941D2A] text-[#FFFFFF] transition-colors cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Play</span>
                      </button>
                    )}

                    {isNarrating && !isPaused && (
                      <button
                        type="button"
                        data-testid="narration-pause-btn"
                        onClick={pauseNarration}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold bg-[#201C1B] hover:bg-[#941D2A] text-[#F8C928] transition-colors cursor-pointer"
                      >
                        <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Pause</span>
                      </button>
                    )}

                    {isNarrating && isPaused && (
                      <button
                        type="button"
                        data-testid="narration-resume-btn"
                        onClick={resumeNarration}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold bg-[#C92332] hover:bg-[#941D2A] text-[#FFFFFF] transition-colors cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Resume</span>
                      </button>
                    )}

                    {isNarrating && (
                      <button
                        type="button"
                        data-testid="narration-stop-btn"
                        onClick={stopNarration}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold border border-[#EADEC8] bg-[#FFFDF7] hover:border-[#C92332] text-[#941D2A] transition-colors cursor-pointer"
                      >
                        <Square className="w-3 h-3" aria-hidden="true" />
                        <span>Stop</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {voiceMessage && (
              <div
                role="status"
                data-testid="voice-unavailable-notice"
                className="flex items-start gap-2 rounded-lg border border-[#C92332]/30 bg-[#C92332]/8 px-3.5 py-2.5 text-xs text-[#941D2A]"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#C92332]" aria-hidden="true" />
                <span>{voiceMessage}</span>
              </div>
            )}
          </div>

          <p className="text-xs text-[#77716B]">
            <strong className="text-[#941D2A]">Archival Note:</strong>{' '}
            {activeStory.historicalFramingNote}
          </p>
        </div>
      </div>

      {/* 6 Immersive Alternating Dark & Light Chapters */}
      <div>
        {activeStory.chapters.map((chapter, idx) => {
          const isDark = idx % 2 === 1;
          const isSpeakingThis = speakingChapter === chapter.number && isNarrating;

          return (
            <section
              key={chapter.number}
              data-chapter-number={chapter.number}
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

                  {showNarrationControls && (
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Inline Language Selector beside Chapter Listen Button */}
                      <div
                        role="group"
                        aria-label={`Chapter ${chapter.number} narration language`}
                        className={`inline-flex items-center rounded-md border p-0.5 text-[11px] ${
                          isDark
                            ? 'border-[#FFFDF7]/20 bg-[#292522]'
                            : 'border-[#EADEC8] bg-[#FBF6E8]'
                        }`}
                      >
                        {NARRATION_LANGUAGES.map((item) => {
                          const active = lang === item.code;
                          return (
                            <button
                              key={item.code}
                              type="button"
                              aria-pressed={active}
                              onClick={() => handleSelectNarrationLanguage(item.code)}
                              className={`px-2 py-1 rounded font-semibold transition-colors cursor-pointer ${
                                active
                                  ? isDark
                                    ? 'bg-[#F8C928] text-[#201C1B]'
                                    : 'bg-[#201C1B] text-[#F8C928]'
                                  : isDark
                                    ? 'text-[#FFFDF7]/75 hover:text-[#FFFDF7]'
                                    : 'text-[#292522] hover:text-[#941D2A]'
                              }`}
                            >
                              {item.nativeLabel}
                            </button>
                          );
                        })}
                      </div>

                      {!isSpeakingThis ? (
                        <button
                          type="button"
                          data-chapter-listen={chapter.number}
                          onClick={() => playChapter(chapter.number, lang)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                            isDark
                              ? 'border-[#FFFDF7]/25 text-[#F8C928] hover:border-[#F8C928]'
                              : 'border-[#EADEC8] bg-[#FBF6E8] text-[#941D2A] hover:border-[#C92332]'
                          }`}
                        >
                          <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Listen ({currentLangMeta.nativeLabel})</span>
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            data-chapter-toggle={chapter.number}
                            onClick={isPaused ? resumeNarration : pauseNarration}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-[#C92332] text-[#FFFFFF] border border-[#C92332] transition-colors cursor-pointer"
                          >
                            {isPaused ? (
                              <>
                                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Resume</span>
                              </>
                            ) : isLoadingAudio ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                                <span>Loading…</span>
                              </>
                            ) : (
                              <>
                                <AudioWaveBars />
                                <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Pause</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            data-chapter-stop={chapter.number}
                            onClick={stopNarration}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                              isDark
                                ? 'border-[#FFFDF7]/30 text-[#FFFDF7] hover:border-[#F8C928]'
                                : 'border-[#EADEC8] bg-[#FFFFFF] text-[#941D2A] hover:border-[#C92332]'
                            }`}
                          >
                            <Square className="w-3 h-3" aria-hidden="true" />
                            <span>Stop</span>
                          </button>
                        </>
                      )}
                    </div>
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
                  <RevealBlock className="pt-2">
                    <figure className="space-y-2">
                      <GsapParallaxFrame
                        yPercent={6}
                        className="aspect-[16/9] w-full rounded-xl border border-[#EADEC8]/40 shadow-[0_14px_34px_rgba(0,0,0,0.2)]"
                      >
                        <HeritageImage
                          src={resolveHeritageImage(chapter.imageKey)}
                          alt={chapter.imageCaption || chapter.title.en}
                          containerClassName="w-full h-full"
                        />
                      </GsapParallaxFrame>
                      <figcaption
                        className={`text-xs flex flex-wrap items-center justify-between gap-2 ${
                          isDark ? 'text-[#FFFDF7]/70' : 'text-[#77716B]'
                        }`}
                      >
                        <span>{chapter.imageCaption}</span>
                        <PhotoCredit imageKey={chapter.imageKey} />
                      </figcaption>
                    </figure>
                  </RevealBlock>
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
