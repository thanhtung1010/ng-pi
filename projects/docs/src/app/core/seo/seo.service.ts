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
import { DOCS_NAV_CATEGORIES, IDocsNavCategory, IDocsNavItem } from '../../data/nav';
import { LanguageService } from '../../services/language.service';

export const SITE_URL = 'https://pi.tfe.id.vn';

const CATEGORY_I18N_PREFIX: Record<string, string> = {
    General: 'BASE',
    Layout: 'BASE',
    Navigation: 'NAV_DEMO',
    'Data Entry': 'DATA_ENTRY',
    'Data Display': 'DATA_DISPLAY',
    Feedback: 'FEEDBACK',
    Geo: 'GEO',
};

function normalizeOrigin(url: string): string {
    return url.replace(/\/+$/, '');
}

function normalizePath(url: string): string {
    const withoutQuery = url.split('?')[0]?.split('#')[0] ?? '/';
    if (!withoutQuery || withoutQuery === '/') {
        return '/overview';
    }
    return withoutQuery.startsWith('/') ? withoutQuery : `/${withoutQuery}`;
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
        const canonicalUrl = `${origin}${path}`;
        const lang = this._language.lang();

        this._document.documentElement.lang = lang;

        const { pageTitle, description, isComponentPage, categoryName, itemTitle } =
            this.resolveRouteMeta(path);

        const fullTitle = `${pageTitle} — Pi UI`;
        this._title.setTitle(fullTitle);

        this._meta.updateTag({ name: 'description', content: description });
        this._meta.updateTag({ property: 'og:type', content: isComponentPage ? 'article' : 'website' });
        this._meta.updateTag({ property: 'og:site_name', content: 'Pi UI' });
        this._meta.updateTag({ property: 'og:title', content: fullTitle });
        this._meta.updateTag({ property: 'og:description', content: description });
        this._meta.updateTag({ property: 'og:url', content: canonicalUrl });
        this._meta.updateTag({ property: 'og:locale', content: lang === 'vi' ? 'vi_VN' : 'en_US' });
        this._meta.updateTag({ property: 'og:image', content: `${origin}/og-image.png` });

        this._meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
        this._meta.updateTag({ name: 'twitter:title', content: fullTitle });
        this._meta.updateTag({ name: 'twitter:description', content: description });

        this.updateCanonicalLink(canonicalUrl);
        this.updateJsonLd(origin, canonicalUrl, {
            pageTitle: fullTitle,
            description,
            isComponentPage,
            categoryName,
            itemTitle,
        });
    }

    private resolveRouteMeta(path: string): {
        pageTitle: string;
        description: string;
        isComponentPage: boolean;
        categoryName?: string;
        itemTitle?: string;
    } {
        if (path === '/overview') {
            return {
                pageTitle: this.translateOrFallback('NAV.OVERVIEW', 'Overview'),
                description: this.translateOrFallback(
                    'OVERVIEW.SUBTITLE',
                    'A lightweight, tree-shakable, zoneless-compatible Angular 22 UI library split into 6 category packages (@ng-pi/base, @ng-pi/navigation, @ng-pi/data-entry, @ng-pi/data-display, @ng-pi/feedback, @ng-pi/geo) with pure native CSS tokens.'
                ),
                isComponentPage: false,
            };
        }

        if (path === '/getting-started') {
            return {
                pageTitle: this.translateOrFallback('GETTING_STARTED.TITLE', 'Getting Started'),
                description: this.translateOrFallback(
                    'GETTING_STARTED.SUBTITLE',
                    'Install only the category packages you need, load pure native stylesheets in dependency order, and customize theme tokens or translations with zero lock-in.'
                ),
                isComponentPage: false,
            };
        }

        const matched = this.findNavItem(path);
        if (matched) {
            const { category, item } = matched;
            const prefix = CATEGORY_I18N_PREFIX[category.name];
            const slug = path.split('/').pop() ?? '';
            const keySlug = slug.replace(/-/g, '_').toUpperCase();

            const titleKey = prefix ? `${prefix}.${keySlug}.TITLE` : '';
            const descKey = prefix ? `${prefix}.${keySlug}.DESC` : '';

            const translatedTitle = titleKey
                ? this.translateOrFallback(titleKey, item.title)
                : item.title;
            const fallbackDesc = item.subtitle
                ? `${item.title} — ${item.subtitle}. Angular 22 standalone component in ${item.entryPoint ?? '@ng-pi/base'}.`
                : `${item.title} Angular 22 standalone component in ${item.entryPoint ?? '@ng-pi/base'}.`;
            const translatedDesc = descKey
                ? this.translateOrFallback(descKey, fallbackDesc)
                : fallbackDesc;

            return {
                pageTitle: translatedTitle,
                description: translatedDesc,
                isComponentPage: true,
                categoryName: this.translateOrFallback(`NAV.CATEGORIES.${category.name}`, category.name),
                itemTitle: translatedTitle,
            };
        }

        return {
            pageTitle: 'Pi UI Component Library',
            description:
                'Modular Angular 22 UI component library with Signals, SSR prerendering, and pure native CSS tokens.',
            isComponentPage: false,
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
            isComponentPage: boolean;
            categoryName?: string;
            itemTitle?: string;
        }
    ): void {
        let script = this._document.getElementById('pi-docs-jsonld') as HTMLScriptElement | null;
        if (!script) {
            script = this._document.createElement('script');
            script.id = 'pi-docs-jsonld';
            script.type = 'application/ld+json';
            this._document.head.appendChild(script);
        }

        const payload = meta.isComponentPage
            ? {
                  '@context': 'https://schema.org',
                  '@graph': [
                      {
                          '@type': 'TechArticle',
                          headline: meta.pageTitle,
                          description: meta.description,
                          url: canonicalUrl,
                          author: {
                              '@type': 'Organization',
                              name: 'Pi UI',
                          },
                      },
                      {
                          '@type': 'BreadcrumbList',
                          itemListElement: [
                              {
                                  '@type': 'ListItem',
                                  position: 1,
                                  name: 'Overview',
                                  item: `${origin}/overview`,
                              },
                              {
                                  '@type': 'ListItem',
                                  position: 2,
                                  name: meta.categoryName ?? 'Components',
                                  item: `${origin}/overview`,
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
              }
            : {
                  '@context': 'https://schema.org',
                  '@type': 'SoftwareSourceCode',
                  name: 'Pi UI',
                  description: meta.description,
                  programmingLanguage: 'TypeScript',
                  runtimePlatform: 'Angular 22',
                  codeRepository: 'https://github.com/thanhtung1010/ng-pi-skills',
                  url: canonicalUrl,
              };

        script.textContent = JSON.stringify(payload);
    }
}

export function provideDocsSeo(): EnvironmentProviders {
    return provideAppInitializer(() => {
        inject(SeoService).init();
    });
}
