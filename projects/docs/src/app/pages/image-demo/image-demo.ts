import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { PiImage, PiImagePreviewGroup } from '@ng-pi/data-display/image';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

function makePosterSvg(title: string, subtitle: string, startColor: string, endColor: string): string {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
        <defs>
            <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="${startColor}"/>
                <stop offset="100%" stop-color="${endColor}"/>
            </linearGradient>
        </defs>
        <rect width="640" height="400" fill="url(#g)"/>
        <circle cx="510" cy="95" r="110" fill="white" fill-opacity="0.14"/>
        <circle cx="110" cy="340" r="140" fill="white" fill-opacity="0.1"/>
        <text x="48" y="210" fill="white" font-family="system-ui, sans-serif" font-size="38" font-weight="700">${title}</text>
        <text x="48" y="252" fill="white" fill-opacity="0.88" font-family="system-ui, sans-serif" font-size="20">${subtitle}</text>
    </svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

@Component({
    selector: 'docs-image-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiImage, PiImagePreviewGroup],
    templateUrl: './image-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: 'block' },
})
export class ImageDemoPageComponent {
    protected readonly heroPoster = makePosterSvg(
        '@ng-pi Design System',
        '4px Scale · Pure Native CSS Tokens',
        '#6622cc',
        '#2563eb'
    );

    protected readonly gallery = [
        {
            src: makePosterSvg('01 · Signal Primitives', 'Zoneless-safe OnPush architecture', '#6622cc', '#ec4899'),
            alt: 'Signal Primitives',
        },
        {
            src: makePosterSvg('02 · Zero-CDK Overlay', 'LIFO Escape & Top-Layer Popover API', '#059669', '#0d9488'),
            alt: 'Zero-CDK Overlay Engine',
        },
        {
            src: makePosterSvg('03 · Virtual Scroll', 'Smooth 60fps window slicing', '#ea580c', '#dc2626'),
            alt: 'Virtual Scroll Viewport',
        },
        {
            src: makePosterSvg('04 · Static Prerender', 'SEO & hydration ready out of the box', '#1d4ed8', '#6d28d9'),
            alt: 'Static Prerender Docs',
        },
    ] as const;

    protected readonly fallbackPoster = makePosterSvg(
        'Fallback Loaded',
        'Graceful recovery from broken source',
        '#374151',
        '#131a22'
    );

    protected readonly activeGalleryIndex = signal(0);

    protected readonly basicCode = `import { Component } from '@angular/core';
import { PiImage } from '@ng-pi/data-display/image';

@Component({
    selector: 'app-image-basic',
    imports: [PiImage],
    template: \`
        <pi-image
            [src]="heroPoster"
            alt="@ng-pi Design System"
            [width]="320"
            [height]="200"
            radius="lg"
        />
    \`,
})
export class ImageBasicComponent {
    readonly heroPoster = 'https://ng-pi.tfe.id.vn/og-cover.png';
}`;

    protected readonly galleryCode = `import { Component, signal } from '@angular/core';
import { PiImage, PiImagePreviewGroup } from '@ng-pi/data-display/image';

@Component({
    selector: 'app-image-gallery',
    imports: [PiImage, PiImagePreviewGroup],
    template: \`
        <pi-image-preview-group [(currentIndex)]="activeGalleryIndex">
            @for (item of gallery; track item.alt) {
                <pi-image [src]="item.src" [alt]="item.alt" [width]="180" [height]="112" />
            }
        </pi-image-preview-group>
    \`,
})
export class ImageGalleryComponent {
    readonly activeGalleryIndex = signal(0);
    readonly gallery = [
        { src: '/assets/slide-1.png', alt: 'Signal Primitives' },
        { src: '/assets/slide-2.png', alt: 'Zero-CDK Overlay Engine' },
        { src: '/assets/slide-3.png', alt: 'Virtual Scroll Viewport' },
    ] as const;
}`;

    protected readonly fallbackCode = `import { Component } from '@angular/core';
import { PiImage } from '@ng-pi/data-display/image';

@Component({
    selector: 'app-image-fallback',
    imports: [PiImage],
    template: \`
        <pi-image
            src="https://invalid.example.invalid/404.png"
            [fallback]="fallbackPoster"
            alt="Recovered via fallback"
            [width]="220"
            [height]="138"
        />
        <pi-image
            src="https://invalid.example.invalid/404.png"
            alt="Broken image placeholder"
            [width]="220"
            [height]="138"
            [preview]="false"
        />
    \`,
})
export class ImageFallbackComponent {
    readonly fallbackPoster = '/assets/fallback.png';
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'src', kind: 'input', type: 'string', defaultValue: "''", description: 'Image source URL or data URI.' },
        { name: 'alt', kind: 'input', type: 'string', defaultValue: "''", description: 'Accessible alt text and lightbox caption.' },
        { name: 'previewSrc', kind: 'input', type: 'string', defaultValue: "''", description: 'Optional high-resolution image URL used inside the lightbox.' },
        { name: 'fallback', kind: 'input', type: 'string', defaultValue: "''", description: 'Fallback image URL loaded automatically if src fails.' },
        { name: 'width / height', kind: 'input', type: 'string | number | null', defaultValue: 'null', description: 'Explicit dimensions (numbers convert to px).' },
        { name: 'fit', kind: 'input', type: "'cover' | 'contain' | 'fill' | 'none' | 'scale-down'", defaultValue: "'cover'", description: 'CSS object-fit mode.' },
        { name: 'radius', kind: 'input', type: "'none' | 'sm' | 'md' | 'lg' | 'full'", defaultValue: "'md'", description: 'Border radius token preset.' },
        { name: 'loading', kind: 'input', type: "'lazy' | 'eager'", defaultValue: "'lazy'", description: 'Native HTML image loading strategy.' },
        { name: 'preview', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Enables click/Enter lightbox preview with zoom, rotate, flip, and pan.' },
        { name: 'placeholder', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Shows animated shimmer placeholder until loaded.' },
        { name: 'loaded / errored', kind: 'output', type: 'Event', defaultValue: '—', description: 'Native image load and error notifications.' },
        { name: 'PiImagePreviewGroup.open', kind: 'model', type: 'boolean', defaultValue: 'false', description: 'Controls group lightbox visibility.' },
        { name: 'PiImagePreviewGroup.currentIndex', kind: 'model', type: 'number', defaultValue: '0', description: 'Active gallery slide index (0-based).' },
        { name: 'PiImagePreviewGroup.infinite', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Wraps previous/next gallery navigation seamlessly.' },
    ];
}
