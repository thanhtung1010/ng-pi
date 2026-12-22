import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IconComponent } from '@ng-pi/base/icon';
import { PiCalculator } from '@ng-pi/calculator';
import { PiDocsCodeBlock } from '../../shared/code-block/docs-code-block';

@Component({
    selector: 'docs-pi-calculator-page',
    imports: [IconComponent, PiCalculator, PiDocsCodeBlock],
    templateUrl: './pi-calculator.page.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block',
    },
})
export class PiCalculatorPageComponent {
    protected readonly installSnippet = `npm install -E @ng-pi/base @ng-pi/data-entry @ng-pi/data-display @ng-pi/feedback @ng-pi/calculator`;

    protected readonly usageSnippet = `import { Component } from '@angular/core';
import { PiCalculator } from '@ng-pi/calculator';

@Component({
    selector: 'app-pi-demo',
    imports: [PiCalculator],
    template: \`<pi-calculator [initialDecimals]="100" />\`,
})
export class PiDemoComponent {}`;
}
