import type { APIRoute } from 'astro';
import { getCollection, getEntries } from 'astro:content';

export const GET: APIRoute = async () => {
  const rawStacks = await getCollection('stacks');
  const rawQuestions = await getCollection('questions');

  // getCollection() の並び順は非決定的なため、order -> id で明示ソート
  const sortedStacks = [...rawStacks].sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id));
  const sortedQuestions = [...rawQuestions].sort((a, b) => a.data.order - b.data.order);

  const stacks = await Promise.all(
    sortedStacks.map(async (entry) => {
      const resolvedPitfalls = await getEntries(entry.data.pitfalls);
      // reference() の未解決（undefined）を検知した場合はビルドを停止する
      if (resolvedPitfalls.some((p) => !p)) {
        throw new Error(`Unresolved pitfall reference in stack "${entry.id}"`);
      }

      return {
        slug: entry.id,
        name: entry.data.name,
        order: entry.data.order,
        category: entry.data.category,
        categoryLabel: entry.data.categoryLabel,
        tagline: entry.data.tagline,
        languages: entry.data.languages,
        os: entry.data.os,
        rendering: entry.data.rendering,
        renderingLabel: entry.data.renderingLabel,
        distribution: entry.data.distribution,
        distributionModes: entry.data.distributionModes,
        reviewConstraints: entry.data.reviewConstraints,
        footprintNote: entry.data.footprintNote,
        webWallCapable: entry.data.webWallCapable,
        pros: entry.data.pros,
        cons: entry.data.cons,
        spikeFocus: entry.data.spikeFocus,
        scoreTags: entry.data.scoreTags,
        pitfalls: resolvedPitfalls.map((p) => ({
          id: p.data.id,
          title: p.data.title,
          severity: p.data.severity,
          oneLineSummary: p.data.oneLineSummary,
          triggerCondition: p.data.triggerCondition,
          mitigation: p.data.mitigation,
        })),
        lastVerifiedAt: entry.data.lastVerifiedAt.toISOString().slice(0, 10),
        sourceUrls: entry.data.sourceUrls,
        deprecated: entry.data.deprecated,
      };
    })
  );

  const questions = sortedQuestions.map((q) => q.data);

  return new Response(JSON.stringify({ stacks, questions }), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
