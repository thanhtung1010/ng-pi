import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    input,
    numberAttribute,
} from '@angular/core';

@Component({
    selector: 'pi-statistic',
    templateUrl: './statistic.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-statistic-host',
    },
})
export class PiStatistic {
    readonly title = input<string>('');
    readonly value = input<string | number | null>(null);
    readonly prefix = input<string>('');
    readonly suffix = input<string>('');
    readonly precision = input<number | undefined, unknown>(undefined, {
        transform: (v: unknown) =>
            v === undefined || v === null || v === '' ? undefined : numberAttribute(v),
    });
    readonly groupSeparator = input<string>(',');
    readonly loading = input(false, { transform: booleanAttribute });

    protected readonly formattedValue = computed(() => {
        const val = this.value();
        if (val === null || val === undefined || val === '') return '—';
        if (typeof val === 'number' && Number.isFinite(val)) {
            const prec = this.precision();
            const fixed = prec !== undefined ? val.toFixed(Math.max(0, prec)) : String(val);
            const [intPart, decPart] = fixed.split('.');
            const sep = this.groupSeparator();
            const grouped = sep
                ? intPart.replace(/\B(?=(\d{3})+(?!\d))/g, sep)
                : intPart;
            return decPart !== undefined ? `${grouped}.${decPart}` : grouped;
        }
        return String(val);
    });
}
