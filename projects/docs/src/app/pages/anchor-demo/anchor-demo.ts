import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { IPiAnchorItem, PiAnchor } from '@pi/navigation/anchor';
import { PiSwitch } from '@pi/data-entry/switch';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-anchor-demo-page',
    imports: [TranslatePipe, DemoCardComponent, ApiTableComponent, PiAnchor, PiSwitch],
    templateUrl: './anchor-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnchorDemoPageComponent {
    protected readonly activeKey = signal('install');
    protected readonly animated = signal(true);
    protected readonly lineVariantKey = signal('install');
    protected readonly pillVariantKey = signal('install');
    protected readonly dotVariantKey = signal('install');
    protected readonly horizontalLineKey = signal('overview');
    protected readonly horizontalPillKey = signal('overview');

    protected readonly items: readonly IPiAnchorItem[] = [
        { key: 'overview', title: 'Overview', href: '#overview' },
        {
            key: 'install',
            title: 'Installation',
            href: '#install',
            children: [
                { key: 'npm', title: 'NPM Package', href: '#npm' },
                { key: 'tailwind', title: 'Tailwind v4 Setup', href: '#tailwind' },
            ],
        },
        { key: 'api', title: 'API Reference', href: '#api' },
    ];

    protected readonly horizontalItems: readonly IPiAnchorItem[] = [
        { key: 'overview', title: 'Overview', href: '#overview' },
        { key: 'features', title: 'Features', href: '#features' },
        { key: 'pricing', title: 'Pricing', href: '#pricing' },
        { key: 'changelog', title: 'Changelog', href: '#changelog' },
        { key: 'api', title: 'API Reference', href: '#api' },
    ];

    protected readonly code = `<pi-anchor [items]="items" [(activeKey)]="activeKey" [animated]="animated()" />`;

    protected readonly variantCode = `<pi-anchor [items]="items" [(activeKey)]="lineKey" variant="line" />
<pi-anchor [items]="items" [(activeKey)]="pillKey" variant="pill" />
<pi-anchor [items]="items" [(activeKey)]="dotKey" variant="dot" />`;

    protected readonly horizontalCode = `<pi-anchor [items]="horizontalItems" [(activeKey)]="lineKey" direction="horizontal" variant="line" />
<pi-anchor [items]="horizontalItems" [(activeKey)]="pillKey" direction="horizontal" variant="pill" />`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'items', kind: 'input', type: 'readonly IPiAnchorItem[]', defaultValue: '[]', description: 'NAV_DEMO.ANCHOR.API.ITEMS' },
        { name: 'activeKey', kind: 'model', type: 'string', defaultValue: "''", description: 'NAV_DEMO.ANCHOR.API.ACTIVE_KEY' },
        { name: 'offsetTop', kind: 'input', type: 'number', defaultValue: '80', description: 'NAV_DEMO.ANCHOR.API.OFFSET_TOP' },
        { name: 'direction', kind: 'input', type: "'vertical' | 'horizontal'", defaultValue: "'vertical'", description: 'NAV_DEMO.ANCHOR.API.DIRECTION' },
        { name: 'variant', kind: 'input', type: "'line' | 'pill' | 'dot'", defaultValue: "'line'", description: 'NAV_DEMO.ANCHOR.API.VARIANT' },
        { name: 'animated', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'NAV_DEMO.ANCHOR.API.ANIMATED' },
    ];
}
