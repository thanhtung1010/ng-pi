import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { IconComponent } from '@ng-pi/base/icon';
import {
    PiLoadingBarComponent,
    PiSkeletonAvatar,
    PiSkeletonButton,
    PiSkeletonComponent,
    PiSkeletonInput,
    PiSpinComponent,
} from '@ng-pi/base/loading';
import { PiSwitch } from '@ng-pi/data-entry/switch';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-loading-demo-page',
    imports: [
        TranslatePipe,
        DemoCardComponent,
        ApiTableComponent,
        PiSpinComponent,
        PiSkeletonComponent,
        PiLoadingBarComponent,
        PiSkeletonAvatar,
        PiSkeletonButton,
        PiSkeletonInput,
        ButtonComponent,
        IconComponent,
        PiSwitch,
    ],
    templateUrl: './loading-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoadingDemoPageComponent {
    protected readonly overlaySpinning = signal(true);
    protected readonly skeletonLoading = signal(true);
    protected readonly skeletonActive = signal(true);
    protected readonly barLoading = signal(true);

    protected readonly spinCode = `import { Component, signal } from '@angular/core';
import { PiSpin } from '@ng-pi/base/loading';

@Component({
    selector: 'app-spin-example',
    standalone: true,
    imports: [PiSpin],
    template: \`
        <pi-spin size="sm" />
        <pi-spin size="md" />
        <pi-spin size="lg" icon="refresh-cw" />

        <pi-spin overlay [loading]="overlaySpinning()" tip="Syncing workspace...">
            <div class="min-h-35 p-6">Wrapped content</div>
        </pi-spin>
    \`,
})
export class SpinExampleComponent {
    protected readonly overlaySpinning = signal(true);
}`;

    protected readonly skeletonCode = `import { Component, signal } from '@angular/core';
import { PiSkeleton, PiSkeletonAvatar, PiSkeletonButton, PiSkeletonInput } from '@ng-pi/base/loading';

@Component({
    selector: 'app-skeleton-example',
    standalone: true,
    imports: [PiSkeleton, PiSkeletonAvatar, PiSkeletonButton, PiSkeletonInput],
    template: \`
        <pi-skeleton [loading]="skeletonLoading()" [active]="skeletonActive()" avatar [rows]="3">
            <div>Loaded profile content!</div>
        </pi-skeleton>
        <pi-skeleton-avatar size="md" [active]="skeletonActive()" />
        <pi-skeleton-button size="md" [active]="skeletonActive()" />
        <pi-skeleton-input size="lg" [active]="skeletonActive()" />
    \`,
})
export class SkeletonExampleComponent {
    protected readonly skeletonLoading = signal(true);
    protected readonly skeletonActive = signal(true);
}`;

    protected readonly barCode = `import { Component, signal } from '@angular/core';
import { PiLoadingBar } from '@ng-pi/base/loading';

@Component({
    selector: 'app-loading-bar-example',
    standalone: true,
    imports: [PiLoadingBar],
    template: \`<pi-loading-bar [loading]="barLoading()" tip="Connecting to edge cluster..." />\`,
})
export class LoadingBarExampleComponent {
    protected readonly barLoading = signal(true);
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'pi-spin: loading / overlay', kind: 'input', type: 'boolean / boolean', defaultValue: 'true / false', description: 'BASE.LOADING.API.SPIN_LOADING' },
        { name: 'pi-spin: size / tip', kind: 'input', type: "'sm' | 'md' | 'lg' / string", defaultValue: "'md' / ''", description: 'BASE.LOADING.API.SPIN_SIZE' },
        { name: 'pi-spin: icon / iconTemplate', kind: 'input', type: 'string | null / TemplateRef | null', defaultValue: 'null', description: 'BASE.LOADING.API.SPIN_ICON' },
        { name: 'pi-skeleton: loading / active', kind: 'input', type: 'boolean / boolean', defaultValue: 'true / false', description: 'BASE.LOADING.API.SKELETON_LOADING' },
        { name: 'pi-skeleton: rows / avatar / title', kind: 'input', type: 'number / boolean / boolean', defaultValue: '3 / false / true', description: 'BASE.LOADING.API.SKELETON_ROWS' },
        { name: 'pi-loading-bar: loading / size / tip', kind: 'input', type: "boolean / 'sm' | 'md' | 'lg' / string", defaultValue: "true / 'md' / ''", description: 'BASE.LOADING.API.BAR' },
    ];
}
