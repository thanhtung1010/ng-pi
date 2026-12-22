import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { PI_COLOR_FORMAT, PiColorPicker } from '@ng-pi/data-entry/color-picker';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-color-picker-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiColorPicker],
    templateUrl: './color-picker-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: 'block' },
})
export class ColorPickerDemoPageComponent {
    protected readonly brandColor = signal('#6622cc');
    protected readonly format = signal<PI_COLOR_FORMAT>('hex');
    protected readonly accentColor = signal('rgb(16, 185, 129)');

    protected readonly basicCode = `import { Component, signal } from '@angular/core';
import { PI_COLOR_FORMAT, PiColorPicker } from '@ng-pi/data-entry/color-picker';

@Component({
    selector: 'app-color-picker-basic',
    imports: [PiColorPicker],
    template: \`
        <pi-color-picker
            [(value)]="brandColor"
            [(format)]="format"
            clearable
        />
    \`,
})
export class ColorPickerBasicComponent {
    readonly brandColor = signal('#6622cc');
    readonly format = signal<PI_COLOR_FORMAT>('hex');
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'value', kind: 'model', type: 'string', defaultValue: "'#6622cc'", description: 'Formatted color string in HEX, RGB, or HSV (FormValueControl + CVA).' },
        { name: 'format', kind: 'model', type: "'hex' | 'rgb' | 'hsv'", defaultValue: "'hex'", description: 'Active color notation.' },
        { name: 'presets', kind: 'input', type: 'readonly string[]', defaultValue: 'DEFAULT_PI_COLOR_PRESETS', description: 'Quick swatch colors shown in the popover.' },
        { name: 'showText', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Display color string next to the trigger swatch.' },
        { name: 'clearable', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Show clear button on the trigger.' },
        { name: 'size', kind: 'input', type: "'sm' | 'md' | 'lg'", defaultValue: "'md'", description: 'Control height size token.' },
        { name: 'status', kind: 'input', type: "'default' | 'error' | 'warning'", defaultValue: "'default'", description: 'Validation status styling.' },
        { name: 'disabled', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Disable user interaction.' },
        { name: 'placeholder', kind: 'input', type: 'string', defaultValue: "'Pick a color'", description: 'Placeholder text displayed when the value is cleared.' },
        { name: 'colorChange', kind: 'output', type: 'string', defaultValue: '—', description: 'Emitted when color value updates.' },
    ];
}
