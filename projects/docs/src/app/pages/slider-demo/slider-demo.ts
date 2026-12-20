import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { PiSlider, IPiSliderMark, PI_SLIDER_VALUE } from '@ng-pi/data-entry/slider';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-slider-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiSlider],
    templateUrl: './slider-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SliderDemoPageComponent {
    protected readonly volume = signal<PI_SLIDER_VALUE>(45);
    protected readonly priceRange = signal<PI_SLIDER_VALUE>([20, 75]);
    protected readonly audioLevel = signal<PI_SLIDER_VALUE>(60);
    protected readonly climateRange = signal<PI_SLIDER_VALUE>([18, 26]);
    protected readonly climateThumbIcons: readonly [string, string] = ['snowflake', 'flame'];
    protected readonly temperature = signal<PI_SLIDER_VALUE>(25);

    protected setVolume(val: number): void {
        this.volume.set(val);
    }

    protected readonly tempMarks: readonly IPiSliderMark[] = [
        { value: 0, label: '0°C' },
        { value: 25, label: '25°C' },
        { value: 50, label: '50°C' },
        { value: 100, label: '100°C' },
    ];

    protected readonly basicCode = `import { Component, signal } from '@angular/core';
import { PiSlider, PI_SLIDER_VALUE } from '@ng-pi/data-entry/slider';

@Component({
    selector: 'app-slider-demo',
    imports: [PiSlider],
    template: \`
        <pi-slider [(value)]="volume" [min]="0" [max]="100" />
        <pi-slider range [(value)]="priceRange" [min]="0" [max]="100" [step]="5" />
    \`,
})
export class SliderDemoComponent {
    readonly volume = signal<PI_SLIDER_VALUE>(45);
    readonly priceRange = signal<PI_SLIDER_VALUE>([20, 75]);
}`;

    protected readonly thumbIconCode = `import { Component, signal } from '@angular/core';
import { PiSlider, PI_SLIDER_VALUE } from '@ng-pi/data-entry/slider';

@Component({
    selector: 'app-slider-thumb-icon',
    imports: [PiSlider],
    template: \`
        <pi-slider [(value)]="audioLevel" [min]="0" [max]="100" thumbIcon="volume-2" />
        <pi-slider
            range
            [(value)]="climateRange"
            [min]="10"
            [max]="35"
            [thumbIcon]="['snowflake', 'flame']"
        />
    \`,
})
export class SliderThumbIconComponent {
    readonly audioLevel = signal<PI_SLIDER_VALUE>(60);
    readonly climateRange = signal<PI_SLIDER_VALUE>([18, 26]);
}`;

    protected readonly marksCode = `import { Component, signal } from '@angular/core';
import { PiSlider, IPiSliderMark, PI_SLIDER_VALUE } from '@ng-pi/data-entry/slider';

@Component({
    selector: 'app-slider-marks',
    imports: [PiSlider],
    template: \`<pi-slider [(value)]="temp" [marks]="marks" [step]="5" />\`,
})
export class SliderMarksComponent {
    readonly temp = signal<PI_SLIDER_VALUE>(25);
    readonly marks: readonly IPiSliderMark[] = [
        { value: 0, label: '0°C' },
        { value: 25, label: '25°C' },
        { value: 50, label: '50°C' },
        { value: 100, label: '100°C' },
    ];
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'value', kind: 'model', type: 'number | readonly [number, number]', defaultValue: '0', description: 'Two-way bound slider value or [start, end] range tuple (FormValueControl + CVA).' },
        { name: 'min', kind: 'input', type: 'number', defaultValue: '0', description: 'Minimum allowed numeric value.' },
        { name: 'max', kind: 'input', type: 'number', defaultValue: '100', description: 'Maximum allowed numeric value.' },
        { name: 'step', kind: 'input', type: 'number', defaultValue: '1', description: 'Increment step size for snapping and keyboard arrows.' },
        { name: 'range', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Enables dual-thumb [start, end] range selection.' },
        { name: 'marks', kind: 'input', type: 'readonly IPiSliderMark[]', defaultValue: '[]', description: 'Labeled tick marks rendered beneath the track.' },
        { name: 'thumbIcon', kind: 'input', type: 'string | readonly [string, string] | undefined', defaultValue: 'undefined', description: 'Icon name (or [startIcon, endIcon] tuple for range sliders) rendered inside the 24px slider handle.' },
        { name: '[piSliderThumb]', kind: 'input', type: 'TemplateRef<IPiSliderThumbContext>', defaultValue: '—', description: 'Optional template directive for custom thumb handle content.' },
        { name: 'showTooltip', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Displays value readout tooltip on thumb hover/focus.' },
        { name: 'status', kind: 'input', type: "'default' | 'error' | 'warning'", defaultValue: "'default'", description: 'Validation status color state.' },
        { name: 'disabled / invalid / required', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Form state and accessibility bindings.' },
    ];
}
