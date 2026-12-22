import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    input,
} from '@angular/core';
import {
    ALIGN_CLASSES,
    GAP_PRESET_CLASSES,
    JUSTIFY_CLASSES,
} from './flex.constant';
import {
    PI_FLEX_ALIGN,
    PI_FLEX_GAP,
    PI_FLEX_GAP_PRESET,
    PI_FLEX_JUSTIFY,
    PI_FLEX_WRAP,
} from './flex.types';
import { transformGap, transformWrap } from './flex.util';

@Component({
    selector: 'pi-flex',
    templateUrl: './flex.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[class]': 'hostClasses()',
        '[style.gap]': 'customGapStyle()',
    },
})
export class FlexComponent {
    readonly vertical = input(false, { transform: booleanAttribute });
    readonly reverse = input(false, { transform: booleanAttribute });
    readonly justify = input<PI_FLEX_JUSTIFY>('start');
    readonly align = input<PI_FLEX_ALIGN>('stretch');
    readonly gap = input<PI_FLEX_GAP, unknown>('md', { transform: transformGap });
    readonly wrap = input<PI_FLEX_WRAP, unknown>(false, { transform: transformWrap });

    protected readonly customGapStyle = computed<string | null>(() => {
        const gap = this.gap();
        return typeof gap === 'number' ? `${gap}px` : null;
    });

    protected readonly hostClasses = computed(() => {
        const vertical = this.vertical();
        const reverse = this.reverse();
        const directionClass = vertical
            ? reverse
                ? 'pi-flex--col-reverse'
                : 'pi-flex--col'
            : reverse
              ? 'pi-flex--row-reverse'
              : 'pi-flex--row';

        const wrap = this.wrap();
        const wrapClass =
            wrap === true || wrap === 'wrap'
                ? 'pi-flex--wrap'
                : wrap === 'wrap-reverse'
                  ? 'pi-flex--wrap-reverse'
                  : 'pi-flex--nowrap';

        const gap = this.gap();
        const gapClass = typeof gap === 'string' ? GAP_PRESET_CLASSES[gap] : '';

        return [
            'pi-flex',
            directionClass,
            JUSTIFY_CLASSES[this.justify()],
            ALIGN_CLASSES[this.align()],
            wrapClass,
            gapClass,
        ]
            .filter(Boolean)
            .join(' ');
    });
}
