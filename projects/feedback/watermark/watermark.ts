import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    PLATFORM_ID,
    booleanAttribute,
    computed,
    effect,
    inject,
    input,
    numberAttribute,
    signal,
    viewChild,
} from '@angular/core';
import { IPiWatermarkFont } from './watermark.types';

const DEFAULT_FONT_SIZE = 14;
const DEFAULT_FONT_FAMILY = 'Inter, -apple-system, BlinkMacSystemFont, sans-serif';
const DEFAULT_GAP: readonly [number, number] = [100, 100];

function escapeXml(raw: string): string {
    return raw
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function isSafeWatermarkImageUrl(raw: string): boolean {
    const trimmed = raw.replace(/[\u0000-\u001f\u007f]+/g, '').trim();
    if (!trimmed) return false;
    if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
    if (trimmed.startsWith('./') || trimmed.startsWith('../')) return true;
    if (/^data:image\/(png|jpeg|jpg|gif|webp|avif|svg\+xml);/i.test(trimmed)) return true;
    try {
        const parsed = new URL(trimmed);
        return (
            parsed.protocol === 'https:' ||
            parsed.protocol === 'http:' ||
            parsed.protocol === 'blob:'
        );
    } catch {
        return false;
    }
}

function toFiniteNumber(value: number, fallback: number): number {
    return Number.isFinite(value) ? value : fallback;
}

function buildTextSvgDataUri(options: {
    readonly lines: readonly string[];
    readonly width: number;
    readonly height: number;
    readonly gapX: number;
    readonly gapY: number;
    readonly rotate: number;
    readonly color: string;
    readonly opacity: number;
    readonly fontSize: number;
    readonly fontWeight: string | number;
    readonly fontFamily: string;
}): { readonly uri: string; readonly tileWidth: number; readonly tileHeight: number } {
    const safeWidth = toFiniteNumber(options.width, 120);
    const safeHeight = toFiniteNumber(options.height, 64);
    const safeGapX = toFiniteNumber(options.gapX, 100);
    const safeGapY = toFiniteNumber(options.gapY, 100);
    const safeRotate = toFiniteNumber(options.rotate, -22);
    const safeFontSize = Math.max(8, toFiniteNumber(options.fontSize, DEFAULT_FONT_SIZE));
    const safeOpacity = Math.max(0.02, Math.min(1, toFiniteNumber(options.opacity, 0.18)));
    const safeFontWeight = escapeXml(String(options.fontWeight));
    const cellW = Math.max(40, safeWidth) + Math.max(0, safeGapX);
    const cellH = Math.max(24, safeHeight) + Math.max(0, safeGapY);
    const tileWidth = cellW * 2;
    const tileHeight = cellH * 2;
    const lineHeight = Math.round(safeFontSize * 1.45);
    const totalTextHeight = options.lines.length * lineHeight;

    const renderGroup = (cx: number, cy: number): string => {
        const startY = cy - totalTextHeight / 2 + safeFontSize;
        const tspans = options.lines
            .map((line, idx) => {
                const y = startY + idx * lineHeight;
                return `<text x="${cx}" y="${y}" text-anchor="middle" fill="${escapeXml(options.color)}" fill-opacity="${safeOpacity}" font-size="${safeFontSize}" font-weight="${safeFontWeight}" font-family="${escapeXml(options.fontFamily)}">${escapeXml(line)}</text>`;
            })
            .join('');
        return `<g transform="rotate(${safeRotate} ${cx} ${cy})">${tspans}</g>`;
    };

    // Staggered dual-row placement matching enterprise watermark aesthetics
    const g1 = renderGroup(cellW / 2, cellH / 2);
    const g2 = renderGroup(cellW * 1.5, cellH * 1.5);

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${tileWidth}" height="${tileHeight}" viewBox="0 0 ${tileWidth} ${tileHeight}">${g1}${g2}</svg>`;
    return {
        uri: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
        tileWidth,
        tileHeight,
    };
}

@Component({
    selector: 'pi-watermark',
    templateUrl: './watermark.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-watermark-host',
    },
})
export class PiWatermark {
    private readonly _document = inject(DOCUMENT);
    private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    readonly content = input<string | readonly string[]>('');
    readonly image = input<string>('');
    readonly width = input(120, { transform: numberAttribute });
    readonly height = input(64, { transform: numberAttribute });
    readonly rotate = input(-22, { transform: numberAttribute });
    readonly zIndex = input(9, { transform: numberAttribute });
    readonly gap = input<readonly [number, number]>(DEFAULT_GAP);
    readonly offset = input<readonly [number, number] | null>(null);
    readonly font = input<IPiWatermarkFont>({});
    readonly opacity = input(0.18, { transform: numberAttribute });
    readonly antiTamper = input(true, { transform: booleanAttribute });

    protected readonly containerRef = viewChild<ElementRef<HTMLElement>>('containerRef');
    private readonly _themeTick = signal(0);

    private readonly _lines = computed<readonly string[]>(() => {
        const raw = this.content();
        if (Array.isArray(raw)) {
            return raw.filter((line) => line.length > 0);
        }
        return typeof raw === 'string' && raw.length > 0 ? [raw] : [];
    });

    constructor() {
        // Watch root data-theme changes so default --pi-text watermark color stays readable in dark mode
        effect((onCleanup) => {
            if (!this._isBrowser || typeof MutationObserver === 'undefined') return;
            const root = this._document.documentElement;
            const themeObserver = new MutationObserver(() => {
                this._themeTick.update((n) => n + 1);
            });
            themeObserver.observe(root, {
                attributes: true,
                attributeFilter: ['data-theme', 'class'],
            });
            onCleanup(() => themeObserver.disconnect());
        });

        // Mount & guard watermark overlay layer on client
        effect((onCleanup) => {
            if (!this._isBrowser) return;
            const container = this.containerRef()?.nativeElement;
            if (!container) return;

            this._themeTick();
            const lines = this._lines();
            const imgSrc = this.image();
            const width = this.width();
            const height = this.height();
            const rotate = this.rotate();
            const zIndex = this.zIndex();
            const [gapX, gapY] = this.gap();
            const offset = this.offset();
            const fontConfig = this.font();
            const opacity = Math.max(0.02, Math.min(1, this.opacity()));
            const guard = this.antiTamper();

            let overlayEl: HTMLDivElement | null = null;
            let observer: MutationObserver | null = null;
            let syncing = false;
            let disposed = false;

            const resolveColor = (): string => {
                if (fontConfig.color) return fontConfig.color;
                const win = this._document.defaultView;
                const tokenColor = win
                    ?.getComputedStyle(this._document.documentElement)
                    .getPropertyValue('--pi-text')
                    .trim();
                return tokenColor || '#131a22';
            };

            const mountLayer = (backgroundImage: string, tileWidth: number, tileHeight: number): void => {
                if (disposed) return;
                syncing = true;
                if (overlayEl && overlayEl.parentElement === container) {
                    overlayEl.remove();
                }

                const el = this._document.createElement('div');
                el.className = 'pi-watermark-layer';
                el.setAttribute('aria-hidden', 'true');
                el.style.zIndex = String(zIndex);
                el.style.backgroundImage = `url("${backgroundImage}")`;
                el.style.backgroundSize = `${tileWidth}px ${tileHeight}px`;
                el.style.backgroundRepeat = 'repeat';
                if (offset) {
                    el.style.backgroundPosition = `${offset[0]}px ${offset[1]}px`;
                }
                container.appendChild(el);
                overlayEl = el;
                syncing = false;
            };

            let currentUri = '';
            let currentTileW = 0;
            let currentTileH = 0;

            const applySvgText = (): void => {
                if (lines.length === 0) return;
                const result = buildTextSvgDataUri({
                    lines,
                    width,
                    height,
                    gapX,
                    gapY,
                    rotate,
                    color: resolveColor(),
                    opacity,
                    fontSize: fontConfig.fontSize ?? DEFAULT_FONT_SIZE,
                    fontWeight: fontConfig.fontWeight ?? 500,
                    fontFamily: fontConfig.fontFamily ?? DEFAULT_FONT_FAMILY,
                });
                currentUri = result.uri;
                currentTileW = result.tileWidth;
                currentTileH = result.tileHeight;
                mountLayer(currentUri, currentTileW, currentTileH);
            };

            if (imgSrc && isSafeWatermarkImageUrl(imgSrc)) {
                const canvas = this._document.createElement('canvas');
                const ctx = canvas.getContext?.('2d');
                if (ctx) {
                    const img = new Image();
                    img.crossOrigin = 'anonymous';
                    img.onload = () => {
                        if (disposed) return;
                        const dpr = this._document.defaultView?.devicePixelRatio || 1;
                        const cellW = Math.max(40, width) + Math.max(0, gapX);
                        const cellH = Math.max(24, height) + Math.max(0, gapY);
                        currentTileW = cellW * 2;
                        currentTileH = cellH * 2;
                        canvas.width = currentTileW * dpr;
                        canvas.height = currentTileH * dpr;
                        ctx.scale(dpr, dpr);
                        ctx.globalAlpha = opacity;

                        const drawAt = (cx: number, cy: number): void => {
                            ctx.save();
                            ctx.translate(cx, cy);
                            ctx.rotate((rotate * Math.PI) / 180);
                            ctx.drawImage(img, -width / 2, -height / 2, width, height);
                            ctx.restore();
                        };

                        drawAt(cellW / 2, cellH / 2);
                        drawAt(cellW * 1.5, cellH * 1.5);
                        currentUri = canvas.toDataURL();
                        mountLayer(currentUri, currentTileW, currentTileH);
                    };
                    img.onerror = () => applySvgText();
                    img.src = imgSrc;
                } else {
                    applySvgText();
                }
            } else {
                applySvgText();
            }

            if (guard && typeof MutationObserver !== 'undefined') {
                observer = new MutationObserver((mutations) => {
                    if (syncing || disposed || !currentUri) return;
                    const tampered = mutations.some((m) => {
                        if (m.type === 'childList') {
                            return Array.from(m.removedNodes).includes(overlayEl as Node);
                        }
                        if (m.type === 'attributes' && m.target === overlayEl) {
                            return true;
                        }
                        return false;
                    });
                    if (tampered) {
                        mountLayer(currentUri, currentTileW, currentTileH);
                    }
                });
                observer.observe(container, {
                    childList: true,
                    subtree: true,
                    attributes: true,
                    attributeFilter: ['style', 'class', 'hidden'],
                });
            }

            onCleanup(() => {
                disposed = true;
                observer?.disconnect();
                overlayEl?.remove();
                overlayEl = null;
            });
        });
    }
}
