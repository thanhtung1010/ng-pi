import { provideHttpClient, withFetch } from '@angular/common/http';
import {
    ApplicationConfig,
    provideBrowserGlobalErrorListeners,
    provideZonelessChangeDetection,
} from '@angular/core';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import {
    PreloadAllModules,
    provideRouter,
    withInMemoryScrolling,
    withPreloading,
    withViewTransitions,
} from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';
import { providePiIcon } from '@ng-pi/base/icon';
import { providePiGeo } from '@ng-pi/geo';
import { routes } from './app.routes';
import { provideDocsSeo } from './core/seo/seo.service';

function ignoreTransitionAbort(promise: Promise<unknown> | undefined): void {
    promise?.catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') {
            return;
        }
    });
}

export const appConfig: ApplicationConfig = {
    providers: [
        provideBrowserGlobalErrorListeners(),
        provideZonelessChangeDetection(),
        provideRouter(
            routes,
            withPreloading(PreloadAllModules),
            withInMemoryScrolling({
                scrollPositionRestoration: 'top',
                anchorScrolling: 'enabled',
            }),
            withViewTransitions({
                skipInitialTransition: true,
                onViewTransitionCreated: ({ transition, from, to }) => {
                    ignoreTransitionAbort(transition.ready);
                    ignoreTransitionAbort(transition.finished);
                    ignoreTransitionAbort(transition.updateCallbackDone);

                    const fromPath = from.pathFromRoot
                        .flatMap((r) => r.url.map((s) => s.path))
                        .join('/');
                    const toPath = to.pathFromRoot
                        .flatMap((r) => r.url.map((s) => s.path))
                        .join('/');
                    if (fromPath === toPath) {
                        transition.skipTransition();
                    }
                },
            })
        ),
        provideClientHydration(withEventReplay()),
        provideHttpClient(withFetch()),
        provideTranslateService({
            lang: 'en',
            fallbackLang: 'en',
            loader: provideTranslateHttpLoader({
                prefix: '/i18n/',
                suffix: '.json',
            }),
        }),
        providePiIcon({
            spriteUrl: '/assets/svg/sprite.svg',
        }),
        providePiGeo({
            countriesUrl: '/geo/countries.json',
            vnNewUrl: '/geo/vn-new.json',
            vnOldUrl: '/geo/vn-old.json',
            vnMappingUrl: '/geo/vn-mapping.json',
        }),
        provideDocsSeo(),
    ],
};
