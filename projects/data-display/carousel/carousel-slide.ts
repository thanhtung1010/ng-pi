import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

@Component({
    selector: 'pi-carousel-slide',
    templateUrl: './carousel-slide.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-carousel-slide',
        role: 'group',
        'aria-roledescription': 'slide',
        '[class.pi-carousel-slide--active]': 'active()',
        '[attr.aria-hidden]': 'ariaHidden()',
        '[attr.aria-label]': 'ariaLabel()',
    },
})
export class PiCarouselSlide {
    private readonly _active = signal(false);
    private readonly _ariaLabel = signal('');

    readonly active = this._active.asReadonly();
    readonly ariaLabel = this._ariaLabel.asReadonly();
    protected readonly ariaHidden = signal<'true' | null>('true');

    /** @internal */
    _syncState(isActive: boolean, index: number, total: number): void {
        this._active.set(isActive);
        this.ariaHidden.set(isActive ? null : 'true');
        this._ariaLabel.set(`Slide ${index + 1} of ${total}`);
    }
}
