import express from 'express';
import { HISTORICAL_PERIODS } from '../../src/data/historicalTimeline.ts';
import { HERITAGE_STORIES } from '../../src/data/heritageStories.ts';
import {
  formatLocalDateKey,
  getDiscoveryForDateKey,
  getRecentDiscoveries,
} from '../../src/data/dailyDiscovery.ts';

export const platformRouter = express.Router();

platformRouter.get('/timeline', (_req, res) => {
  res.json({ periods: HISTORICAL_PERIODS });
});

platformRouter.get('/stories', (_req, res) => {
  res.json({ stories: HERITAGE_STORIES });
});

platformRouter.get('/stories/:slug', (req, res) => {
  const story = HERITAGE_STORIES.find((s) => s.slug === req.params.slug);
  if (!story) {
    res.status(404).json({ error: 'Heritage story not found.' });
    return;
  }
  res.json({ story });
});

platformRouter.get('/daily-discovery', (req, res) => {
  const requested = String(req.query.date || '').trim();
  const dateKey = /^\d{4}-\d{2}-\d{2}$/.test(requested) ? requested : formatLocalDateKey();
  const today = getDiscoveryForDateKey(dateKey);
  const recent = getRecentDiscoveries(10);
  res.json({ today, recent });
});
