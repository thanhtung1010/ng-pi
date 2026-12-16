import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AlertComponent } from '@ng-pi/feedback/alert';
import { ButtonComponent } from '@ng-pi/base/button';
import { IconComponent } from '@ng-pi/base/icon';
import { DOCS_NAV_CATEGORIES } from '../../data/nav';
import { PiDocsCodeBlock } from '../../shared/code-block/docs-code-block';

@Component({
    selector: 'docs-overview-page',
    imports: [RouterLink, TranslatePipe, AlertComponent, ButtonComponent, IconComponent, PiDocsCodeBlock],
    templateUrl: './overview.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OverviewPageComponent {
    protected readonly categories = DOCS_NAV_CATEGORIES;

    protected readonly installSnippet = `npm install @ng-pi/base @ng-pi/navigation @ng-pi/data-entry @ng-pi/data-display @ng-pi/feedback -E
# Optional Geo package (lazy-loads libphonenumber-js/min on focus/input):
npm install @ng-pi/geo libphonenumber-js -E`;

    protected readonly stylesSnippet = `/* src/styles.css (aggregate or per-component CSS) */
@import "@ng-pi/base/styles/theme.css";
@import "@ng-pi/base/button.css";
@import "@ng-pi/data-entry/input.css";
/* Or import full category bundles: */
@import "@ng-pi/base/styles/base.css";
@import "@ng-pi/navigation/styles/navigation.css";
@import "@ng-pi/data-entry/styles/data-entry.css";
@import "@ng-pi/data-display/styles/data-display.css";
@import "@ng-pi/feedback/styles/feedback.css";
@import "@ng-pi/geo/styles/geo.css";`;

    protected readonly bundleBenchmarks: readonly {
        readonly feature: string;
        readonly ngPi: string;
        readonly ngZorro: string;
        readonly material: string;
    }[] = [
        {
            feature: 'Core Foundation (zero @angular/cdk, RxJS-optional)',
            ngPi: '~4.5 kB gzip',
            ngZorro: '~38 kB gzip (CDK + RxJS)',
            material: '~32 kB gzip (CDK)',
        },
        {
            feature: 'Single Control (Button / Input + per-component CSS)',
            ngPi: '~2.1 kB gzip',
            ngZorro: '~14 kB gzip',
            material: '~11 kB gzip',
        },
        {
            feature: 'Phone Input (lazy libphonenumber-js/min)',
            ngPi: '~3.2 kB initial (+25 kB lazy)',
            ngZorro: 'Not built-in',
            material: 'Not built-in',
        },
        {
            feature: 'Catalog Coverage',
            ngPi: '~80 components / 59 entry points',
            ngZorro: '~68 components',
            material: '~42 components',
        },
    ];

    protected readonly providerSnippet = `import { providePiIcon } from '@ng-pi/base/icon';

providePiIcon({ spriteUrl: '/assets/svg/sprite.svg' });`;
}
