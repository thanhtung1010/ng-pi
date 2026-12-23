import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-button-demo-page',
    imports: [TranslatePipe, DemoCardComponent, ApiTableComponent, ButtonComponent],
    templateUrl: './button-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonDemoPageComponent {
    private readonly _destroyRef = inject(DestroyRef);
    private _loadingTimer: ReturnType<typeof setTimeout> | null = null;

    protected readonly loading = signal(false);

    constructor() {
        this._destroyRef.onDestroy(() => {
            if (this._loadingTimer !== null) {
                clearTimeout(this._loadingTimer);
                this._loadingTimer = null;
            }
        });
    }
    protected readonly loadingLabel = computed(() =>
        this.loading() ? 'Saving...' : 'Click to Load'
    );

    protected readonly variantsCode = `import { Component } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';

@Component({
    selector: 'app-button-variants',
    standalone: true,
    imports: [ButtonComponent],
    template: \`
        <button pi-button variant="primary">Primary</button>
        <button pi-button variant="default">Default</button>
        <button pi-button variant="dashed">Dashed</button>
        <button pi-button variant="text">Text</button>
        <button pi-button variant="link">Link</button>
    \`,
})
export class ButtonVariantsComponent {}`;

    protected readonly sizesShapesCode = `import { Component } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';

@Component({
    selector: 'app-button-sizes',
    standalone: true,
    imports: [ButtonComponent],
    template: \`
        <button pi-button variant="primary" size="sm">Small (32px)</button>
        <button pi-button variant="primary" size="md">Medium (36px)</button>
        <button pi-button variant="primary" size="lg">Large (40px)</button>
        <button pi-button variant="primary" shape="round" icon="rocket">Launch</button>
        <button pi-button variant="default" shape="circle" icon="search" aria-label="Search"></button>
    \`,
})
export class ButtonSizesComponent {}`;

    protected readonly iconsLoadingCode = `import { Component, computed, signal } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';

@Component({
    selector: 'app-button-loading',
    standalone: true,
    imports: [ButtonComponent],
    template: \`
        <button pi-button variant="primary" icon="rocket">Start Icon</button>
        <button pi-button variant="default" icon="sparkles" iconPosition="end">End Icon</button>
        <button pi-button variant="primary" [loading]="loading()" (click)="onToggleLoading()">
            {{ loadingLabel() }}
        </button>
        <button pi-button variant="primary" danger>Danger</button>
        <button pi-button variant="default" danger>Danger Default</button>
        <button pi-button variant="primary" ghost>Ghost</button>
        <button pi-button variant="default" disabled>Disabled</button>
    \`,
})
export class ButtonLoadingComponent {
    protected readonly loading = signal(false);
    protected readonly loadingLabel = computed(() =>
        this.loading() ? 'Saving...' : 'Click to Load'
    );

    protected onToggleLoading(): void {
        this.loading.update((v) => !v);
    }
}`;

    protected readonly blockAnchorCode = `import { Component } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';

@Component({
    selector: 'app-button-block',
    standalone: true,
    imports: [ButtonComponent],
    template: \`
        <button pi-button variant="primary" size="lg" block>Block Primary Button (40px)</button>
        <a pi-button variant="link" href="https://angular.dev" target="_blank" rel="noopener noreferrer">
            External Link Button
        </a>
    \`,
})
export class ButtonBlockComponent {}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'variant',
            kind: 'input',
            type: "'primary' | 'default' | 'dashed' | 'text' | 'link'",
            defaultValue: "'default'",
            description: 'BASE.BUTTON.API.VARIANT',
        },
        {
            name: 'size',
            kind: 'input',
            type: "'sm' | 'md' | 'lg'",
            defaultValue: "'md'",
            description: 'BASE.BUTTON.API.SIZE',
        },
        {
            name: 'shape',
            kind: 'input',
            type: "'default' | 'circle' | 'round'",
            defaultValue: "'default'",
            description: 'BASE.BUTTON.API.SHAPE',
        },
        {
            name: 'danger',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'BASE.BUTTON.API.DANGER',
        },
        {
            name: 'ghost',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'BASE.BUTTON.API.GHOST',
        },
        {
            name: 'block',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'BASE.BUTTON.API.BLOCK',
        },
        {
            name: 'loading',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'BASE.BUTTON.API.LOADING',
        },
        {
            name: 'disabled',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'BASE.BUTTON.API.DISABLED',
        },
        {
            name: 'icon',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'Icon name passed to <pi-icon>.',
        },
        {
            name: 'iconPosition',
            kind: 'input',
            type: "'start' | 'end'",
            defaultValue: "'start'",
            description: 'Icon placement around button content.',
        },
    ];

    protected onToggleLoading(): void {
        if (this.loading()) return;
        this.loading.set(true);
        if (this._loadingTimer !== null) {
            clearTimeout(this._loadingTimer);
        }
        this._loadingTimer = setTimeout(() => {
            this._loadingTimer = null;
            this.loading.set(false);
        }, 1500);
    }
}
