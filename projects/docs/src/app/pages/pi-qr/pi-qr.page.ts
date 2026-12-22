import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    computed,
    inject,
    signal,
    viewChild,
} from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import {
    PI_QR_ERROR_LEVEL,
    PI_QR_STATUS,
    PiQrComponent,
    encodeQrMatrix,
} from '@ng-pi/data-display/qr';
import { IPiSegmentedOption, PiSegmented } from '@ng-pi/data-display/segmented';
import { PiColorPicker } from '@ng-pi/data-entry/color-picker';
import { InputComponent } from '@ng-pi/data-entry/input';
import { PiSlider } from '@ng-pi/data-entry/slider';
import { PiSwitch } from '@ng-pi/data-entry/switch';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-pi-qr-page',
    imports: [
        DemoCardComponent,
        ApiTableComponent,
        ButtonComponent,
        InputComponent,
        PiSlider,
        PiSegmented,
        PiColorPicker,
        PiSwitch,
        PiQrComponent,
    ],
    templateUrl: './pi-qr.page.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block',
    },
})
export class PiQrPageComponent {
    private readonly _destroyRef = inject(DestroyRef);
    private _refreshTimer: ReturnType<typeof setTimeout> | null = null;

    protected readonly liveQrRef = viewChild<PiQrComponent>('liveQrRef');

    protected readonly qrValue = signal('https://pi.tfe.id.vn/pi-qr');
    protected readonly qrSize = signal<number>(192);
    protected readonly errorLevel = signal<PI_QR_ERROR_LEVEL>('M');
    protected readonly useCustomColors = signal(false);
    protected readonly fgColor = signal('#6622cc');
    protected readonly bgColor = signal('#ffffff');
    protected readonly showCenterIcon = signal(true);
    protected readonly bordered = signal(true);

    protected readonly expiredDemoStatus = signal<PI_QR_STATUS>('expired');
    protected readonly refreshCount = signal(0);

    protected readonly errorLevelOptions: readonly IPiSegmentedOption[] = [
        { value: 'L', label: 'L (7%)' },
        { value: 'M', label: 'M (15%)' },
        { value: 'Q', label: 'Q (25%)' },
        { value: 'H', label: 'H (30%)' },
    ];

    protected readonly resolvedFgColor = computed(() =>
        this.useCustomColors() ? this.fgColor() : 'var(--pi-color-text)'
    );

    protected readonly resolvedBgColor = computed(() =>
        this.useCustomColors() ? this.bgColor() : 'var(--pi-color-bg-elevated)'
    );

    protected readonly resolvedCenterIcon = computed(() =>
        this.showCenterIcon() ? '/logo.svg' : undefined
    );

    protected readonly matrixMeta = computed(() => {
        const effectiveLevel: PI_QR_ERROR_LEVEL = this.resolvedCenterIcon()
            ? 'H'
            : this.errorLevel();
        const m = encodeQrMatrix(this.qrValue(), effectiveLevel);
        return {
            version: m.version,
            grid: `${m.size}×${m.size}`,
            mode: m.mode,
            effectiveLevel,
        };
    });

    constructor() {
        this._destroyRef.onDestroy(() => {
            if (this._refreshTimer !== null) {
                clearTimeout(this._refreshTimer);
                this._refreshTimer = null;
            }
        });
    }

    protected onSizeSliderChange(val: number | readonly [number, number]): void {
        const next = Array.isArray(val) ? val[0] : val;
        this.qrSize.set(next);
    }

    protected onErrorLevelChange(val: string): void {
        if (val === 'L' || val === 'M' || val === 'Q' || val === 'H') {
            this.errorLevel.set(val);
        }
    }

    protected onDownloadSvg(): void {
        this.liveQrRef()?.download('pi-qr', 'svg');
    }

    protected onDownloadPng(): void {
        this.liveQrRef()?.download('pi-qr', 'png');
    }

    protected onRefreshExpired(): void {
        this.refreshCount.update((c) => c + 1);
        this.expiredDemoStatus.set('loading');
        if (this._refreshTimer !== null) {
            clearTimeout(this._refreshTimer);
        }
        this._refreshTimer = setTimeout(() => {
            this.expiredDemoStatus.set('active');
            this._refreshTimer = null;
        }, 700);
    }

    protected onResetExpired(): void {
        this.expiredDemoStatus.set('expired');
    }

    protected readonly generatorCode = `import { Component, signal, viewChild } from '@angular/core';
import { PiQrComponent } from '@ng-pi/data-display/qr';

@Component({
    imports: [PiQrComponent],
    template: \`
        <pi-qr
            #qrRef
            [value]="url()"
            [size]="192"
            errorLevel="M"
            icon="/logo.svg"
            [bordered]="true"
        />
    \`,
})
export class QrExampleComponent {
    readonly qrRef = viewChild<PiQrComponent>('qrRef');
    readonly url = signal('https://pi.tfe.id.vn/pi-qr');

    exportPng(): void {
        this.qrRef()?.download('pi-qr', 'png');
    }
}`;

    protected readonly statusCode = `import { Component, signal } from '@angular/core';
import { PI_QR_STATUS, PiQrComponent } from '@ng-pi/data-display/qr';

@Component({
    selector: 'app-qr-status',
    imports: [PiQrComponent],
    template: \`
        <pi-qr value="https://pi.tfe.id.vn" status="active" />
        <pi-qr value="https://pi.tfe.id.vn" status="loading" />
        <pi-qr
            value="https://pi.tfe.id.vn"
            [status]="expiredStatus()"
            (refresh)="onRefresh()"
        />
        <pi-qr value="https://pi.tfe.id.vn" status="scanned" />
        <pi-qr value="https://pi.tfe.id.vn" icon="sparkles" />
    \`,
})
export class QrStatusComponent {
    readonly expiredStatus = signal<PI_QR_STATUS>('expired');

    onRefresh(): void {
        this.expiredStatus.set('loading');
        setTimeout(() => this.expiredStatus.set('active'), 700);
    }
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'value', kind: 'input', type: 'string (required)', defaultValue: '—', description: 'Text, URL, or payload encoded into the QR matrix.' },
        { name: 'size', kind: 'input', type: 'number', defaultValue: '160', description: 'Rendered SVG width and height in pixels.' },
        { name: 'errorLevel', kind: 'input', type: "'L' | 'M' | 'Q' | 'H'", defaultValue: "'M'", description: 'Reed-Solomon error correction level (auto-upgraded to H when icon is set).' },
        { name: 'color', kind: 'input', type: 'string', defaultValue: "'var(--pi-color-text)'", description: 'Foreground module fill color or CSS custom property.' },
        { name: 'bgColor', kind: 'input', type: 'string', defaultValue: "'var(--pi-color-bg-elevated)'", description: 'Background quiet-zone fill color or CSS custom property.' },
        { name: 'icon', kind: 'input', type: 'string | undefined', defaultValue: 'undefined', description: 'Centered @ng-pi/base/icon name or image URL / data URI.' },
        { name: 'iconSize', kind: 'input', type: 'number', defaultValue: '36', description: 'Center icon size in pixels (clamped safely to keep QR scannable).' },
        { name: 'bordered', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Renders card border, padding, and subtle elevation.' },
        { name: 'status', kind: 'input', type: "'active' | 'expired' | 'loading' | 'scanned'", defaultValue: "'active'", description: 'Interactive overlay state for live auth/payment QR flows.' },
        { name: 'refresh', kind: 'output', type: 'void', defaultValue: '—', description: 'Emitted when the user clicks the Refresh button in expired status.' },
        { name: 'download(filename?, format?)', kind: 'method', type: "(filename?: string, format?: 'svg' | 'png') => void", defaultValue: "('pi-qr', 'png')", description: 'Browser-guarded export to crisp SVG or 2× PNG image.' },
    ];
}
