import {
    LIBRARY_VERSION,
    LICENSE_URL,
    META_DESC_MAX_LENGTH,
    META_DESC_MIN_LENGTH,
    ORGANIZATION_ID,
    ORGANIZATION_NAME,
    ORGANIZATION_SAME_AS,
    ORGANIZATION_URL,
    REPOSITORY_URL,
    SITE_NAME,
} from './seo.constant';
import { IResolvedRouteSeoMeta } from './seo.types';

export function normalizeOrigin(url: string): string {
    return url.replace(/\/+$/, '');
}

export function normalizePath(url: string): string {
    const withoutQuery = url.split('?')[0]?.split('#')[0] ?? '/';
    const stripped = withoutQuery.replace(/\/+$/, '');
    if (!stripped) {
        return '/';
    }
    return stripped.startsWith('/') ? stripped : `/${stripped}`;
}

export function fitMetaDescription(
    rawDescription: string,
    candidateSuffixes: readonly string[]
): string {
    const cleaned = rawDescription.replace(/\s+/g, ' ').trim();
    const withPeriod = /[.!?]$/.test(cleaned) ? cleaned : `${cleaned}.`;

    if (cleaned.length >= META_DESC_MIN_LENGTH && cleaned.length <= META_DESC_MAX_LENGTH) {
        return cleaned;
    }

    if (cleaned.length < META_DESC_MIN_LENGTH) {
        for (const rawSuffix of candidateSuffixes) {
            const suffix = rawSuffix.replace(/\s+/g, ' ').trim();
            if (!suffix) continue;
            const combined = `${withPeriod} ${suffix}`;
            if (combined.length >= META_DESC_MIN_LENGTH && combined.length <= META_DESC_MAX_LENGTH) {
                return combined;
            }
        }
        const firstSuffix = candidateSuffixes[0]?.replace(/\s+/g, ' ').trim() ?? '';
        const combined = firstSuffix ? `${withPeriod} ${firstSuffix}` : withPeriod;
        return truncateAtWordBoundary(combined, META_DESC_MAX_LENGTH);
    }

    return truncateAtWordBoundary(cleaned, META_DESC_MAX_LENGTH);
}

function truncateAtWordBoundary(text: string, maxLength: number): string {
    if (text.length <= maxLength) {
        return text;
    }
    const slice = text.slice(0, maxLength - 1);
    const lastSpace = slice.lastIndexOf(' ');
    let base = (lastSpace > 80 ? slice.slice(0, lastSpace) : slice)
        .replace(/[,;:\-–—\s]+$/, '')
        .replace(/\b(?:with|and|or|in|for|of|to|on|by|the|a|an)$/i, '')
        .replace(/[,;:\-–—\s]+$/, '');
    return base.endsWith('.') ? base : `${base}.`;
}

export function buildHomepageJsonLd(
    origin: string,
    description: string,
    lang: string
): Record<string, unknown> {
    const rootUrl = `${origin}/`;
    return {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'WebSite',
                '@id': `${rootUrl}#website`,
                name: SITE_NAME,
                alternateName: '@ng-pi',
                url: rootUrl,
                description,
                inLanguage: lang,
                publisher: {
                    '@id': ORGANIZATION_ID,
                },
            },
            {
                '@type': 'Organization',
                '@id': ORGANIZATION_ID,
                name: ORGANIZATION_NAME,
                url: ORGANIZATION_URL,
                logo: `${origin}/logo.svg`,
                sameAs: [...ORGANIZATION_SAME_AS],
            },
            {
                '@type': 'SoftwareApplication',
                '@id': `${rootUrl}#software`,
                name: SITE_NAME,
                alternateName: '@ng-pi',
                applicationCategory: 'DeveloperApplication',
                operatingSystem: 'Web',
                softwareVersion: LIBRARY_VERSION,
                license: LICENSE_URL,
                url: rootUrl,
                description,
                author: {
                    '@id': ORGANIZATION_ID,
                },
                offers: {
                    '@type': 'Offer',
                    price: '0',
                    priceCurrency: 'USD',
                },
            },
        ],
    };
}

export function buildContentJsonLd(
    origin: string,
    meta: IResolvedRouteSeoMeta,
    lang: string
): Record<string, unknown> {
    const rootUrl = `${origin}/`;
    const graph: Record<string, unknown>[] = [
        {
            '@type': 'BreadcrumbList',
            itemListElement: [
                {
                    '@type': 'ListItem',
                    position: 1,
                    name: 'Home',
                    item: rootUrl,
                },
                {
                    '@type': 'ListItem',
                    position: 2,
                    name: meta.sectionName,
                    item: meta.sectionUrl,
                },
                {
                    '@type': 'ListItem',
                    position: 3,
                    name: meta.itemTitle,
                    item: meta.canonicalUrl,
                },
            ],
        },
        {
            '@type': 'TechArticle',
            headline: meta.fullTitle,
            description: meta.description,
            url: meta.canonicalUrl,
            inLanguage: lang,
            author: {
                '@type': 'Organization',
                name: ORGANIZATION_NAME,
                url: ORGANIZATION_URL,
            },
            publisher: {
                '@type': 'Organization',
                name: ORGANIZATION_NAME,
                url: ORGANIZATION_URL,
            },
        },
    ];

    if (meta.isComponentPage && meta.entryPoint) {
        graph.push({
            '@type': 'SoftwareSourceCode',
            name: `${meta.itemTitle} (${meta.entryPoint})`,
            version: LIBRARY_VERSION,
            description: meta.description,
            programmingLanguage: 'TypeScript',
            runtimePlatform: 'Angular 22+',
            license: LICENSE_URL,
            url: meta.canonicalUrl,
            codeRepository: REPOSITORY_URL,
            author: {
                '@type': 'Organization',
                name: ORGANIZATION_NAME,
                url: ORGANIZATION_URL,
            },
        });
    }

    return {
        '@context': 'https://schema.org',
        '@graph': graph,
    };
}
