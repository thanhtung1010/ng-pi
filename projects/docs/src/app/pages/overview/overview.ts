import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AlertComponent } from '@pi/feedback/alert';
import { ButtonComponent } from '@pi/base/button';
import { IconComponent } from '@pi/base/icon';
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

    protected readonly installSnippet = `npm install @pi/base @pi/navigation @pi/data-entry @pi/data-display @pi/feedback -E
# Optional Geo package:
npm install @pi/geo google-libphonenumber -E`;

    protected readonly stylesSnippet = `/* src/styles.css */
@import "@pi/base/styles/theme.css";
@import "@pi/base/styles/base.css";
@import "@pi/navigation/styles/navigation.css";
@import "@pi/data-entry/styles/data-entry.css";
@import "@pi/data-display/styles/data-display.css";
@import "@pi/feedback/styles/feedback.css";
@import "@pi/geo/styles/geo.css";`;

    protected readonly providerSnippet = `import { providePiIcon } from '@pi/base/icon';

providePiIcon({ spriteUrl: '/assets/svg/sprite.svg' });`;
}
