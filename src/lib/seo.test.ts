import { describe, expect, it } from 'vitest';
import {
  buildAboutJsonLd,
  buildCompareJsonLd,
  buildDiagnoseJsonLd,
  buildHomeJsonLd,
  buildStackDetailJsonLd,
  serializeJsonLd,
  toAbsoluteUrl,
} from './seo';

const SITE = new URL('https://example.com');

describe('seo helpers', () => {
  it('相対パスを絶対URLへ変換する', () => {
    expect(toAbsoluteUrl('/diagnose/', SITE)).toBe('https://example.com/diagnose/');
    expect(toAbsoluteUrl('/og-image.png', SITE)).toBe('https://example.com/og-image.png');
  });

  it('serializeJsonLd は < を \\u003c にエスケープして script 閉じを防ぐ', () => {
    const raw = serializeJsonLd({ text: '</script><script>alert(1)</script>' });
    expect(raw).not.toContain('<');
    expect(raw).toContain('\\u003c/script>');
    expect(JSON.parse(raw)).toEqual({ text: '</script><script>alert(1)</script>' });
  });

  it('buildHomeJsonLd は WebSite と CollectionPage(ItemList) を返す', () => {
    const pageDesc = '11候補 × 6プラットフォームの対応表。';
    const doc = buildHomeJsonLd(SITE, pageDesc, [
      { name: 'Web（ブラウザ）', slug: 'web' },
      { name: 'Swift / SwiftUI', slug: 'swift-swiftui' },
    ]);
    expect(doc['@context']).toBe('https://schema.org');
    const graph = doc['@graph'] as Record<string, unknown>[];
    expect(graph.map((n) => n['@type'])).toEqual(['WebSite', 'CollectionPage']);
    expect(graph[1].description).toBe(pageDesc);
    const mainEntity = graph[1].mainEntity as Record<string, unknown>;
    expect(mainEntity['@type']).toBe('ItemList');
    expect(mainEntity.numberOfItems).toBe(2);
    const list = mainEntity.itemListElement as Record<string, unknown>[];
    expect(list[1].url).toBe('https://example.com/options/swift-swiftui/');
  });

  it('buildDiagnoseJsonLd は無料の WebApplication と BreadcrumbList を返す', () => {
    const doc = buildDiagnoseJsonLd(SITE, '4問で最適な土台を選ぶ');
    expect(doc['@context']).toBe('https://schema.org');
    const graph = doc['@graph'] as Record<string, unknown>[];
    expect(graph.map((n) => n['@type'])).toEqual(['WebApplication', 'BreadcrumbList']);
    expect(graph[0].applicationCategory).toBe('DeveloperApplication');
    expect((graph[0].offers as Record<string, unknown>).price).toBe('0');
    const crumbs = graph[1].itemListElement as Record<string, unknown>[];
    expect(crumbs.map((c) => c.item)).toEqual([
      'https://example.com/',
      'https://example.com/diagnose/',
    ]);
  });

  it('buildCompareJsonLd は WebPage(ItemList) と BreadcrumbList を返す', () => {
    const doc = buildCompareJsonLd(SITE, '詳細比較', [{ name: 'Tauri', slug: 'tauri' }]);
    const graph = doc['@graph'] as Record<string, unknown>[];
    expect(graph.map((n) => n['@type'])).toEqual(['WebPage', 'BreadcrumbList']);
    const mainEntity = graph[0].mainEntity as Record<string, unknown>;
    expect(mainEntity['@type']).toBe('ItemList');
    expect(mainEntity.numberOfItems).toBe(1);
  });

  it('buildAboutJsonLd は AboutPage と BreadcrumbList を返す', () => {
    const doc = buildAboutJsonLd(SITE, 'StartApp Guide について');
    expect(doc['@context']).toBe('https://schema.org');
    const graph = doc['@graph'] as Record<string, unknown>[];
    expect(graph.map((n) => n['@type'])).toEqual(['AboutPage', 'BreadcrumbList']);
    expect(graph[0].url).toBe('https://example.com/about/');
    const crumbs = graph[1].itemListElement as Record<string, unknown>[];
    expect(crumbs.map((c) => c.item)).toEqual([
      'https://example.com/',
      'https://example.com/about/',
    ]);
  });

  it('buildStackDetailJsonLd は TechArticle と BreadcrumbList を返す', () => {
    const doc = buildStackDetailJsonLd(SITE, {
      slug: 'swift-swiftui',
      name: 'Swift / SwiftUI',
      categoryLabel: 'ネイティブ',
      description: 'Apple公式のネイティブUIフレームワーク。',
      osLabels: ['iOS', 'macOS'],
      lastVerifiedAt: '2026-12-20',
      sourceUrls: ['https://developer.apple.com/xcode/swiftui/'],
    });
    const graph = doc['@graph'] as Record<string, unknown>[];
    expect(graph.map((n) => n['@type'])).toEqual(['TechArticle', 'BreadcrumbList']);
    const article = graph[0];
    expect(article.dateModified).toBe('2026-12-20');
    expect(article.url).toBe('https://example.com/options/swift-swiftui/');
    expect((article.about as Record<string, unknown>)['@type']).toBe('SoftwareApplication');
    expect(article.citation).toEqual(['https://developer.apple.com/xcode/swiftui/']);
    const crumbs = graph[1].itemListElement as Record<string, unknown>[];
    expect(crumbs).toHaveLength(3);
    expect(crumbs[2].item).toBe('https://example.com/options/swift-swiftui/');
  });
});
