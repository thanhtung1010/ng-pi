import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { IconComponent } from '@ng-pi/base/icon';
import { PI_DESCRIPTIONS_ICON_POSITION } from './descriptions.types';
import { resolveDescriptionSpanStyle } from './descriptions.util';

@Component({
    selector: 'pi-descriptions-item',
    imports: [IconComponent],
    templateUrl: './descriptions-item.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-descriptions-item',
        '[style.grid-column]': 'gridColumnStyle()',
    },
})
export class PiDescriptionsItemComponent {
    /** Display label rendered in the item's key column/header. */
    readonly label = input<string>('');
    /** Optional grid column span (1–6). */
    readonly span = input<number | undefined>(undefined);
    /** Optional icon name rendered alongside the label. */
    readonly icon = input<string | undefined>(undefined);
    /** Icon placement relative to the label text. */
    readonly iconPosition = input<PI_DESCRIPTIONS_ICON_POSITION>('prefix');

    protected readonly gridColumnStyle = computed(() =>
        resolveDescriptionSpanStyle(this.span())
    );
}

export { PiDescriptionsItemComponent as PiDescriptionsItem };
