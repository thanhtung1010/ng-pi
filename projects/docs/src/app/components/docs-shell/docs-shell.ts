import { isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    ElementRef,
    PLATFORM_ID,
    afterNextRender,
    computed,
    inject,
    signal,
    viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { IconComponent } from '@ng-pi/base/icon';
import { PiThemeDensity, PiThemePreset } from '@ng-pi/base/theme';
import { PiTooltipDirective } from '@ng-pi/data-display/tooltip';
import { IPiCommandGroup, IPiCommandItem, PiCommand } from '@ng-pi/command';
import { filter } from 'rxjs';
import {
    DOCS_GUIDE_GROUPS,
    DOCS_NAV_CATEGORIES,
    DOCS_SECTION,
    DocsSection,
    IDocsGuideNavItem,
    IDocsNavItem,
    getDocsCategoryLabelKey,
} from '../../data/nav';
import { LanguageService } from '../../services/language.service';
import { ThemeService } from '../../services/theme.service';
import {
    DEFAULT_COMPONENTS_ROUTE,
    DEFAULT_DOCS_ROUTE,
    SIDEBAR_EXPANDED_STORAGE_KEY,
} from './docs-shell.constant';
import pkg from '../../../../../../package.json';

interface IDocsNavGroupView {
    readonly name: string;
    readonly labelKey: string;
    readonly panelId: string;
    readonly isCollapsible: boolean;
    readonly itemCount: number;
    readonly expanded: boolean;
    readonly inert: '' | null;
    readonly singleItem: IDocsNavItem | null;
    readonly items: ReadonlyArray<IDocsNavItem>;
}

interface IDocsGuideNavItemView extends IDocsGuideNavItem {
    readonly isActive: boolean;
}

interface IDocsGuideNavGroupView {
    readonly id: string;
    readonly labelKey: string;
    readonly items: ReadonlyArray<IDocsGuideNavItemView>;
}

@Component({
    selector: 'docs-shell',
    imports: [
        RouterOutlet,
        RouterLink,
        RouterLinkActive,
        TranslatePipe,
        ButtonComponent,
        IconComponent,
        PiCommand,
        PiTooltipDirective,
    ],
    templateUrl: './docs-shell.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block min-h-dvh',
        '(document:keydown.escape)': 'onEscapeKey()',
        '(document:keydown.meta.k)': 'onCommandShortcut($event)',
        '(document:keydown.control.k)': 'onCommandShortcut($event)',
    },
})
export class DocsShellComponent {
    private readonly _platformId = inject(PLATFORM_ID);
    protected readonly appVersion = `v${pkg.version}`;
    private readonly _router = inject(Router);
    private readonly _destroyRef = inject(DestroyRef);

    protected readonly themeService = inject(ThemeService);
    protected readonly languageService = inject(LanguageService);
    protected readonly categories = DOCS_NAV_CATEGORIES;
    protected readonly mobileMenuOpen = signal(false);
    protected readonly desktopSidebarCollapsed = signal(false);
    protected readonly isDesktopViewport = signal(true);
    protected readonly isNavExpanded = computed(() =>
        this.isDesktopViewport() ? !this.desktopSidebarCollapsed() : this.mobileMenuOpen()
    );
    protected readonly commandLoaded = signal(false);
    protected readonly commandOpen = signal(false);
    protected readonly sidebarRef = viewChild<ElementRef<HTMLElement>>('sidebarRef');

    protected readonly currentPath = signal<string>(this._normalizePath(this._router.url));
    protected readonly docsTabRoute = signal<string>(DEFAULT_DOCS_ROUTE);
    protected readonly componentsTabRoute = signal<string>(DEFAULT_COMPONENTS_ROUTE);

    protected readonly activeSection = computed<DocsSection>(() => {
        const path = this.currentPath();
        if (path === '/' || path === '/docs' || path.startsWith('/docs/')) {
            return DOCS_SECTION.DOCS;
        }
        return DOCS_SECTION.COMPONENTS;
    });

    protected readonly isDocsSection = computed(
        () => this.activeSection() === DOCS_SECTION.DOCS
    );

    protected readonly isComponentsSection = computed(
        () => this.activeSection() === DOCS_SECTION.COMPONENTS
    );

    protected readonly docsNavGroups = computed<ReadonlyArray<IDocsGuideNavGroupView>>(() => {
        const path = this.currentPath();
        return DOCS_GUIDE_GROUPS.map((group) => ({
            id: group.id,
            labelKey: group.labelKey,
            items: group.items.map((item) => ({
                ...item,
                isActive:
                    path === item.route ||
                    path.startsWith(`${item.route}/`) ||
                    (Boolean(item.matchRoot) && path === '/'),
            })),
        }));
    });

    protected readonly commandGroups = computed<readonly IPiCommandGroup[]>(() => {
        if (!this.commandLoaded()) {
            return [];
        }
        return [
            {
                label: 'Docs',
                items: [
                    {
                        id: '/docs/overview',
                        label: 'Overview / Introduction',
                        description: 'Architecture, 18 packages & Signals',
                        icon: 'book-open',
                        keywords: ['overview', 'introduction', 'architecture', 'home'],
                    },
                    {
                        id: '/docs/getting-started',
                        label: 'Getting Started',
                        description: 'Install, ng add & first component',
                        icon: 'rocket',
                        keywords: ['install', 'setup', 'ng add', 'css'],
                    },
                    {
                        id: '/docs/theme',
                        label: 'Theme & Density',
                        description: 'Runtime providePiTheme, presets & tokens',
                        icon: 'palette',
                        keywords: ['density', 'preset', 'color', 'dark', 'radius'],
                    },
                    {
                        id: '/docs/schematics',
                        label: 'CLI Schematics & AI Skills',
                        description: 'ng add, crud-table & ng-pi-skills',
                        icon: 'terminal',
                        keywords: ['schematics', 'cli', 'skills', 'ai', 'llms'],
                    },
                    {
                        id: '/docs/i18n',
                        label: 'Internationalization (i18n)',
                        description: 'EN/VI switching, providePiCurrency & geo locale',
                        icon: 'languages',
                        keywords: ['i18n', 'translate', 'locale', 'currency', 'vietnamese'],
                    },
                    {
                        id: '/docs/changelog',
                        label: 'Changelog',
                        description: 'Release highlights up to v1.8.0',
                        icon: 'history',
                        keywords: ['releases', 'version', 'v1.8.0', 'updates'],
                    },
                ],
            },
            ...DOCS_NAV_CATEGORIES.map((category) => ({
                label: category.name,
                items: category.items
                    .filter(
                        (item): item is IDocsNavItem & { route: string } =>
                            Boolean(item.route && item.status === 'ready')
                    )
                    .map((item) => ({
                        id: item.route,
                        label: item.title,
                        description: item.entryPoint ?? item.subtitle,
                        icon: item.icon ?? 'box',
                        keywords: [category.name, item.entryPoint ?? ''],
                    })),
            })),
        ];
    });

    private readonly _collapsibleCategoryNames: ReadonlyArray<string> = DOCS_NAV_CATEGORIES.filter(
        (category) => category.items.length > 1
    ).map((category) => category.name);
    private readonly _collapsibleCategorySet: ReadonlySet<string> = new Set(
        this._collapsibleCategoryNames
    );
    private readonly _expandedCategories = signal<ReadonlySet<string>>(
        new Set(this._collapsibleCategoryNames)
    );

    private _initialScrollDone = false;
    private _scrollTimer: ReturnType<typeof setTimeout> | null = null;
    private _rafHandle: number | null = null;
    private _idleHandle: number | null = null;
    private _idleFallbackTimer: ReturnType<typeof setTimeout> | null = null;
    private _desktopMediaQuery: MediaQueryList | null = null;
    private _desktopMediaListener: ((event: MediaQueryListEvent) => void) | null = null;

    constructor() {
        this._rememberRouteForSection(this.currentPath());

        this._destroyRef.onDestroy(() => {
            if (this._desktopMediaQuery && this._desktopMediaListener) {
                this._desktopMediaQuery.removeEventListener('change', this._desktopMediaListener);
                this._desktopMediaQuery = null;
                this._desktopMediaListener = null;
            }
            if (this._scrollTimer !== null) {
                clearTimeout(this._scrollTimer);
                this._scrollTimer = null;
            }
            if (this._rafHandle !== null && typeof cancelAnimationFrame === 'function') {
                cancelAnimationFrame(this._rafHandle);
                this._rafHandle = null;
            }
            if (this._idleHandle !== null && typeof cancelIdleCallback === 'function') {
                cancelIdleCallback(this._idleHandle);
                this._idleHandle = null;
            }
            if (this._idleFallbackTimer !== null) {
                clearTimeout(this._idleFallbackTimer);
                this._idleFallbackTimer = null;
            }
        });

        afterNextRender(() => {
            if (typeof window.matchMedia === 'function') {
                const mq = window.matchMedia('(min-width: 1024px)');
                this.isDesktopViewport.set(mq.matches);
                const listener = (event: MediaQueryListEvent) => {
                    this.isDesktopViewport.set(event.matches);
                    if (event.matches && this.mobileMenuOpen()) {
                        this.mobileMenuOpen.set(false);
                    }
                };
                mq.addEventListener('change', listener);
                this._desktopMediaQuery = mq;
                this._desktopMediaListener = listener;
            }

            const runRestore = () => {
                this._idleHandle = null;
                this._idleFallbackTimer = null;
                this._initialScrollDone = true;
                const restored = this._restoreExpandedCategories();
                const autoExpanded = this._expandCategoryForUrl(this._router.url);
                if (restored || autoExpanded) {
                    this._scheduleScrollIntoView('instant', false);
                    return;
                }
                this._scrollActiveIntoView('instant', false);
            };

            if (typeof requestIdleCallback === 'function') {
                this._idleHandle = requestIdleCallback(runRestore, { timeout: 2000 });
            } else {
                this._idleFallbackTimer = setTimeout(runRestore, 150);
            }
        });

        this._router.events
            .pipe(
                filter((event): event is NavigationEnd => event instanceof NavigationEnd),
                takeUntilDestroyed(this._destroyRef)
            )
            .subscribe((event) => {
                const normalized = this._normalizePath(event.urlAfterRedirects);
                this.currentPath.set(normalized);
                this._rememberRouteForSection(normalized);
                this.mobileMenuOpen.set(false);
                const expanded = this._expandCategoryForUrl(event.urlAfterRedirects);
                if (!this._initialScrollDone || !isPlatformBrowser(this._platformId)) return;
                if (expanded) {
                    if (this._scrollTimer !== null) {
                        clearTimeout(this._scrollTimer);
                    }
                    this._scrollTimer = setTimeout(() => {
                        this._scrollTimer = null;
                        this._scrollActiveIntoView('smooth', true);
                    }, 200);
                    return;
                }
                this._scheduleScrollIntoView('smooth', true);
            });
    }

    protected readonly allCategoriesExpanded = computed(
        () =>
            this._collapsibleCategoryNames.length > 0 &&
            this._expandedCategories().size >= this._collapsibleCategoryNames.length
    );

    protected readonly toggleAllIcon = computed(() =>
        this.allCategoriesExpanded() ? 'chevrons-down-up' : 'chevrons-up-down'
    );

    protected readonly toggleAllLabelKey = computed(() =>
        this.allCategoriesExpanded() ? 'NAV.COLLAPSE_ALL' : 'NAV.EXPAND_ALL'
    );

    protected readonly navGroups = computed<ReadonlyArray<IDocsNavGroupView>>(() => {
        const expandedSet = this._expandedCategories();
        return this.categories.map((category) => {
            const isCollapsible = category.items.length > 1;
            const expanded = isCollapsible ? expandedSet.has(category.name) : true;
            return {
                name: category.name,
                labelKey: getDocsCategoryLabelKey(category.name),
                panelId: `docs-nav-panel-${category.name.toLowerCase().replace(/\s+/g, '-')}`,
                isCollapsible,
                itemCount: category.items.length,
                expanded,
                inert: expanded ? null : '',
                singleItem: isCollapsible ? null : (category.items[0] ?? null),
                items: category.items,
            };
        });
    });

    protected readonly sidebarClasses = computed(() => {
        const base =
            'docs-sidebar shrink-0 border-pi-border bg-pi-surface overflow-y-auto overscroll-contain';
        const mobile = this.mobileMenuOpen()
            ? 'fixed top-14 bottom-0 start-0 z-40 h-[calc(100dvh-3.5rem)] w-64 border-e px-3 py-4.5 translate-x-0 opacity-100 visible pointer-events-auto shadow-lg'
            : 'fixed top-14 bottom-0 start-0 z-40 h-[calc(100dvh-3.5rem)] w-64 border-e px-3 py-4.5 -translate-x-full opacity-0 invisible pointer-events-none';
        const desktop = this.desktopSidebarCollapsed()
            ? 'lg:sticky lg:top-14 lg:bottom-auto lg:z-auto lg:h-[calc(100dvh-3.5rem)] lg:w-0 lg:px-0 lg:py-4.5 lg:border-e-0 lg:overflow-hidden lg:translate-x-0 lg:opacity-0 lg:invisible lg:pointer-events-none lg:shadow-none'
            : 'lg:sticky lg:top-14 lg:bottom-auto lg:z-auto lg:h-[calc(100dvh-3.5rem)] lg:w-64 lg:px-3 lg:py-4.5 lg:border-e lg:translate-x-0 lg:opacity-100 lg:visible lg:pointer-events-auto lg:shadow-none';
        return `${base} ${mobile} ${desktop}`;
    });

    protected readonly backdropClasses = computed(() => {
        const base = 'docs-backdrop fixed inset-x-0 top-14 bottom-0 z-30 bg-black/40 lg:hidden';
        return this.mobileMenuOpen()
            ? `${base} opacity-100 visible pointer-events-auto`
            : `${base} opacity-0 invisible pointer-events-none`;
    });

    protected onToggleMenu(): void {
        if (
            isPlatformBrowser(this._platformId) &&
            window.matchMedia('(min-width: 1024px)').matches
        ) {
            this.desktopSidebarCollapsed.update((collapsed) => !collapsed);
            return;
        }
        this.mobileMenuOpen.update((open) => !open);
    }

    protected onCloseMobileMenu(): void {
        this.mobileMenuOpen.set(false);
    }

    protected onEscapeKey(): void {
        if (this.mobileMenuOpen()) {
            this.mobileMenuOpen.set(false);
        }
    }

    protected onToggleTheme(): void {
        this.themeService.toggle();
    }

    protected onSelectPreset(preset: PiThemePreset): void {
        this.themeService.setPreset(preset);
    }

    protected onSelectDensity(density: PiThemeDensity): void {
        this.themeService.setDensity(density);
    }

    protected onPreloadCommand(): void {
        this.commandLoaded.set(true);
    }

    protected onOpenCommand(): void {
        this.commandLoaded.set(true);
        this.commandOpen.set(true);
    }

    protected onCommandShortcut(event: Event): void {
        event.preventDefault();
        this.commandLoaded.set(true);
        this.commandOpen.update((open) => !open);
    }

    protected onCommandSelect(item: IPiCommandItem): void {
        this.commandOpen.set(false);
        void this._router.navigateByUrl(item.id);
    }

    protected onToggleLanguage(): void {
        this.languageService.toggle();
    }

    protected onToggleCategory(categoryName: string): void {
        if (!this._collapsibleCategorySet.has(categoryName)) return;
        const next = new Set(this._expandedCategories());
        if (next.has(categoryName)) {
            next.delete(categoryName);
        } else {
            next.add(categoryName);
        }
        this._expandedCategories.set(next);
        this._persistExpandedCategories(next);
    }

    protected onToggleAllCategories(): void {
        const next = this.allCategoriesExpanded()
            ? new Set<string>()
            : new Set<string>(this._collapsibleCategoryNames);
        this._expandedCategories.set(next);
        this._persistExpandedCategories(next);
    }

    private _rememberRouteForSection(path: string): void {
        if (path === '/' || path === '/docs') {
            this.docsTabRoute.set(DEFAULT_DOCS_ROUTE);
            return;
        }
        if (path.startsWith('/docs/')) {
            this.docsTabRoute.set(path);
            return;
        }
        this.componentsTabRoute.set(path);
    }

    private _restoreExpandedCategories(): boolean {
        if (!isPlatformBrowser(this._platformId)) return false;
        try {
            const raw = localStorage.getItem(SIDEBAR_EXPANDED_STORAGE_KEY);
            if (raw === null) return false;
            const parsed: unknown = JSON.parse(raw);
            if (!Array.isArray(parsed)) return false;
            const valid = parsed.filter(
                (entry): entry is string =>
                    typeof entry === 'string' && this._collapsibleCategorySet.has(entry)
            );
            this._expandedCategories.set(new Set(valid));
            return true;
        } catch {
            return false;
        }
    }

    private _persistExpandedCategories(expanded: ReadonlySet<string>): void {
        if (!isPlatformBrowser(this._platformId)) return;
        try {
            localStorage.setItem(
                SIDEBAR_EXPANDED_STORAGE_KEY,
                JSON.stringify(Array.from(expanded))
            );
        } catch {
            // Storage unavailable; keep expanded state in memory.
        }
    }

    private _expandCategoryForUrl(url: string): boolean {
        const categoryName = this._findCategoryByUrl(url);
        if (!categoryName || this._expandedCategories().has(categoryName)) {
            return false;
        }
        const next = new Set(this._expandedCategories());
        next.add(categoryName);
        this._expandedCategories.set(next);
        return true;
    }

    private _findCategoryByUrl(url: string): string | null {
        const path = this._normalizePath(url);
        for (const category of this.categories) {
            if (category.items.length <= 1) continue;
            const hasMatch = category.items.some((item) => {
                if (!item.route) return false;
                const itemRoute = this._normalizePath(item.route);
                return path === itemRoute || path.startsWith(`${itemRoute}/`);
            });
            if (hasMatch) {
                return category.name;
            }
        }
        return null;
    }

    private _normalizePath(url: string): string {
        const withoutFragment = url.split('#')[0] ?? '';
        const withoutQuery = withoutFragment.split('?')[0] ?? '';
        if (withoutQuery.length > 1 && withoutQuery.endsWith('/')) {
            return withoutQuery.slice(0, -1);
        }
        return withoutQuery || '/';
    }

    private _scheduleScrollIntoView(behavior: ScrollBehavior, onlyIfOutOfView: boolean): void {
        if (!isPlatformBrowser(this._platformId) || typeof requestAnimationFrame !== 'function') {
            return;
        }
        if (this._rafHandle !== null && typeof cancelAnimationFrame === 'function') {
            cancelAnimationFrame(this._rafHandle);
        }
        this._rafHandle = requestAnimationFrame(() => {
            this._rafHandle = null;
            this._scrollActiveIntoView(behavior, onlyIfOutOfView);
        });
    }

    private _scrollActiveIntoView(behavior: ScrollBehavior, onlyIfOutOfView: boolean): void {
        if (!isPlatformBrowser(this._platformId)) return;
        const container = this.sidebarRef()?.nativeElement;
        if (!container || container.clientHeight === 0) return;

        const activeItem = container.querySelector<HTMLElement>('[aria-current="page"]');
        if (!activeItem) return;

        const containerRect = container.getBoundingClientRect();
        const itemRect = activeItem.getBoundingClientRect();

        if (
            onlyIfOutOfView &&
            itemRect.top >= containerRect.top &&
            itemRect.bottom <= containerRect.bottom
        ) {
            return;
        }

        const targetTop =
            container.scrollTop +
            (itemRect.top - containerRect.top) -
            container.clientHeight / 2 +
            itemRect.height / 2;

        container.scrollTo({
            top: Math.max(0, targetTop),
            behavior,
        });
    }
}
