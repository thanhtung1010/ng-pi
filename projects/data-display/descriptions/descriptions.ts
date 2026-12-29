import {
    ChangeDetectionStrategy,
    Component,
    Directive,
    booleanAttribute,
    computed,
    contentChild,
    input,
} from '@angular/core';
import { IconComponent } from '@ng-pi/base/icon';
import { DEFAULT_DESCRIPTIONS_COLUMNS, PI_DESCRIPTIONS_SIZE } from './descriptions.constant';
import {
    IPiDescriptionItem,
    PI_DESCRIPTIONS_LAYOUT,
    PiDescriptionsColumn,
    PiDescriptionsSize,
} from './descriptions.types';
import { resolveDescriptionSpanStyle, resolveDescriptionsColumns } from './descriptions.util';

@Directive({ selector: '[piDescriptionsExtra]' })
export class PiDescriptionsExtraDirective {}

@Component({
    selector: 'pi-descriptions',
    imports: [IconComponent],
    templateUrl: './descriptions.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-descriptions-host',
    },
})
export class PiDescriptionsComponent {
    /** Optional section heading rendered above the descriptions grid. */
    readonly title = input<string>('');
    /** Data-driven key-value items. Can be used alongside or instead of `<pi-descriptions-item>` children. */
    readonly items = input<readonly IPiDescriptionItem[]>([]);
    /** Enables bordered table-like cell styling with subtle label surfaces. */
    readonly bordered = input(false, { transform: booleanAttribute });
    /**
     * Responsive column count: pass a number (`1`–`6`) or breakpoint object
     * `{ xs?, sm?, md?, lg?, xl? }`.
     */
    readonly column = input<PiDescriptionsColumn>(DEFAULT_DESCRIPTIONS_COLUMNS);
    /** Layout direction for each label/value pair (`'horizontal'` or `'vertical'`). */
    readonly layout = input<PI_DESCRIPTIONS_LAYOUT>('horizontal');
    /** Padding and typography density variant (`'sm' | 'md' | 'lg'`). */
    readonly size = input<PiDescriptionsSize>(PI_DESCRIPTIONS_SIZE.MD);
    /** Appends a colon (`:`) after labels in borderless mode. */
    readonly colon = input(false, { transform: booleanAttribute });

    private readonly _extraSlot = contentChild(PiDescriptionsExtraDirective);

    protected readonly hasHeader = computed(
        () => this.title().length > 0 || Boolean(this._extraSlot())
    );
    protected readonly isVertical = computed(() => this.layout() === 'vertical');
    protected readonly resolvedColumns = computed(() =>
        resolveDescriptionsColumns(this.column())
    );

    protected readonly resolvedItems = computed(() =>
        this.items().map((item, index) => ({
            key: `${item.label}-${index}`,
            item,
            spanStyle: resolveDescriptionSpanStyle(item.span),
        }))
    );

    protected readonly gridClasses = computed(() => {
        const classes = [
            'pi-descriptions-grid',
            `pi-descriptions-grid--${this.size()}`,
        ];
        if (this.bordered()) classes.push('pi-descriptions-grid--bordered');
        if (this.isVertical()) classes.push('pi-descriptions-grid--vertical');
        if (this.colon() && !this.bordered()) classes.push('pi-descriptions-grid--colon');
        return classes.join(' ');
    });
}

export { PiDescriptionsComponent as PiDescriptions };
