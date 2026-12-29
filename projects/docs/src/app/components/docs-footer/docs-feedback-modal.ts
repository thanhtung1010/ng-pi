import { ChangeDetectionStrategy, Component, computed, inject, model, signal } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { FlexComponent } from '@ng-pi/base/flex';
import { TypographyComponent } from '@ng-pi/base/typography';
import { TagComponent } from '@ng-pi/data-display/tag';
import { PiSelect } from '@ng-pi/data-entry/select';
import { PiTextareaComponent } from '@ng-pi/data-entry/textarea';
import { PiModal, PiModalFooterDirective } from '@ng-pi/feedback/modal';
import { PiRate } from '@ng-pi/rate';
import { ThemeService } from '../../services/theme.service';
import pkg from '../../../../../../package.json';
import {
    FEEDBACK_CATEGORY_OPTIONS,
    FEEDBACK_RATE_TOOLTIPS,
} from './docs-footer.constant';
import {
    DOCS_FEEDBACK_CATEGORY,
    DocsFeedbackCategory,
    IDocsFeedbackPayload,
    isDocsFeedbackCategory,
} from './docs-footer.types';
import {
    buildFeedbackGithubIssueUrl,
    buildFeedbackMailtoUrl,
} from './docs-footer.util';

@Component({
    selector: 'docs-feedback-modal',
    imports: [
        ButtonComponent,
        FlexComponent,
        PiModal,
        PiModalFooterDirective,
        PiRate,
        PiSelect,
        PiTextareaComponent,
        TagComponent,
        TypographyComponent,
    ],
    templateUrl: './docs-feedback-modal.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block',
    },
})
export class DocsFeedbackModalComponent {
    private readonly _theme = inject(ThemeService);

    readonly open = model<boolean>(false);

    protected readonly categoryOptions = FEEDBACK_CATEGORY_OPTIONS;
    protected readonly rateTooltips = FEEDBACK_RATE_TOOLTIPS;
    protected readonly appVersion = `v${pkg.version}`;

    protected readonly category = signal<DocsFeedbackCategory>(
        DOCS_FEEDBACK_CATEGORY.GENERAL_CONTACT
    );
    protected readonly rating = signal<number>(5);
    protected readonly message = signal<string>('');

    protected readonly activePreset = this._theme.preset;
    protected readonly activeDensity = this._theme.density;
    protected readonly activeThemeMode = this._theme.resolvedTheme;

    protected readonly feedbackPayload = computed<IDocsFeedbackPayload>(() => ({
        category: this.category(),
        rating: this.rating(),
        message: this.message(),
        version: this.appVersion,
        preset: this.activePreset(),
        density: this.activeDensity(),
        themeMode: this.activeThemeMode(),
    }));

    protected readonly githubIssueUrl = computed(() =>
        buildFeedbackGithubIssueUrl(this.feedbackPayload())
    );

    protected readonly mailtoUrl = computed(() =>
        buildFeedbackMailtoUrl(this.feedbackPayload())
    );

    protected onClose(): void {
        this.open.set(false);
    }

    protected onCategoryChange(value: string | readonly string[] | null): void {
        if (isDocsFeedbackCategory(value)) {
            this.category.set(value);
        }
    }
}
