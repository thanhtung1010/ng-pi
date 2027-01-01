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
import {
    NavigationCancel,
    NavigationEnd,
    NavigationError,
    NavigationStart,
    RouteConfigLoadStart,
    Router,
    RouterLink,
    RouterOutlet,
} from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { DividerComponent } from '@ng-pi/base/divider';
import { PiLoadingBarComponent } from '@ng-pi/base/loading';
import {
    isPiThemeDensity,
    isPiThemeMode,
    isPiThemePreset,
} from '@ng-pi/base/theme';
import { PiPopover } from '@ng-pi/data-display/popover';
import { IPiSegmentedOption, PiSegmented } from '@ng-pi/data-display/segmented';
import { TagComponent } from '@ng-pi/data-display/tag';
import { PiTooltipDirective } from '@ng-pi/data-display/tooltip';
import { IPiMenuItem, PI_MENU_ITEM_TYPES, PiMenu } from '@ng-pi/navigation/menu';
import { PiTabPane, PiTabs } from '@ng-pi/navigation/tabs';
import { IPiCommandGroup, IPiCommandItem, PiCommand } from '@ng-pi/command';
import { filter, merge } from 'rxjs';
import { routes } from '../../app.routes';
import {
    DOCS_GUIDE_GROUPS,
    DOCS_NAV_CATEGORIES,
    DOCS_SECTION,
    DocsSection,
    IDocsNavItem,
    getDocsCategoryLabelKey,
} from '../../data/nav';
import { LanguageService } from '../../services/language.service';
import { ThemeService } from '../../services/theme.service';
import { DocsFooterComponent } from '../docs-footer/docs-footer';
import { DocsThemeStudioDrawerComponent } from '../theme-studio-drawer/theme-studio-drawer';
import { ThemeStudioService } from '../../services/theme-studio.service';
import {
    DEFAULT_COMPONENTS_ROUTE,
    DEFAULT_DOCS_ROUTE,
    DOCS_CATEGORY_ICONS,
    DOCS_LANGUAGE_OPTIONS,
    DOCS_SHELL_FALLBACK_LABELS,
    SIDEBAR_EXPANDED_STORAGE_KEY,
} from './docs-shell.constant';
import { version as APP_VERSION } from '../../../../../../package.json';

@Component({
    selector: 'docs-shell',
    imports: [
        RouterOutlet,
        RouterLink,
        TranslatePipe,
        ButtonComponent,
        DividerComponent,
        DocsFooterComponent,
        DocsThemeStudioDrawerComponent,
        PiCommand,
        PiLoadingBarComponent,
        PiMenu,
        PiPopover,
        PiSegmented,
        PiTabPane,
        PiTabs,
        PiTooltipDirective,
        TagComponent,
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
    private readonly _router = inject(Router);
    private readonly _destroyRef = inject(DestroyRef);
    private readonly _translate = inject(TranslateService);

    protected readonly appVersion = `v${APP_VERSION}`;
    protected readonly docsSectionKey = DOCS_SECTION.DOCS;
    protected readonly componentsSectionKey = DOCS_SECTION.COMPONENTS;
    protected readonly languageOptions = DOCS_LANGUAGE_OPTIONS;

    protected readonly themeService = inject(ThemeService);
    protected readonly themeStudio = inject(ThemeStudioService);
    protected readonly languageService = inject(LanguageService);
    protected readonly categories = DOCS_NAV_CATEGORIES;
    protected readonly mobileMenuOpen = signal(false);
    protected readonly desktopSidebarCollapsed = signal(false);
    protected readonly isDesktopViewport = signal(true);
    protected readonly settingsOpen = signal(false);
    protected readonly isDesktopCollapsed = computed(
        () => this.isDesktopViewport() && this.desktopSidebarCollapsed()
    );
    protected readonly isNavExpanded = computed(() =>
        this.isDesktopViewport() ? !this.desktopSidebarCollapsed() : this.mobileMenuOpen()
    );
    protected readonly commandLoaded = signal(false);
    protected readonly commandOpen = signal(false);
    protected readonly isRouteLoading = signal(false);
    protected readonly sidebarRef = viewChild<ElementRef<HTMLElement>>('sidebarRef');

    private readonly _translationTick = signal(0);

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

    protected readonly sectionTabOptions = computed<readonly IPiSegmentedOption[]>(() => {
        this._translationTick();
        return [
            {
                value: DOCS_SECTION.DOCS,
                label: this._t('SHELL.TAB_DOCS'),
                icon: 'book-open',
            },
            {
                value: DOCS_SECTION.COMPONENTS,
                label: this._t('SHELL.TAB_COMPONENTS'),
                icon: 'blocks',
            },
        ];
    });

    protected readonly themeOptions = computed<readonly IPiSegmentedOption[]>(() => {
        this._translationTick();
        return [
            { value: 'light', label: this._t('SHELL.THEME_LIGHT'), icon: 'sun' },
            { value: 'dark', label: this._t('SHELL.THEME_DARK'), icon: 'moon' },
        ];
    });

    protected readonly densityOptions = computed<readonly IPiSegmentedOption[]>(() => {
        this._translationTick();
        return this.themeService.densities.map((item) => ({
            value: item.value,
            label: this._t(item.labelKey),
        }));
    });

    protected readonly presetOptions = computed<readonly IPiSegmentedOption[]>(() => {
        this._translationTick();
        return this.themeService.presets.map((item) => ({
            value: item.value,
            label: this._t(item.labelKey),
        }));
    });

    protected readonly activeDocsItemKey = computed(() => {
        const path = this.currentPath();
        for (const group of DOCS_GUIDE_GROUPS) {
            for (const item of group.items) {
                if (
                    path === item.route ||
                    path.startsWith(`${item.route}/`) ||
                    (Boolean(item.matchRoot) && path === '/')
                ) {
                    return item.route;
                }
            }
        }
        return DEFAULT_DOCS_ROUTE;
    });

    protected readonly docsMenuItems = computed<readonly IPiMenuItem[]>(() => {
        this._translationTick();
        return DOCS_GUIDE_GROUPS.map((group) => ({
            key: `docs-group-${group.id}`,
            label: this._t(group.labelKey),
            type: PI_MENU_ITEM_TYPES.GROUP,
            children: group.items.map((item) => ({
                key: item.route,
                label: this._t(item.titleKey),
                icon: item.icon,
                badge: item.badge,
                routerLink: item.route,
            })),
        }));
    });

    protected readonly activeComponentRoute = computed(() => this.currentPath());

    protected readonly componentsMenuItems = computed<readonly IPiMenuItem[]>(() => {
        this._translationTick();
        const categoryItems: IPiMenuItem[] = [];
        const standaloneItems: IPiMenuItem[] = [];

        for (const category of this.categories) {
            if (category.items.length > 1) {
                categoryItems.push({
                    key: category.name,
                    label: this._t(getDocsCategoryLabelKey(category.name), category.name),
                    icon: DOCS_CATEGORY_ICONS[category.name] ?? 'folder',
                    badge: String(category.items.length),
                    children: category.items.map((item) => ({
                        key: item.route ?? item.title,
                        label: item.title,
                        badge: item.subtitle,
                        routerLink: item.status === 'ready' ? item.route : undefined,
                        disabled: item.status !== 'ready',
                    })),
                });
                continue;
            }
            const item = category.items[0];
            if (!item) continue;
            standaloneItems.push({
                key: item.route ?? item.title,
                label: item.title,
                icon: item.icon,
                badge: item.subtitle,
                routerLink: item.status === 'ready' ? item.route : undefined,
                disabled: item.status !== 'ready',
            });
        }

        if (standaloneItems.length === 0) {
            return categoryItems;
        }

        return [
            ...categoryItems,
            {
                key: 'packages-divider',
                label: '',
                type: PI_MENU_ITEM_TYPES.DIVIDER,
            },
            ...standaloneItems,
        ];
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
                        description: 'Architecture, 17 packages & Signals',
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
                        id: '/docs/theme-studio',
                        label: 'Interactive Theme Studio',
                        description: 'Live Modern/Pixel presets, surface/primary colors, radius & CSS export',
                        icon: 'swatch-book',
                        keywords: ['theme studio', 'tokens', 'css', 'pixel', 'surface', 'radius'],
                    },
                    {
                        id: '/docs/blocks',
                        label: 'Page Blocks',
                        description: 'Copy-paste Auth, Admin CRUD Table (serverSide/loadMore), and Settings templates',
                        icon: 'layout-template',
                        keywords: ['blocks', 'templates', 'auth', 'crud', 'admin', 'settings', 'table'],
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

    protected readonly expandedCategoryList = computed<readonly string[]>(() =>
        Array.from(this._expandedCategories())
    );

    private _initialScrollDone = false;
    private _scrollTimer: ReturnType<typeof setTimeout> | null = null;
    private _routeLoaderTimer: ReturnType<typeof setTimeout> | null = null;
    private _preloadTimer: ReturnType<typeof setTimeout> | null = null;
    private _preloadIdleId: number | null = null;
    private _rafHandle: number | null = null;
    private _desktopMediaQuery: MediaQueryList | null = null;
    private _desktopMediaListener: ((event: MediaQueryListEvent) => void) | null = null;

    constructor() {
        this._rememberRouteForSection(this.currentPath());

        merge(this._translate.onLangChange, this._translate.onTranslationChange)
            .pipe(takeUntilDestroyed(this._destroyRef))
            .subscribe(() => {
                this._translationTick.update((tick) => tick + 1);
            });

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
            if (this._routeLoaderTimer !== null) {
                clearTimeout(this._routeLoaderTimer);
                this._routeLoaderTimer = null;
            }
            if (this._preloadTimer !== null) {
                clearTimeout(this._preloadTimer);
                this._preloadTimer = null;
            }
            if (
                this._preloadIdleId !== null &&
                typeof window !== 'undefined' &&
                'cancelIdleCallback' in window
            ) {
                (window as Window & { cancelIdleCallback: (id: number) => void }).cancelIdleCallback(
                    this._preloadIdleId
                );
                this._preloadIdleId = null;
            }
            if (this._rafHandle !== null && typeof cancelAnimationFrame === 'function') {
                cancelAnimationFrame(this._rafHandle);
                this._rafHandle = null;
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

            this._initialScrollDone = true;
            this._scheduleRoutePreload();
            const restored = this._restoreExpandedCategories();
            const autoExpanded = this._expandCategoryForUrl(this._router.url);
            if (restored || autoExpanded) {
                this._scheduleScrollIntoView('instant', false);
                return;
            }
            this._scrollActiveIntoView('instant', false);
        });

        this._router.events
            .pipe(takeUntilDestroyed(this._destroyRef))
            .subscribe((event) => {
                if (
                    event instanceof NavigationStart ||
                    event instanceof RouteConfigLoadStart
                ) {
                    if (this._routeLoaderTimer !== null) {
                        clearTimeout(this._routeLoaderTimer);
                        this._routeLoaderTimer = null;
                    }
                    this.isRouteLoading.set(true);
                    return;
                }

                if (
                    event instanceof NavigationEnd ||
                    event instanceof NavigationCancel ||
                    event instanceof NavigationError
                ) {
                    if (this._routeLoaderTimer !== null) {
                        clearTimeout(this._routeLoaderTimer);
                    }
                    this._routeLoaderTimer = setTimeout(() => {
                        this._routeLoaderTimer = null;
                        this.isRouteLoading.set(false);
                    }, 180);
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
                if (
                    isPlatformBrowser(this._platformId) &&
                    !event.urlAfterRedirects.includes('#')
                ) {
                    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
                }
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

    protected readonly sidebarClasses = computed(() => {
        const base =
            'docs-sidebar shrink-0 border-pi-border bg-pi-surface overflow-y-auto overscroll-contain';
        const mobile = this.mobileMenuOpen()
            ? 'fixed top-14 bottom-0 start-0 z-40 h-[calc(100dvh-3.5rem)] w-64 border-e px-3 py-4 translate-x-0 opacity-100 visible pointer-events-auto shadow-lg'
            : 'fixed top-14 bottom-0 start-0 z-40 h-[calc(100dvh-3.5rem)] w-64 border-e px-3 py-4 -translate-x-full opacity-0 invisible pointer-events-none';
        const desktop = this.desktopSidebarCollapsed()
            ? 'lg:sticky lg:top-14 lg:bottom-auto lg:z-auto lg:h-[calc(100dvh-3.5rem)] lg:w-[4.5rem] lg:px-2 lg:py-4 lg:border-e lg:translate-x-0 lg:opacity-100 lg:visible lg:pointer-events-auto lg:shadow-none'
            : 'lg:sticky lg:top-14 lg:bottom-auto lg:z-auto lg:h-[calc(100dvh-3.5rem)] lg:w-64 lg:px-3 lg:py-4 lg:border-e lg:translate-x-0 lg:opacity-100 lg:visible lg:pointer-events-auto lg:shadow-none';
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

    protected onSidebarItemSelect(item: IPiMenuItem): void {
        if (this.isDesktopCollapsed() && item.children?.length) {
            this.desktopSidebarCollapsed.set(false);
            if (
                this._collapsibleCategorySet.has(item.key) &&
                !this._expandedCategories().has(item.key)
            ) {
                const next = new Set(this._expandedCategories());
                next.add(item.key);
                this._expandedCategories.set(next);
                this._persistExpandedCategories(next);
            }
            return;
        }
        this.onCloseMobileMenu();
    }

    protected onEscapeKey(): void {
        if (this.mobileMenuOpen()) {
            this.mobileMenuOpen.set(false);
        }
    }

    protected onSectionChange(section: string): void {
        if (section === this.activeSection()) {
            return;
        }
        if (section === DOCS_SECTION.DOCS) {
            void this._router.navigateByUrl(this.docsTabRoute());
            return;
        }
        if (section === DOCS_SECTION.COMPONENTS) {
            void this._router.navigateByUrl(this.componentsTabRoute());
        }
    }

    protected onSelectThemeMode(value: string): void {
        if (isPiThemeMode(value)) {
            this.themeService.setTheme(value);
        }
    }

    protected onSelectPreset(value: string): void {
        if (isPiThemePreset(value)) {
            this.themeService.setPreset(value);
        }
    }

    protected onSelectDensity(value: string): void {
        if (isPiThemeDensity(value)) {
            this.themeService.setDensity(value);
        }
    }

    protected onOpenThemeStudio(): void {
        this.settingsOpen.set(false);
        this.themeStudio.openDrawer();
    }

    protected onSelectLanguage(value: string): void {
        if (value === 'en' || value === 'vi') {
            this.languageService.setLanguage(value);
        }
    }

    protected onExpandedCategoriesChange(keys: readonly string[]): void {
        const valid = keys.filter((key) => this._collapsibleCategorySet.has(key));
        const next = new Set(valid);
        this._expandedCategories.set(next);
        this._persistExpandedCategories(next);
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

    private _t(key: string, fallback?: string): string {
        const translated = this._translate.instant(key);
        if (typeof translated === 'string' && translated !== key) {
            return translated;
        }
        return fallback ?? DOCS_SHELL_FALLBACK_LABELS[key] ?? key;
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

    private _scheduleRoutePreload(): void {
        if (!isPlatformBrowser(this._platformId)) return;
        const loaders = routes
            .map((r) => r.loadComponent)
            .filter((fn): fn is NonNullable<typeof fn> => typeof fn === 'function');
        if (loaders.length === 0) return;

        let index = 0;
        const runBatch = (): void => {
            this._preloadIdleId = null;
            const end = Math.min(index + 3, loaders.length);
            for (; index < end; index++) {
                try {
                    void loaders[index]();
                } catch {
                    // Ignore speculative preload failures.
                }
            }
            if (index < loaders.length) {
                scheduleNext();
            }
        };

        const scheduleNext = (): void => {
            if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
                this._preloadIdleId = (
                    window as Window & {
                        requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => number;
                    }
                ).requestIdleCallback(runBatch, { timeout: 2000 });
            } else {
                this._preloadTimer = setTimeout(() => {
                    this._preloadTimer = null;
                    runBatch();
                }, 150);
            }
        };

        this._preloadTimer = setTimeout(() => {
            this._preloadTimer = null;
            scheduleNext();
        }, 1200);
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
        if (!isPlatformBrowser(this._platformId)) return;
        if (this._rafHandle !== null && typeof cancelAnimationFrame === 'function') {
            cancelAnimationFrame(this._rafHandle);
            this._rafHandle = null;
        }
        if (typeof requestAnimationFrame === 'function') {
            this._rafHandle = requestAnimationFrame(() => {
                this._rafHandle = null;
                this._scrollActiveIntoView(behavior, onlyIfOutOfView);
            });
            return;
        }
        this._scrollActiveIntoView(behavior, onlyIfOutOfView);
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
