import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { IconComponent } from '@ng-pi/base/icon';
import { CHANGELOG_RELEASES } from './docs-changelog.constant';

@Component({
    selector: 'docs-changelog-page',
    imports: [TranslatePipe, IconComponent],
    templateUrl: './docs-changelog.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: 'block' },
})
export class DocsChangelogPageComponent {
    protected readonly releases = CHANGELOG_RELEASES;
}
