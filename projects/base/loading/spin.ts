import { NgTemplateOutlet } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    TemplateRef,
    booleanAttribute,
    computed,
    input,
} from '@angular/core';
import { IconComponent } from '@ng-pi/base/icon';
import { PI_LOADING_SIZE } from './loading.types';
import { SPIN_PIXEL_SIZES } from './spin.constant';

@Component({
    selector: 'pi-spin',
    imports: [IconComponent, NgTemplateOutlet],
    templateUrl: './spin.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[class]': 'hostClasses()',
    },
})
export class PiSpinComponent {
    readonly loading = input(true, { transform: booleanAttribute });
    readonly size = input<PI_LOADING_SIZE>('md');
    readonly tip = input<string>('');
    readonly defaultSrLabel = input<string>('Loading');
    readonly overlay = input(false, { transform: booleanAttribute });
    readonly icon = input<string | null>(null);
    readonly iconTemplate = input<TemplateRef<unknown> | null>(null);

    protected readonly hostClasses = computed(() =>
        this.overlay() ? 'pi-spin pi-spin--overlay' : 'pi-spin'
    );

    protected readonly spinnerSize = computed(() => SPIN_PIXEL_SIZES[this.size()]);
    protected readonly resolvedIcon = computed(() => this.icon() || 'loader-circle');
    protected readonly hasTip = computed(() => this.tip().length > 0);

    protected readonly showContent = computed(() => this.overlay() || !this.loading());

    protected readonly contentClasses = computed(() =>
        this.overlay() && this.loading()
            ? 'pi-spin-content pi-spin-content--loading'
            : 'pi-spin-content'
    );

    protected readonly indicatorClasses = computed(() =>
        this.overlay()
            ? 'pi-spin-indicator pi-spin-indicator--overlay'
            : 'pi-spin-indicator'
    );

    protected readonly indicatorEnterClass = computed(() =>
        this.overlay() ? 'pi-motion-fade-enter' : ''
    );

    protected readonly indicatorLeaveClass = computed(() =>
        this.overlay() ? 'pi-motion-fade-leave' : ''
    );
}
