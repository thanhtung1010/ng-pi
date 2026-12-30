import { DOCUMENT } from '@angular/common';
import {
    DestroyRef,
    EnvironmentProviders,
    Injectable,
    effect,
    inject,
    makeEnvironmentProviders,
    provideAppInitializer,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Meta, Title } from '@angular/platform-browser';
import { NavigationEnd, Router, TitleStrategy } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { filter } from 'rxjs';
import {
    DOCS_NAV_CATEGORIES,
    IDocsNavCategory,
    IDocsNavItem,
} from '../../data/nav';
import { LanguageService } from '../../services/language.service';
import {
    CATEGORY_I18N_PREFIX,
    COMPONENTS_SECTION_URL,
    ROUTE_I18N_KEY_OVERRIDES,
    SITE_NAME,
    SITE_URL,
    STATIC_ROUTE_SEO_META,
} from './seo.constant';
import { IResolvedRouteSeoMeta, IStaticRouteSeoMeta } from './seo.types';
import {
    buildContentJsonLd,
    buildHomepageJsonLd,
    fitMetaDescription,
    normalizeOrigin,
    normalizePath,
} from './seo.util';
import { DocsTitleStrategy } from './seo.title-strategy';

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

    updateForUrl(rawUrl: string): void {
        const origin = normalizeOrigin(SITE_URL);
        const path = normalizePath(rawUrl);
        const canonicalUrl = path === '/' ? `${origin}/` : `${origin}${path}`;
        const ogImageUrl = `${origin}/og-image.png`;
        const lang = this._language.lang();

        this._document.documentElement.lang = lang;

        const baseMeta = this.resolveRouteMeta(path);
        const fullTitle = baseMeta.isRootPage
            ? baseMeta.pageTitle
            : `${baseMeta.pageTitle} — @${SITE_NAME}`;
        const resolved: IResolvedRouteSeoMeta = {
            ...baseMeta,
            fullTitle,
            canonicalUrl,
        };

        this._title.setTitle(fullTitle);

        this._meta.updateTag({ name: 'description', content: resolved.description });
        this._meta.updateTag({
            name: 'robots',
            content: resolved.isNotFound ? 'noindex, follow' : 'index, follow',
        });
        this._meta.updateTag({
            property: 'og:type',
            content: resolved.isComponentPage ? 'article' : 'website',
        });
        this._meta.updateTag({ property: 'og:site_name', content: `@${SITE_NAME}` });
        this._meta.updateTag({ property: 'og:title', content: fullTitle });
        this._meta.updateTag({ property: 'og:description', content: resolved.description });
        this._meta.updateTag({ property: 'og:url', content: canonicalUrl });
        this._meta.updateTag({ property: 'og:locale', content: lang === 'vi' ? 'vi_VN' : 'en_US' });
        this._meta.updateTag({ property: 'og:image', content: ogImageUrl });
        this._meta.updateTag({ property: 'og:image:width', content: '1200' });
        this._meta.updateTag({ property: 'og:image:height', content: '630' });
        this._meta.updateTag({ property: 'og:image:alt', content: fullTitle });

        this._meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
        this._meta.updateTag({ name: 'twitter:title', content: fullTitle });
        this._meta.updateTag({ name: 'twitter:description', content: resolved.description });
        this._meta.updateTag({ name: 'twitter:image', content: ogImageUrl });

        if (resolved.isNotFound) {
            this.removeCanonicalLinks();
            this.removeJsonLd();
            return;
        }

        this.updateCanonicalLink(canonicalUrl);
        this.updateJsonLd(origin, resolved, lang);
    }

    private resolveRouteMeta(path: string): IStaticRouteSeoMeta {
        const staticMeta = STATIC_ROUTE_SEO_META[path];
        if (staticMeta) {
            return staticMeta;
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
            const entryPoint = item.entryPoint ?? '@ng-pi/base';

            const fallbackDesc = item.subtitle
                ? `${item.title} (${item.subtitle}) standalone Angular 22+ component from ${entryPoint}`
                : `${item.title} standalone Angular 22+ UI component from ${entryPoint}`;

            let rawDesc = fallbackDesc;
            if (baseKey) {
                const descCandidate = this.translateOrFallback(`${baseKey}.DESC`, '');
                const subtitleCandidate = this.translateOrFallback(`${baseKey}.SUBTITLE`, '');
                rawDesc = descCandidate || subtitleCandidate || fallbackDesc;
            }

            const candidateSuffixes = [
                `Angular 22+ standalone component in ${entryPoint} with Signals, OnPush, SSR, and --pi-* CSS tokens.`,
                `Angular 22+ standalone component in ${entryPoint} with Signals and --pi-* CSS tokens.`,
                `Standalone Angular 22+ component in ${entryPoint} with Signals and SSR.`,
                `Built with Angular 22+ Signals in ${entryPoint}.`,
                `Part of ${entryPoint} for Angular 22+.`,
            ];
            const description = fitMetaDescription(rawDesc, candidateSuffixes);

            return {
                pageTitle: `${translatedTitle} Component`,
                description,
                isRootPage: false,
                isComponentPage: true,
                sectionName: 'Components',
                sectionUrl: COMPONENTS_SECTION_URL,
                itemTitle: translatedTitle,
                entryPoint,
            };
        }

        return STATIC_ROUTE_SEO_META['/404'];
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
        const existing = Array.from(
            this._document.querySelectorAll<HTMLLinkElement>('link[rel="canonical"]')
        );
        let primary = existing[0];
        for (let i = 1; i < existing.length; i++) {
            existing[i]?.remove();
        }
        if (!primary) {
            primary = this._document.createElement('link');
            primary.setAttribute('rel', 'canonical');
            this._document.head.appendChild(primary);
        }
        primary.setAttribute('href', href);
    }

    private removeCanonicalLinks(): void {
        const existing = this._document.querySelectorAll<HTMLLinkElement>('link[rel="canonical"]');
        existing.forEach((link) => link.remove());
    }

    private updateJsonLd(origin: string, meta: IResolvedRouteSeoMeta, lang: string): void {
        const scripts = Array.from(
            this._document.querySelectorAll<HTMLScriptElement>(
                'script[type="application/ld+json"][data-pi-jsonld]'
            )
        );
        let script = scripts[0];
        for (let i = 1; i < scripts.length; i++) {
            scripts[i]?.remove();
        }
        if (!script) {
            script = this._document.createElement('script');
            script.type = 'application/ld+json';
            script.setAttribute('data-pi-jsonld', '');
            this._document.head.appendChild(script);
        }

        const payload = meta.isRootPage
            ? buildHomepageJsonLd(origin, meta.description, lang)
            : buildContentJsonLd(origin, meta, lang);

        script.textContent = JSON.stringify(payload);
    }

    private removeJsonLd(): void {
        const scripts = this._document.querySelectorAll<HTMLScriptElement>(
            'script[type="application/ld+json"][data-pi-jsonld]'
        );
        scripts.forEach((script) => script.remove());
    }
}

export function provideDocsSeo(): EnvironmentProviders {
    return makeEnvironmentProviders([
        { provide: TitleStrategy, useClass: DocsTitleStrategy },
        provideAppInitializer(() => {
            inject(SeoService).init();
        }),
    ]);
}
