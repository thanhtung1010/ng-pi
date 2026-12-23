import { DOCUMENT } from '@angular/common';
import {
    DestroyRef,
    EnvironmentProviders,
    Injectable,
    effect,
    inject,
    provideAppInitializer,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Meta, Title } from '@angular/platform-browser';
import { NavigationEnd, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { filter } from 'rxjs';
import {
    DOCS_NAV_CATEGORIES,
    IDocsNavCategory,
    IDocsNavItem,
    getDocsCategoryLabelKey,
} from '../../data/nav';
import { LanguageService } from '../../services/language.service';

export const SITE_URL = 'https://pi.tfe.id.vn';
const LIBRARY_VERSION = '1.5.0';

const CATEGORY_I18N_PREFIX: Record<string, string> = {
    General: 'BASE',
    Layout: 'BASE',
    Navigation: 'NAV_DEMO',
    'Data Entry': 'DATA_ENTRY',
    'Data Display': 'DATA_DISPLAY',
    Feedback: 'FEEDBACK',
    Geo: 'GEO',
    Signal: 'SIGNAL',
};

const ROUTE_I18N_KEY_OVERRIDES: Record<string, string> = {
    '/components/float-button': 'NAV_DEMO.FLOAT_BUTTON',
    '/components/pagination': 'DATA_DISPLAY.PAGINATION',
    '/components/steps': 'DATA_ENTRY.STEPS',
    '/components/loading': 'BASE.LOADING',
    '/components/result': 'BASE.RESULT',
    '/pi-editor': 'DATA_ENTRY.EDITOR',
    '/components/command': 'NAV_DEMO.COMMAND',
    '/components/otp-input': 'DATA_ENTRY.OTP_INPUT',
    '/components/rate': 'DATA_ENTRY.RATE',
    '/components/transfer': 'DATA_ENTRY.TRANSFER',
    '/components/calendar': 'DATA_DISPLAY.CALENDAR',
    '/components/schedule': 'DATA_DISPLAY.SCHEDULE',
    '/components/tour': 'FEEDBACK.TOUR',
    '/components/watermark': 'FEEDBACK.WATERMARK',
    '/geo/vn-address-converter': 'GEO.VN_CONVERTER',
    '/signal/array': 'SIGNAL.ARRAY',
    '/signal/object': 'SIGNAL.OBJECT',
};

function normalizeOrigin(url: string): string {
    return url.replace(/\/+$/, '');
}

function normalizePath(url: string): string {
    const withoutQuery = url.split('?')[0]?.split('#')[0] ?? '/';
    const stripped = withoutQuery.replace(/\/+$/, '');
    if (!stripped) {
        return '/';
    }
    return stripped.startsWith('/') ? stripped : `/${stripped}`;
}

@Injectable({
    providedIn: 'root',
})
export class SeoService {
    private readonly _document = inject(DOCUMENT);
    private readonly _router = inject(Router);
    private readonly _title = inject(Title);
    private readonly _meta = inject(Meta);
    private readonly _translate = inject(TranslateService);
    private readonly _language = inject(LanguageService);
    private readonly _destroyRef = inject(DestroyRef);

    private _initialized = false;

    init(): void {
        if (this._initialized) {
            return;
        }
        this._initialized = true;

        this._router.events
            .pipe(
                filter((event): event is NavigationEnd => event instanceof NavigationEnd),
                takeUntilDestroyed(this._destroyRef)
            )
            .subscribe((event) => {
                this.updateForUrl(event.urlAfterRedirects);
            });

        this._translate.onLangChange
            .pipe(takeUntilDestroyed(this._destroyRef))
            .subscribe(() => {
                this.updateForUrl(this._router.url);
            });

        this._translate.onTranslationChange
            .pipe(takeUntilDestroyed(this._destroyRef))
            .subscribe(() => {
                this.updateForUrl(this._router.url);
            });

        effect(() => {
            this._language.lang();
            this.updateForUrl(this._router.url);
        });

        this.updateForUrl(this._router.url);
    }

    private updateForUrl(rawUrl: string): void {
        const origin = normalizeOrigin(SITE_URL);
        const path = normalizePath(rawUrl);
        const canonicalUrl = path === '/' ? `${origin}/` : `${origin}${path}`;
        const ogImageUrl = `${origin}/og-image.png`;
        const lang = this._language.lang();

        this._document.documentElement.lang = lang;

        const { pageTitle, description, isRootPage, isComponentPage, categoryName, itemTitle } =
            this.resolveRouteMeta(path);

        const fullTitle = isRootPage ? pageTitle : `${pageTitle} — Pi UI`;
        this._title.setTitle(fullTitle);

        this._meta.updateTag({ name: 'description', content: description });
        this._meta.updateTag({ property: 'og:type', content: isComponentPage ? 'article' : 'website' });
        this._meta.updateTag({ property: 'og:site_name', content: 'Pi UI' });
        this._meta.updateTag({ property: 'og:title', content: fullTitle });
        this._meta.updateTag({ property: 'og:description', content: description });
        this._meta.updateTag({ property: 'og:url', content: canonicalUrl });
        this._meta.updateTag({ property: 'og:locale', content: lang === 'vi' ? 'vi_VN' : 'en_US' });
        this._meta.updateTag({ property: 'og:image', content: ogImageUrl });
        this._meta.updateTag({ property: 'og:image:width', content: '1200' });
        this._meta.updateTag({ property: 'og:image:height', content: '630' });
        this._meta.updateTag({ property: 'og:image:alt', content: fullTitle });

        this._meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
        this._meta.updateTag({ name: 'twitter:title', content: fullTitle });
        this._meta.updateTag({ name: 'twitter:description', content: description });
        this._meta.updateTag({ name: 'twitter:image', content: ogImageUrl });

        this.updateCanonicalLink(canonicalUrl);
        this.updateJsonLd(origin, canonicalUrl, {
            pageTitle: fullTitle,
            description,
            isRootPage,
            categoryName,
            itemTitle,
        });
    }

    private resolveRouteMeta(path: string): {
        pageTitle: string;
        description: string;
        isRootPage: boolean;
        isComponentPage: boolean;
        categoryName?: string;
        itemTitle?: string;
    } {
        if (path === '/') {
            return {
                pageTitle: '@ng-pi – Signal-First Angular 21+ UI Component Library',
                description:
                    'Modular, signal-first Angular 21+ UI library on a 4px grid with pure CSS tokens (--pi-*) and localized geo inputs for countries, phones, and addresses.',
                isRootPage: true,
                isComponentPage: false,
            };
        }

        if (path === '/getting-started') {
            const title = this.translateOrFallback('GETTING_STARTED.TITLE', 'Getting Started');
            return {
                pageTitle: title,
                description: this.translateOrFallback(
                    'GETTING_STARTED.SUBTITLE',
                    'Install only the category packages you need, load pure native stylesheets in dependency order, and customize theme tokens or translations with zero lock-in.'
                ),
                isRootPage: false,
                isComponentPage: false,
                categoryName: 'Guide',
                itemTitle: title,
            };
        }

        if (path === '/guides/theme') {
            return {
                pageTitle: 'Theme, Density & Schematics',
                description:
                    'Configure runtime presets (Modern/Pixel), density scales (Compact/Default/Comfortable), dynamic primary color palettes, and Angular CLI schematics (ng add @ng-pi/base, crud-table).',
                isRootPage: false,
                isComponentPage: false,
                categoryName: 'Guide',
                itemTitle: 'Theme, Density & Schematics',
            };
        }

        if (path === '/pi-calculator') {
            return {
                pageTitle: 'Pi Calculator',
                description:
                    'Compute up to 100,000 decimal places of π off the main thread using Machin’s formula, native BigInt arithmetic, inline Web Worker execution, and 60fps typewriter streaming.',
                isRootPage: false,
                isComponentPage: false,
                categoryName: 'Pi Calculator',
                itemTitle: 'Pi Calculator',
            };
        }

        if (path === '/pi-qr') {
            return {
                pageTitle: 'Pi QR',
                description:
                    'Zero-dependency, SSR-safe ISO/IEC 18004 QR Code component (pi-qr, @ng-pi/qr) supporting Versions 1–40, GF(256) Reed-Solomon error correction, center icon auto-H upgrade, status overlays, and SVG/PNG download.',
                isRootPage: false,
                isComponentPage: true,
                categoryName: 'Pi QR',
                itemTitle: 'Pi QR',
            };
        }

        const matched = this.findNavItem(path);
        if (matched) {
            const { category, item } = matched;
            const prefix = CATEGORY_I18N_PREFIX[category.name];
            const slug = path.split('/').pop() ?? '';
            const keySlug = slug.replace(/-/g, '_').toUpperCase();
            const baseKey =
                ROUTE_I18N_KEY_OVERRIDES[path] ?? (prefix ? `${prefix}.${keySlug}` : '');

            const translatedTitle = baseKey
                ? this.translateOrFallback(`${baseKey}.TITLE`, item.title)
                : item.title;
            const fallbackDesc = item.subtitle
                ? `${item.title} — ${item.subtitle}. Angular 21+ standalone component in ${item.entryPoint ?? '@ng-pi/base'}.`
                : `${item.title} Angular 21+ standalone component in ${item.entryPoint ?? '@ng-pi/base'}.`;

            let translatedDesc = fallbackDesc;
            if (baseKey) {
                const descCandidate = this.translateOrFallback(`${baseKey}.DESC`, '');
                const subtitleCandidate = this.translateOrFallback(`${baseKey}.SUBTITLE`, '');
                translatedDesc = descCandidate || subtitleCandidate || fallbackDesc;
            }

            return {
                pageTitle: translatedTitle,
                description: translatedDesc,
                isRootPage: false,
                isComponentPage: true,
                categoryName: this.translateOrFallback(getDocsCategoryLabelKey(category.name), category.name),
                itemTitle: translatedTitle,
            };
        }

        return {
            pageTitle: 'Pi UI Component Library',
            description:
                'Modular Angular 21+ UI component library with Signals, SSR prerendering, and pure native CSS tokens.',
            isRootPage: false,
            isComponentPage: false,
            categoryName: 'Documentation',
            itemTitle: 'Pi UI Component Library',
        };
    }

    private findNavItem(path: string): { category: IDocsNavCategory; item: IDocsNavItem } | null {
        for (const category of DOCS_NAV_CATEGORIES) {
            for (const item of category.items) {
                if (item.route === path) {
                    return { category, item };
                }
            }
        }
        return null;
    }

    private translateOrFallback(key: string, fallback: string): string {
        if (!key) {
            return fallback;
        }
        const value = this._translate.instant(key);
        return typeof value === 'string' && value !== key && value.trim().length > 0
            ? value
            : fallback;
    }

    private updateCanonicalLink(href: string): void {
        let link = this._document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
        if (!link) {
            link = this._document.createElement('link');
            link.setAttribute('rel', 'canonical');
            this._document.head.appendChild(link);
        }
        link.setAttribute('href', href);
    }

    private updateJsonLd(
        origin: string,
        canonicalUrl: string,
        meta: {
            pageTitle: string;
            description: string;
            isRootPage: boolean;
            categoryName?: string;
            itemTitle?: string;
        }
    ): void {
        let script = this._document.querySelector<HTMLScriptElement>(
            'script[type="application/ld+json"][data-pi-jsonld]'
        );
        if (!script) {
            script = this._document.createElement('script');
            script.type = 'application/ld+json';
            script.setAttribute('data-pi-jsonld', '');
            this._document.head.appendChild(script);
        }

        const rootUrl = `${origin}/`;
        const payload = meta.isRootPage
            ? {
                  '@context': 'https://schema.org',
                  '@graph': [
                      {
                          '@type': 'WebSite',
                          name: '@ng-pi',
                          url: rootUrl,
                      },
                      {
                          '@type': 'SoftwareSourceCode',
                          name: '@ng-pi',
                          version: LIBRARY_VERSION,
                          description: meta.description,
                          programmingLanguage: 'TypeScript',
                          runtimePlatform: 'Angular 21+',
                          url: rootUrl,
                          codeRepository: 'https://github.com/thanhtung1010/ng-pi',
                          sameAs: [
                              'https://www.npmjs.com/org/ng-pi',
                              'https://github.com/thanhtung1010/ng-pi',
                              'https://github.com/thanhtung1010/ng-pi-skills',
                          ],
                      },
                  ],
              }
            : {
                  '@context': 'https://schema.org',
                  '@graph': [
                      {
                          '@type': 'TechArticle',
                          headline: meta.pageTitle,
                          description: meta.description,
                          url: canonicalUrl,
                          author: {
                              '@type': 'Organization',
                              name: '@ng-pi',
                          },
                      },
                      {
                          '@type': 'BreadcrumbList',
                          itemListElement: [
                              {
                                  '@type': 'ListItem',
                                  position: 1,
                                  name: 'Overview',
                                  item: rootUrl,
                              },
                              {
                                  '@type': 'ListItem',
                                  position: 2,
                                  name: meta.categoryName ?? 'Components',
                                  item: rootUrl,
                              },
                              {
                                  '@type': 'ListItem',
                                  position: 3,
                                  name: meta.itemTitle ?? meta.pageTitle,
                                  item: canonicalUrl,
                              },
                          ],
                      },
                  ],
              };

        script.textContent = JSON.stringify(payload);
    }
}

export function provideDocsSeo(): EnvironmentProviders {
    return provideAppInitializer(() => {
        inject(SeoService).init();
    });
}
