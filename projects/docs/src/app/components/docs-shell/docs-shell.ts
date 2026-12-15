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
import { PiThemePreset } from '@ng-pi/base';
import { filter } from 'rxjs';
import { DOCS_NAV_CATEGORIES } from '../../data/nav';
import { LanguageService } from '../../services/language.service';
import { ThemeService } from '../../services/theme.service';
import pkg from '../../../../../../package.json';

@Component({
    selector: 'docs-shell',
    imports: [RouterOutlet, RouterLink, RouterLinkActive, TranslatePipe, ButtonComponent, IconComponent],
    templateUrl: './docs-shell.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block min-h-dvh',
        '(document:keydown.escape)': 'onEscapeKey()',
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
    protected readonly sidebarRef = viewChild<ElementRef<HTMLElement>>('sidebarRef');

    private _initialScrollDone = false;

    constructor() {
        afterNextRender(() => {
            this._initialScrollDone = true;
            this._scrollActiveIntoView('instant', false);
        });

        this._router.events
            .pipe(
                filter((event): event is NavigationEnd => event instanceof NavigationEnd),
                takeUntilDestroyed(this._destroyRef)
            )
            .subscribe(() => {
                this.mobileMenuOpen.set(false);
                if (!this._initialScrollDone || !isPlatformBrowser(this._platformId)) return;
                requestAnimationFrame(() => {
                    this._scrollActiveIntoView('smooth', true);
                });
            });
    }

    protected readonly sidebarClasses = computed(() => {
        const base =
            'docs-sidebar shrink-0 border-pi-border bg-pi-surface overflow-y-auto overscroll-contain';
        const mobile = this.mobileMenuOpen()
            ? 'fixed top-14 bottom-0 start-0 z-40 h-[calc(100dvh-3.5rem)] w-60 border-e px-3 py-4.5 translate-x-0 opacity-100 visible pointer-events-auto shadow-lg'
            : 'fixed top-14 bottom-0 start-0 z-40 h-[calc(100dvh-3.5rem)] w-60 border-e px-3 py-4.5 -translate-x-full opacity-0 invisible pointer-events-none';
        const desktop = this.desktopSidebarCollapsed()
            ? 'lg:sticky lg:top-14 lg:bottom-auto lg:z-auto lg:h-[calc(100dvh-3.5rem)] lg:w-0 lg:px-0 lg:py-4.5 lg:border-e-0 lg:overflow-hidden lg:translate-x-0 lg:opacity-0 lg:invisible lg:pointer-events-none lg:shadow-none'
            : 'lg:sticky lg:top-14 lg:bottom-auto lg:z-auto lg:h-[calc(100dvh-3.5rem)] lg:w-60 lg:px-3 lg:py-4.5 lg:border-e lg:translate-x-0 lg:opacity-100 lg:visible lg:pointer-events-auto lg:shadow-none';
        return `${base} ${mobile} ${desktop}`;
    });

    protected readonly backdropClasses = computed(() => {
        const base = 'docs-backdrop fixed inset-x-0 top-14 bottom-0 z-30 bg-black/40 lg:hidden';
        return this.mobileMenuOpen()
            ? `${base} opacity-100 visible pointer-events-auto`
            : `${base} opacity-0 invisible pointer-events-none`;
    });

    protected onToggleMenu(): void {
        if (isPlatformBrowser(this._platformId) && window.matchMedia('(min-width: 1024px)').matches) {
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

    protected onToggleLanguage(): void {
        this.languageService.toggle();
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
