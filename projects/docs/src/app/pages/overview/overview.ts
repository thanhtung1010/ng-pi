import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AlertComponent } from '@ng-pi/feedback/alert';
import { ButtonComponent } from '@ng-pi/base/button';
import { IconComponent } from '@ng-pi/base/icon';
import { PiCard } from '@ng-pi/data-display/card';
import { TagComponent } from '@ng-pi/data-display/tag';
import { DOCS_NAV_CATEGORIES, getDocsCategoryLabelKey } from '../../data/nav';
import { PiDocsCodeBlock } from '../../shared/code-block/docs-code-block';

interface IOverviewHighlight {
    readonly icon: string;
    readonly titleKey: string;
    readonly descKey: string;
}

@Component({
    selector: 'docs-overview-page',
    imports: [
        RouterLink,
        TranslatePipe,
        AlertComponent,
        ButtonComponent,
        IconComponent,
        PiCard,
        TagComponent,
        PiDocsCodeBlock,
    ],
    templateUrl: './overview.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OverviewPageComponent {
    protected readonly highlights: readonly IOverviewHighlight[] = [
        {
            icon: 'package',
            titleKey: 'OVERVIEW.HIGHLIGHTS.PACKAGES_TITLE',
            descKey: 'OVERVIEW.HIGHLIGHTS.PACKAGES_DESC',
        },
        {
            icon: 'zap',
            titleKey: 'OVERVIEW.HIGHLIGHTS.SIGNALS_TITLE',
            descKey: 'OVERVIEW.HIGHLIGHTS.SIGNALS_DESC',
        },
        {
            icon: 'palette',
            titleKey: 'OVERVIEW.HIGHLIGHTS.TOKENS_TITLE',
            descKey: 'OVERVIEW.HIGHLIGHTS.TOKENS_DESC',
        },
        {
            icon: 'globe',
            titleKey: 'OVERVIEW.HIGHLIGHTS.SSR_TITLE',
            descKey: 'OVERVIEW.HIGHLIGHTS.SSR_DESC',
        },
    ];

    protected readonly categories = DOCS_NAV_CATEGORIES.map((category) => ({
        ...category,
        labelKey: getDocsCategoryLabelKey(category.name),
    }));

    protected readonly installSnippet = `npm install @ng-pi/base @ng-pi/navigation @ng-pi/data-entry @ng-pi/data-display @ng-pi/feedback -E
# Optional Geo package (lazy-loads libphonenumber-js/min on focus/input):
npm install @ng-pi/geo libphonenumber-js -E
# Optional standalone packages (install only what you need):
npm install @ng-pi/command @ng-pi/editor @ng-pi/otp-input @ng-pi/rate @ng-pi/transfer @ng-pi/qr @ng-pi/calendar @ng-pi/schedule @ng-pi/tour @ng-pi/watermark @ng-pi/calculator -E`;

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
@import "@ng-pi/geo/styles/geo.css";
/* Standalone component packages (import only what you install): */
@import "@ng-pi/command/command.css";
@import "@ng-pi/editor/editor.css";
@import "@ng-pi/qr/qr.css";`;

    protected readonly providerSnippet = `import { providePiIcon } from '@ng-pi/base/icon';

providePiIcon({ spriteUrl: '/assets/svg/sprite.svg' });`;
}
