import { TestBed } from '@angular/core/testing';
import {
    Event as RouterEvent,
    NavigationCancel,
    NavigationEnd,
    NavigationError,
    NavigationStart,
    RouteConfigLoadStart,
    Router,
    provideRouter,
} from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { Subject } from 'rxjs';
import { DocsShellComponent } from './docs-shell';
import {
    ROUTE_LOADER_HIDE_DELAY_MS,
    ROUTE_LOADER_SAFETY_TIMEOUT_MS,
} from './docs-shell.constant';

describe('DocsShellComponent route loader', () => {
    afterEach(() => {
        vi.useRealTimers();
    });

    it('should drive loader strictly from NavigationStart to terminal events and auto-clear after 3000ms fallback', () => {
        vi.useFakeTimers();

        TestBed.configureTestingModule({
            imports: [DocsShellComponent],
            providers: [
                provideRouter([]),
                provideTranslateService({ lang: 'en', fallbackLang: 'en' }),
            ],
        });

        const router = TestBed.inject(Router);
        const events$ = router.events as unknown as Subject<RouterEvent>;

        const fixture = TestBed.createComponent(DocsShellComponent);
        fixture.detectChanges();

        const loaderEl = (): HTMLElement =>
            fixture.nativeElement.querySelector('.docs-route-loader') as HTMLElement;

        expect(loaderEl().classList.contains('docs-route-loader--active')).toBe(false);

        // Background RouteConfigLoadStart must NOT activate loader
        events$.next(new RouteConfigLoadStart({ path: 'geo/country-select' }));
        fixture.detectChanges();
        expect(loaderEl().classList.contains('docs-route-loader--active')).toBe(false);

        // NavigationStart activates loader; NavigationEnd clears it
        events$.next(new NavigationStart(1, '/geo/country-select'));
        fixture.detectChanges();
        expect(loaderEl().classList.contains('docs-route-loader--active')).toBe(true);

        events$.next(new NavigationEnd(1, '/geo/country-select', '/geo/country-select'));
        vi.advanceTimersByTime(ROUTE_LOADER_HIDE_DELAY_MS);
        fixture.detectChanges();
        expect(loaderEl().classList.contains('docs-route-loader--active')).toBe(false);

        // NavigationCancel and NavigationError also clear loader
        events$.next(new NavigationStart(2, '/geo/nationality-select'));
        fixture.detectChanges();
        expect(loaderEl().classList.contains('docs-route-loader--active')).toBe(true);
        events$.next(new NavigationCancel(2, '/geo/nationality-select', 'cancelled'));
        vi.advanceTimersByTime(ROUTE_LOADER_HIDE_DELAY_MS);
        fixture.detectChanges();
        expect(loaderEl().classList.contains('docs-route-loader--active')).toBe(false);

        events$.next(new NavigationStart(3, '/geo/vn-address-converter'));
        fixture.detectChanges();
        expect(loaderEl().classList.contains('docs-route-loader--active')).toBe(true);
        events$.next(new NavigationError(3, '/geo/vn-address-converter', new Error('boom')));
        vi.advanceTimersByTime(ROUTE_LOADER_HIDE_DELAY_MS);
        fixture.detectChanges();
        expect(loaderEl().classList.contains('docs-route-loader--active')).toBe(false);

        // Stalled navigation auto-clears after 3000ms safety timeout
        events$.next(new NavigationStart(4, '/components/date-picker'));
        fixture.detectChanges();
        expect(loaderEl().classList.contains('docs-route-loader--active')).toBe(true);

        vi.advanceTimersByTime(ROUTE_LOADER_SAFETY_TIMEOUT_MS - 1);
        fixture.detectChanges();
        expect(loaderEl().classList.contains('docs-route-loader--active')).toBe(true);

        vi.advanceTimersByTime(1);
        fixture.detectChanges();
        expect(loaderEl().classList.contains('docs-route-loader--active')).toBe(false);
    });
});
