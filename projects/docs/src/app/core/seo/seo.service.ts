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
import {
    CATEGORY_I18N_PREFIX,
    LIBRARY_VERSION,
    ROUTE_I18N_KEY_OVERRIDES,
    SITE_URL,
} from './seo.constant';
import { normalizeOrigin, normalizePath } from './seo.util';

export { SITE_URL } from './seo.constant';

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
        if (path === '/' || path === '/docs/overview') {
            return {
                pageTitle: '@ng-pi – Signal-First Angular 22+ UI Component Library',
                description:
                    'Modular, signal-first Angular 22+ UI library on a 4px grid with pure CSS tokens (--pi-*) and localized geo inputs for countries, phones, and addresses.',
                isRootPage: path === '/',
                isComponentPage: false,
                categoryName: 'Docs',
                itemTitle: this.translateOrFallback('NAV.OVERVIEW', 'Overview'),
            };
        }

        if (path === '/docs/getting-started' || path === '/getting-started') {
            const title = this.translateOrFallback('GETTING_STARTED.TITLE', 'Getting Started');
            return {
                pageTitle: title,
                description: this.translateOrFallback(
                    'GETTING_STARTED.SUBTITLE',
                    'Install only the category packages you need, load pure native stylesheets in dependency order, and customize theme tokens or translations with zero lock-in.'
                ),
                isRootPage: false,
                isComponentPage: false,
                categoryName: 'Docs',
                itemTitle: title,
            };
        }

        if (path === '/docs/theme' || path === '/guides/theme') {
            const title = this.translateOrFallback('THEME_GUIDE.TITLE', 'Theme & Density');
            return {
                pageTitle: title,
                description: this.translateOrFallback(
                    'THEME_GUIDE.SUBTITLE',
                    'Configure runtime presets (Modern/Pixel), density scales (Compact/Default/Comfortable), dynamic primary color palettes, and custom border radii via providePiTheme().'
                ),
                isRootPage: false,
                isComponentPage: false,
                categoryName: 'Docs',
                itemTitle: title,
            };
        }

        if (path === '/docs/schematics') {
            const title = this.translateOrFallback('SCHEMATICS_GUIDE.TITLE', 'CLI Schematics & AI Skills');
            return {
                pageTitle: title,
                description: this.translateOrFallback(
                    'SCHEMATICS_GUIDE.SUBTITLE',
                    'Automate Angular setup with ng add @ng-pi/base, scaffold Signal CRUD tables with ng generate, and equip AI coding agents with ng-pi-skills.'
                ),
                isRootPage: false,
                isComponentPage: false,
                categoryName: 'Docs',
                itemTitle: title,
            };
        }

        if (path === '/docs/i18n') {
            const title = this.translateOrFallback('I18N_GUIDE.TITLE', 'Internationalization (i18n)');
            return {
                pageTitle: title,
                description: this.translateOrFallback(
                    'I18N_GUIDE.SUBTITLE',
                    'Switch between English and Vietnamese seamlessly, configure providePiCurrency() locales, and bind localized labels across @ng-pi components with zero lock-in.'
                ),
                isRootPage: false,
                isComponentPage: false,
                categoryName: 'Docs',
                itemTitle: title,
            };
        }

        if (path === '/docs/changelog') {
            const title = this.translateOrFallback('CHANGELOG_GUIDE.TITLE', 'Changelog');
            return {
                pageTitle: title,
                description: this.translateOrFallback(
                    'CHANGELOG_GUIDE.SUBTITLE',
                    'Release highlights, new packages, and improvements across @ng-pi/* up to v1.8.0.'
                ),
                isRootPage: false,
                isComponentPage: false,
                categoryName: 'Docs',
                itemTitle: title,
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
            const prefix = CATEGORY_I18N_PREFIX.get(category.name);
            const slug = path.split('/').pop() ?? '';
            const keySlug = slug.replace(/-/g, '_').toUpperCase();
            const baseKey =
                ROUTE_I18N_KEY_OVERRIDES.get(path) ?? (prefix ? `${prefix}.${keySlug}` : '');

            const translatedTitle = baseKey
                ? this.translateOrFallback(`${baseKey}.TITLE`, item.title)
                : item.title;
            const fallbackDesc = item.subtitle
                ? `${item.title} — ${item.subtitle}. Angular 22+ standalone component in ${item.entryPoint ?? '@ng-pi/base'}.`
                : `${item.title} Angular 22+ standalone component in ${item.entryPoint ?? '@ng-pi/base'}.`;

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
                'Modular Angular 22+ UI component library with Signals, SSR prerendering, and pure native CSS tokens.',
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
                          runtimePlatform: 'Angular 22+',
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
