export const SITE_NAME = 'StartApp Guide';
export const DEFAULT_DESCRIPTION =
  'アプリ開発の着手直前に、Web・PWA・ネイティブ・クロスPF・デスクトップのどの土台を選ぶべきか対応表と4問診断で整理できる静的ガイド。';
export const DEFAULT_OG_IMAGE = '/og-image.png';
export const DEFAULT_OG_IMAGE_ALT =
  'StartApp Guide — Web・PWA・Swift・Kotlin・React Native・Flutter・Tauri・Electron などのアプリ開発土台を比較できる静的ガイド';

export interface StackListEntry {
  name: string;
  slug: string;
}

export interface StackDetailJsonLdInput {
  slug: string;
  name: string;
  categoryLabel: string;
  description: string;
  osLabels: string[];
  lastVerifiedAt: string;
  sourceUrls: string[];
}

export type JsonLdDocument = Record<string, unknown>;

/** サイトURLを基準に絶対URLを組み立てる */
export function toAbsoluteUrl(path: string, site: URL): string {
  return new URL(path, site).toString();
}

/** `<script type="application/ld+json">` 埋め込み用に安全なJSON文字列へ変換する */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function buildItemList(site: URL, items: StackListEntry[], name: string): JsonLdDocument {
  return {
    '@type': 'ItemList',
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      url: toAbsoluteUrl(`/options/${item.slug}/`, site),
    })),
  };
}

function buildBreadcrumbList(site: URL, crumbs: { name: string; path: string }[]): JsonLdDocument {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: toAbsoluteUrl(crumb.path, site),
    })),
  };
}

/** トップページ（対応表）用 JSON-LD */
export function buildHomeJsonLd(
  site: URL,
  description: string,
  items: StackListEntry[]
): JsonLdDocument {
  const homeUrl = toAbsoluteUrl('/', site);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${homeUrl}#website`,
        name: SITE_NAME,
        url: homeUrl,
        description: DEFAULT_DESCRIPTION,
        inLanguage: 'ja',
      },
      {
        '@type': 'CollectionPage',
        '@id': `${homeUrl}#webpage`,
        url: homeUrl,
        name: `アプリ開発、何で作る？｜プラットフォーム対応表 | ${SITE_NAME}`,
        description,
        inLanguage: 'ja',
        isPartOf: { '@id': `${homeUrl}#website` },
        mainEntity: buildItemList(site, items, 'アプリ開発の土台候補一覧'),
      },
    ],
  };
}

/** 4問診断ページ用 JSON-LD */
export function buildDiagnoseJsonLd(site: URL, description: string): JsonLdDocument {
  const homeUrl = toAbsoluteUrl('/', site);
  const pageUrl = toAbsoluteUrl('/diagnose/', site);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        '@id': `${pageUrl}#app`,
        name: `4問診断 | ${SITE_NAME}`,
        url: pageUrl,
        description,
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'All',
        inLanguage: 'ja',
        isPartOf: { '@id': `${homeUrl}#website` },
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'JPY',
        },
      },
      buildBreadcrumbList(site, [
        { name: '対応表', path: '/' },
        { name: '4問診断', path: '/diagnose/' },
      ]),
    ],
  };
}

/** 詳細比較ページ用 JSON-LD */
export function buildCompareJsonLd(
  site: URL,
  description: string,
  items: StackListEntry[]
): JsonLdDocument {
  const homeUrl = toAbsoluteUrl('/', site);
  const pageUrl = toAbsoluteUrl('/compare/', site);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: `全${items.length}候補の詳細比較 | ${SITE_NAME}`,
        description,
        inLanguage: 'ja',
        isPartOf: { '@id': `${homeUrl}#website` },
        mainEntity: buildItemList(site, items, `全${items.length}候補の比較一覧`),
      },
      buildBreadcrumbList(site, [
        { name: '対応表', path: '/' },
        { name: '詳細比較', path: '/compare/' },
      ]),
    ],
  };
}

/** Aboutページ用 JSON-LD */
export function buildAboutJsonLd(site: URL, description: string): JsonLdDocument {
  const homeUrl = toAbsoluteUrl('/', site);
  const pageUrl = toAbsoluteUrl('/about/', site);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'AboutPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: `About｜StartApp Guide とは | ${SITE_NAME}`,
        description,
        inLanguage: 'ja',
        isPartOf: { '@id': `${homeUrl}#website` },
      },
      buildBreadcrumbList(site, [
        { name: '対応表', path: '/' },
        { name: 'About', path: '/about/' },
      ]),
    ],
  };
}

/** 個別候補の詳細ページ用 JSON-LD */
export function buildStackDetailJsonLd(
  site: URL,
  stack: StackDetailJsonLdInput
): JsonLdDocument {
  const homeUrl = toAbsoluteUrl('/', site);
  const pageUrl = toAbsoluteUrl(`/options/${stack.slug}/`, site);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        '@id': `${pageUrl}#article`,
        headline: `${stack.name} の特徴・制約・落とし穴とAI依頼プロンプト`,
        description: stack.description,
        url: pageUrl,
        mainEntityOfPage: pageUrl,
        inLanguage: 'ja',
        dateModified: stack.lastVerifiedAt,
        isPartOf: { '@id': `${homeUrl}#website` },
        author: {
          '@type': 'Organization',
          name: SITE_NAME,
          url: homeUrl,
        },
        publisher: {
          '@type': 'Organization',
          name: SITE_NAME,
          url: homeUrl,
        },
        about: {
          '@type': 'SoftwareApplication',
          name: stack.name,
          applicationCategory: stack.categoryLabel,
          operatingSystem: stack.osLabels.join(', '),
        },
        citation: stack.sourceUrls,
      },
      buildBreadcrumbList(site, [
        { name: '対応表', path: '/' },
        { name: '詳細比較', path: '/compare/' },
        { name: stack.name, path: `/options/${stack.slug}/` },
      ]),
    ],
  };
}
