import { defineCollection, reference } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

export const SCORE_TAG_KEYS = [
  'small-binary',
  'low-peak-ram',
  'single-codebase',
  'os-native-api',
  'web-skill',
  'swift-skill',
  'kotlin-skill',
  'rust-skill',
  'go-skill',
  'offline-heavy',
  'hardware-api',
] as const;

const scoreTagKey = z.enum(SCORE_TAG_KEYS);
const tagScore = z.partialRecord(scoreTagKey, z.number().int().min(-3).max(3));

const stacks = defineCollection({
  loader: glob({ base: './src/content/stacks', pattern: '**/*.md' }),
  schema: z.object({
    name: z.string(),
    order: z.number().int().positive(),
    category: z.enum(['web', 'native', 'cross-mobile', 'desktop', 'specialized']),
    categoryLabel: z.string(),
    tagline: z.string(),
    languages: z.array(z.string()).min(1),
    os: z.array(z.enum(['ios', 'android', 'windows', 'macos', 'linux', 'web'])).min(1),
    rendering: z.enum(['native', 'webview', 'custom-engine', 'browser']),
    renderingLabel: z.string(),
    distribution: z.string(),
    distributionModes: z.array(z.enum(['store', 'direct', 'url', 'homebrew', 'oss', 'personal'])).min(1),
    reviewConstraints: z.string(),
    footprintNote: z.string(),
    webWallCapable: z.boolean(),
    pros: z.array(z.string()).min(1),
    cons: z.array(z.string()).min(1),
    spikeFocus: z.array(z.string()).min(1),
    scoreTags: tagScore,
    pitfalls: z.array(reference('pitfalls')).default([]),
    lastVerifiedAt: z.coerce.date(),
    sourceUrls: z.array(z.url()).min(1),
    deprecated: z.boolean().default(false),
    migrationNote: z.string().optional(),
  }),
});

const pitfalls = defineCollection({
  loader: file('src/data/pitfalls.yaml'),
  schema: z.object({
    id: z.string(),
    title: z.string(),
    severity: z.enum(['critical', 'warning', 'info']),
    oneLineSummary: z.string(),
    triggerCondition: z.string(),
    mitigation: z.string(),
    lastVerifiedAt: z.coerce.date(),
    sourceUrls: z.array(z.url()).min(1),
  }),
});

const questions = defineCollection({
  loader: file('src/data/questions.yaml'),
  schema: z.object({
    id: z.string(),
    order: z.number().int().positive(),
    text: z.string(),
    hint: z.string(),
    selectionType: z.enum(['single', 'multi']),
    maxSelect: z.number().int().positive().optional(),
    options: z
      .array(
        z.object({
          value: z.string(),
          label: z.string(),
          description: z.string().optional(),
          weights: tagScore.optional(),
        })
      )
      .min(2),
  }),
});

export const collections = { stacks, pitfalls, questions };
