import crypto from 'node:crypto';
import express from 'express';
import { GoogleGenAI } from '@google/genai';
import { createRateLimitMiddleware } from '../security.ts';

export const narrationRouter = express.Router();

const KANNADA_SCRIPT_REGEX = /[\u0C80-\u0CFF]/;
const MAX_TTS_TEXT_LENGTH = 1400;
const MAX_CACHE_ENTRIES = 64;
const GOOGLE_TTS_SEGMENT_LIMIT = 180;

interface CachedAudio {
  buffer: Buffer;
  mimeType: 'audio/wav' | 'audio/mpeg';
  voiceLabel: string;
}

// Module-scope Gemini TTS client (v1beta required for speechMetadata and speechConfig)
let cachedTtsAi: GoogleGenAI | null = null;
let cachedApiKey = '';

function getTtsClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim() || '';
  if (!apiKey) return null;
  if (!cachedTtsAi || cachedApiKey !== apiKey) {
    cachedApiKey = apiKey;
    cachedTtsAi = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedTtsAi;
}

// In-memory LRU cache of synthesized Kannada audio buffers
const audioCache = new Map<string, CachedAudio>();

function getCachedAudio(key: string): CachedAudio | undefined {
  const hit = audioCache.get(key);
  if (!hit) return undefined;
  audioCache.delete(key);
  audioCache.set(key, hit);
  return hit;
}

function setCachedAudio(key: string, entry: CachedAudio): void {
  if (audioCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = audioCache.keys().next().value;
    if (oldestKey) audioCache.delete(oldestKey);
  }
  audioCache.set(key, entry);
}

/**
 * Splits Kannada text cleanly on sentence/clause boundaries into <= 180-character phrases
 * so every Kannada sentence is spoken naturally without mid-word truncation.
 */
function splitKannadaPhrases(text: string, maxLen = GOOGLE_TTS_SEGMENT_LIMIT): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];

  const sentences = cleaned
    .split(/(?<=[.!?।])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const phrases: string[] = [];

  for (const sentence of sentences) {
    if (sentence.length <= maxLen) {
      phrases.push(sentence);
      continue;
    }

    const clauses = sentence
      .split(/(?<=[,;:\-–—])\s+/)
      .map((c) => c.trim())
      .filter(Boolean);

    let buf = '';
    for (const clause of clauses) {
      if (clause.length > maxLen) {
        if (buf) {
          phrases.push(buf);
          buf = '';
        }
        const words = clause.split(/\s+/);
        let wordBuf = '';
        for (const w of words) {
          if ((wordBuf ? `${wordBuf} ${w}` : w).length > maxLen && wordBuf) {
            phrases.push(wordBuf);
            wordBuf = w;
          } else {
            wordBuf = wordBuf ? `${wordBuf} ${w}` : w;
          }
        }
        if (wordBuf) phrases.push(wordBuf);
        continue;
      }

      const candidate = buf ? `${buf} ${clause}` : clause;
      if (candidate.length > maxLen && buf) {
        phrases.push(buf);
        buf = clause;
      } else {
        buf = candidate;
      }
    }
    if (buf) phrases.push(buf);
  }

  return phrases;
}

async function synthesizeViaGeminiKannada(text: string): Promise<CachedAudio | null> {
  const ttsAi = getTtsClient();
  if (!ttsAi) return null;

  const response = await ttsAi.models.generateContent({
    model: 'gemini-3.8-flash-lite-tts',
    contents: [
      {
        role: 'user',
        parts: [
          {
            text,
            speechMetadata: {
              style:
                'Clear, warm Karnataka Kannada (kn-IN) heritage documentary narrator reading naturally in Kannada with accurate pronunciation.',
            },
          },
        ],
      },
    ],
    config: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) return null;

  return {
    buffer: Buffer.from(base64Audio, 'base64'),
    mimeType: 'audio/wav',
    voiceLabel: 'Kannada Studio Voice (kn-IN)',
  };
}

async function synthesizeViaKannadaCloudTts(text: string): Promise<CachedAudio | null> {
  const phrases = splitKannadaPhrases(text, GOOGLE_TTS_SEGMENT_LIMIT);
  if (phrases.length === 0) return null;

  const mp3Parts: Buffer[] = [];
  for (const phrase of phrases) {
    const params = new URLSearchParams({
      ie: 'UTF-8',
      tl: 'kn',
      client: 'tw-ob',
      q: phrase,
    });
    const url = `https://translate.google.com/translate_tts?${params.toString()}`;
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
        Referer: 'https://translate.google.com/',
      },
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) {
      throw new Error(`Kannada TTS upstream returned HTTP ${res.status}`);
    }

    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (!contentType.includes('audio') && !contentType.includes('mpeg')) {
      throw new Error(`Unexpected Kannada TTS content-type: ${contentType}`);
    }

    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 128) {
      throw new Error('Empty Kannada audio segment received');
    }
    mp3Parts.push(buf);
  }

  return {
    buffer: Buffer.concat(mp3Parts),
    mimeType: 'audio/mpeg',
    voiceLabel: 'Kannada Cloud Voice (kn-IN)',
  };
}

const ttsRateLimit = createRateLimitMiddleware({
  prefix: 'story-tts-kn',
  maxAttempts: 90,
  windowMs: 5 * 60 * 1000,
  lockoutMs: 60 * 1000,
  message: 'Too many narration requests. Please wait a moment before continuing playback.',
});

narrationRouter.get('/status', (_req, res) => {
  res.json({
    kannadaCloudAvailable: true,
    lang: 'kn-IN',
    voiceLabel: process.env.GEMINI_API_KEY?.trim()
      ? 'Kannada Studio Voice (kn-IN)'
      : 'Kannada Cloud Voice (kn-IN)',
  });
});

narrationRouter.post('/tts', ttsRateLimit, async (req, res) => {
  const lang = typeof req.body?.lang === 'string' ? req.body.lang.trim().toLowerCase() : '';
  const rawText = typeof req.body?.text === 'string' ? req.body.text : '';
  const text = rawText.replace(/\s+/g, ' ').trim();

  if (lang !== 'kn' && lang !== 'kn-in') {
    res.status(400).json({
      error: 'Cloud narration service is dedicated to Kannada (kn-IN) story narration.',
      code: 'UNSUPPORTED_LANGUAGE',
    });
    return;
  }

  if (!text) {
    res.status(400).json({ error: 'Kannada narration text is required.', code: 'EMPTY_TEXT' });
    return;
  }

  if (text.length > MAX_TTS_TEXT_LENGTH) {
    res.status(400).json({
      error: `Narration segment exceeds ${MAX_TTS_TEXT_LENGTH} characters.`,
      code: 'TEXT_TOO_LONG',
    });
    return;
  }

  if (!KANNADA_SCRIPT_REGEX.test(text)) {
    res.status(400).json({
      error: 'Kannada narration requires translated Kannada script text.',
      code: 'NON_KANNADA_TEXT',
    });
    return;
  }

  const cacheKey = crypto.createHash('sha256').update(`kn-IN:${text}`).digest('hex');
  const cached = getCachedAudio(cacheKey);
  if (cached) {
    res.setHeader('Content-Type', cached.mimeType);
    res.setHeader('Cache-Control', 'private, max-age=3600');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Narration-Lang', 'kn-IN');
    res.setHeader('X-Narration-Voice', cached.voiceLabel);
    res.status(200).send(cached.buffer);
    return;
  }

  try {
    let synthesized: CachedAudio | null = null;

    // 1. Prefer Gemini 3.8 Flash Lite TTS when GEMINI_API_KEY is available
    if (process.env.GEMINI_API_KEY?.trim()) {
      try {
        synthesized = await synthesizeViaGeminiKannada(text);
      } catch {
        synthesized = null;
      }
    }

    // 2. Fallback to dedicated Kannada (kn-IN) Cloud TTS so Kannada works out-of-the-box on all browsers
    if (!synthesized) {
      synthesized = await synthesizeViaKannadaCloudTts(text);
    }

    if (!synthesized) {
      res.status(503).json({
        error:
          'Kannada (kn-IN) voice narration is unavailable right now. Audio was not started in English or Hindi—you can still read the Kannada story below.',
        code: 'TTS_UNAVAILABLE',
      });
      return;
    }

    setCachedAudio(cacheKey, synthesized);
    res.setHeader('Content-Type', synthesized.mimeType);
    res.setHeader('Cache-Control', 'private, max-age=3600');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Narration-Lang', 'kn-IN');
    res.setHeader('X-Narration-Voice', synthesized.voiceLabel);
    res.status(200).send(synthesized.buffer);
  } catch {
    res.status(503).json({
      error:
        'Kannada (kn-IN) voice narration is unavailable on this device right now. Audio was not started in English or Hindi—you can continue reading the Kannada story below.',
      code: 'TTS_UPSTREAM_ERROR',
    });
  }
});
