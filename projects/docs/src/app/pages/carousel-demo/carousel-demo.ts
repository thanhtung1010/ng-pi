import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { PiCarousel, PiCarouselSlide } from '@ng-pi/data-display/carousel';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-carousel-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiCarousel, PiCarouselSlide],
    templateUrl: './carousel-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: 'block' },
})
export class CarouselDemoPageComponent {
    protected readonly activeSlide = signal(0);
    protected readonly fadeSlide = signal(0);

    protected readonly slides = [
        {
            title: 'Zero-CDK Architecture',
            subtitle: 'Native Popover API, ResizeObserver & Signals with minimal bundle footprint.',
            bgClass: 'bg-gradient-to-br from-purple-700 to-indigo-600',
        },
        {
            title: '4px Design Token System',
            subtitle: 'Every spacing, radius, and color maps directly to semantic --pi-* CSS variables.',
            bgClass: 'bg-gradient-to-br from-emerald-600 to-teal-700',
        },
        {
            title: 'SSR & Static Prerendering',
            subtitle: 'Full hydration safety with zero browser globals executed on the server.',
            bgClass: 'bg-gradient-to-br from-orange-600 to-rose-600',
        },
    ] as const;

    protected readonly basicCode = `import { Component, signal } from '@angular/core';
import { PiCarousel, PiCarouselSlide } from '@ng-pi/data-display/carousel';

@Component({
    selector: 'app-carousel-basic',
    imports: [PiCarousel, PiCarouselSlide],
    template: \`
        <pi-carousel [(activeIndex)]="activeSlide" autoplay [autoplaySpeed]="4000">
            @for (slide of slides; track slide.title) {
                <pi-carousel-slide>
                    <div class="flex h-48 flex-col justify-center px-12 text-white" [class]="slide.bgClass">
                        <h3 class="text-xl font-bold">{{ slide.title }}</h3>
                        <p class="text-sm opacity-90">{{ slide.subtitle }}</p>
                    </div>
                </pi-carousel-slide>
            }
        </pi-carousel>
    \`,
})
export class CarouselBasicComponent {
    readonly activeSlide = signal(0);
    readonly slides = [
        {
            title: 'Zero-CDK Architecture',
            subtitle: 'Native Popover API, ResizeObserver & Signals with minimal bundle footprint.',
            bgClass: 'bg-gradient-to-br from-purple-700 to-indigo-600',
        },
        {
            title: '4px Design Token System',
            subtitle: 'Every spacing, radius, and color maps directly to semantic --pi-* CSS variables.',
            bgClass: 'bg-gradient-to-br from-emerald-600 to-teal-700',
        },
        {
            title: 'SSR & Static Prerendering',
            subtitle: 'Full hydration safety with zero browser globals executed on the server.',
            bgClass: 'bg-gradient-to-br from-orange-600 to-rose-600',
        },
    ] as const;
}`;

    protected readonly fadeCode = `import { Component, signal } from '@angular/core';
import { PiCarousel, PiCarouselSlide } from '@ng-pi/data-display/carousel';

@Component({
    selector: 'app-carousel-fade',
    imports: [PiCarousel, PiCarouselSlide],
    template: \`
        <pi-carousel [(activeIndex)]="fadeSlide" effect="fade" dotPosition="top">
            @for (slide of slides; track slide.title) {
                <pi-carousel-slide>
                    <div class="flex h-40 items-center justify-center text-white" [class]="slide.bgClass">
                        <h3 class="text-lg font-semibold">{{ slide.title }}</h3>
                    </div>
                </pi-carousel-slide>
            }
        </pi-carousel>
    \`,
})
export class CarouselFadeComponent {
    readonly fadeSlide = signal(0);
    readonly slides = [
        { title: 'Slide One', bgClass: 'bg-gradient-to-br from-purple-700 to-indigo-600' },
        { title: 'Slide Two', bgClass: 'bg-gradient-to-br from-emerald-600 to-teal-700' },
    ] as const;
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'activeIndex', kind: 'model', type: 'number', defaultValue: '0', description: 'Active 0-based slide index.' },
        { name: 'effect', kind: 'input', type: "'slide' | 'fade'", defaultValue: "'slide'", description: 'Slide transition mode.' },
        { name: 'autoplay', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Automatically advances slides on the client.' },
        { name: 'autoplaySpeed', kind: 'input', type: 'number', defaultValue: '4000', description: 'Autoplay interval in milliseconds (min 1000).' },
        { name: 'pauseOnHover', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Pauses autoplay while hovered or focused.' },
        { name: 'arrows', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Shows previous/next navigation arrow buttons.' },
        { name: 'dots', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Shows clickable pill slide indicators.' },
        { name: 'dotPosition', kind: 'input', type: "'bottom' | 'top'", defaultValue: "'bottom'", description: 'Vertical position of dot indicators.' },
        { name: 'loop', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Wraps seamlessly from last slide back to first.' },
        { name: 'swipeable', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Enables horizontal pointer swipe gestures.' },
        { name: 'slideChange', kind: 'output', type: 'IPiCarouselChangeEvent', defaultValue: '—', description: 'Emitted with { from, to } whenever the active slide changes.' },
        { name: 'next / prev / goTo', kind: 'method', type: '(index?: number) => void', defaultValue: '—', description: 'Imperative slide navigation methods.' },
    ];
}
