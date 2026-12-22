import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    PLATFORM_ID,
    booleanAttribute,
    computed,
    inject,
    input,
    numberAttribute,
    output,
    viewChild,
} from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { IconComponent } from '@ng-pi/base/icon';
import { PiSpinComponent } from '@ng-pi/base/loading';
import { buildQrSvgPath, encodeQrMatrix } from './qr-encoder';
import {
    IPiQrMatrix,
    PI_QR_DOWNLOAD_FORMAT,
    PI_QR_ERROR_LEVEL,
    PI_QR_STATUS,
} from './qr.types';

const QUIET_ZONE_MODULES = 2;

function escapeXmlAttr(raw: string): string {
    return raw
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

function isImageUrl(src: string): boolean {
    const cleaned = src.replace(/[\u0000-\u001f\u007f]+/g, '').trim();
    if (!cleaned) return false;
    const lower = cleaned.toLowerCase();
    if (lower.startsWith('javascript:') || lower.startsWith('vbscript:')) {
        return false;
    }
    if (lower.startsWith('data:')) {
        return /^data:image\/(png|jpeg|jpg|gif|webp|avif|svg\+xml);/i.test(cleaned);
    }
    return (
        lower.startsWith('http://') ||
        lower.startsWith('https://') ||
        lower.startsWith('blob:') ||
        (cleaned.startsWith('/') && !cleaned.startsWith('//')) ||
        cleaned.startsWith('./') ||
        cleaned.startsWith('../') ||
        /\.(svg|png|jpe?g|webp|gif|avif)(\?.*)?$/i.test(cleaned)
    );
}

@Component({
    selector: 'pi-qr',
    imports: [IconComponent, PiSpinComponent, ButtonComponent],
    templateUrl: './qr.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-qr-host',
    },
})
export class PiQrComponent {
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _document = inject(DOCUMENT);
    private readonly _hostRef = inject(ElementRef<HTMLElement>);

    readonly value = input.required<string>();
    readonly size = input(160, { transform: numberAttribute });
    readonly errorLevel = input<PI_QR_ERROR_LEVEL>('M');
    readonly color = input<string>('var(--pi-color-text)');
    readonly bgColor = input<string>('var(--pi-color-bg-elevated)');
    readonly icon = input<string | undefined>(undefined);
    readonly iconSize = input(36, { transform: numberAttribute });
    readonly bordered = input(true, { transform: booleanAttribute });
    readonly status = input<PI_QR_STATUS>('active');
    readonly expiredText = input<string>('QR code expired');
    readonly refreshText = input<string>('Refresh');
    readonly scannedText = input<string>('Scanned');
    readonly ariaLabel = input<string>('QR Code');

    readonly refresh = output<void>();

    protected readonly svgRef = viewChild<ElementRef<SVGSVGElement>>('svgRef');

    readonly effectiveErrorLevel = computed<PI_QR_ERROR_LEVEL>(() => {
        const hasIcon = Boolean(this.icon()?.trim());
        return hasIcon ? 'H' : this.errorLevel();
    });

    readonly matrix = computed<IPiQrMatrix>(() =>
        encodeQrMatrix(this.value(), this.effectiveErrorLevel())
    );

    protected readonly safeSize = computed(() => Math.max(64, this.size()));
    protected readonly safeIconSize = computed(() =>
        Math.max(16, Math.min(this.iconSize(), Math.round(this.safeSize() * 0.34)))
    );

    protected readonly viewBoxSize = computed(
        () => this.matrix().size + QUIET_ZONE_MODULES * 2
    );

    protected readonly viewBox = computed(() => {
        const vb = this.viewBoxSize();
        return `0 0 ${vb} ${vb}`;
    });

    protected readonly qrPath = computed(() =>
        buildQrSvgPath(this.matrix(), QUIET_ZONE_MODULES)
    );

    protected readonly trimmedIcon = computed(() => this.icon()?.trim() ?? '');
    protected readonly hasIcon = computed(() => this.trimmedIcon().length > 0);
    protected readonly isImageIcon = computed(() => {
        const ic = this.trimmedIcon();
        return ic.length > 0 && isImageUrl(ic);
    });
    protected readonly iconBadgeSize = computed(() => this.safeIconSize() + 8);
    protected readonly hasOverlay = computed(() => this.status() !== PI_QR_STATUS.ACTIVE);

    protected readonly rootClasses = computed(() => {
        const classes = ['pi-qr'];
        if (this.bordered()) classes.push('pi-qr--bordered');
        if (this.hasOverlay()) classes.push(`pi-qr--${this.status()}`);
        return classes.join(' ');
    });

    protected onRefresh(): void {
        this.refresh.emit();
    }

    download(filename = 'pi-qr', format: PI_QR_DOWNLOAD_FORMAT = 'png'): void {
        if (!isPlatformBrowser(this._platformId)) return;

        const cleanName =
            filename
                .replace(/\.(svg|png)$/i, '')
                .replace(/[\u0000-\u001f\u007f\\/]+/g, '_')
                .trim() || 'pi-qr';
        const svgMarkup = this._buildStandaloneSvgMarkup();

        if (format === 'svg') {
            const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
            this._triggerDownload(blob, `${cleanName}.svg`);
            return;
        }

        const pixelSize = Math.max(256, this.safeSize() * 2);
        const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(svgBlob);
        const img = new Image();

        img.onload = () => {
            const canvas = this._document.createElement('canvas');
            canvas.width = pixelSize;
            canvas.height = pixelSize;
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.imageSmoothingEnabled = false;
                ctx.drawImage(img, 0, 0, pixelSize, pixelSize);
                canvas.toBlob((pngBlob) => {
                    if (pngBlob) {
                        this._triggerDownload(pngBlob, `${cleanName}.png`);
                    }
                    URL.revokeObjectURL(url);
                }, 'image/png');
            } else {
                URL.revokeObjectURL(url);
            }
        };

        img.onerror = () => {
            URL.revokeObjectURL(url);
        };

        img.src = url;
    }

    private _resolveCssColor(raw: string, fallback: string): string {
        if (!isPlatformBrowser(this._platformId)) return fallback;
        const win = this._document.defaultView;
        const hostEl = this._hostRef.nativeElement;
        if (!win || !hostEl) return fallback;

        const probe = this._document.createElement('span');
        probe.style.color = raw;
        probe.style.display = 'none';
        hostEl.appendChild(probe);
        const resolved = win.getComputedStyle(probe).color || fallback;
        probe.remove();
        return resolved;
    }

    private _buildStandaloneSvgMarkup(): string {
        const vb = this.viewBoxSize();
        const px = this.safeSize();
        const fg = this._resolveCssColor(this.color(), '#131a22');
        const bg = this._resolveCssColor(this.bgColor(), '#ffffff');
        const pathData = this.qrPath();

        return [
            `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 ${vb} ${vb}" shape-rendering="crispEdges">`,
            `<rect width="${vb}" height="${vb}" fill="${escapeXmlAttr(bg)}"/>`,
            `<path d="${escapeXmlAttr(pathData)}" fill="${escapeXmlAttr(fg)}"/>`,
            `</svg>`,
        ].join('');
    }

    private _triggerDownload(blob: Blob, fullName: string): void {
        const url = URL.createObjectURL(blob);
        const anchor = this._document.createElement('a');
        anchor.href = url;
        anchor.download = fullName;
        this._document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
}

export { PiQrComponent as PiQr };
