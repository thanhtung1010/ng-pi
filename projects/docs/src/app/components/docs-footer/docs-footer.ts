import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { DividerComponent } from '@ng-pi/base/divider';
import { FlexComponent } from '@ng-pi/base/flex';
import { ColComponent, RowComponent } from '@ng-pi/base/grid';
import { FooterComponent } from '@ng-pi/base/layout';
import { TypographyComponent } from '@ng-pi/base/typography';
import { TagComponent } from '@ng-pi/data-display/tag';
import { DocsFeedbackModalComponent } from './docs-feedback-modal';
import { DOCS_FOOTER_COLUMNS, FOOTER_SIGNATURE_TEXT } from './docs-footer.constant';
import { IDocsFooterColumn } from './docs-footer.types';
import { isSafeFooterHref } from './docs-footer.util';

@Component({
    selector: 'docs-footer',
    imports: [
        ButtonComponent,
        ColComponent,
        DividerComponent,
        DocsFeedbackModalComponent,
        FlexComponent,
        FooterComponent,
        RowComponent,
        TagComponent,
        TypographyComponent,
    ],
    templateUrl: './docs-footer.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block',
    },
})
export class DocsFooterComponent {
    protected readonly columns: readonly IDocsFooterColumn[] = DOCS_FOOTER_COLUMNS.map((col) => ({
        ...col,
        items: col.items.filter(
            (item) => item.action === 'feedback' || isSafeFooterHref(item.href)
        ),
    }));
    protected readonly signatureText = FOOTER_SIGNATURE_TEXT;
    protected readonly feedbackOpen = signal(false);

    protected onOpenFeedback(): void {
        this.feedbackOpen.set(true);
    }
}
