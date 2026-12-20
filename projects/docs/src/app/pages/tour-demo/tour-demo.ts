import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { IPiTourStep, PiTour } from '@ng-pi/feedback/tour';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-tour-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, ButtonComponent, PiTour],
    templateUrl: './tour-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: 'block' },
})
export class TourDemoPageComponent {
    protected readonly tourOpen = signal(false);
    protected readonly currentStep = signal(0);
    protected readonly statusMessage = signal('Click "Start Tour" to begin the guided spotlight.');

    protected readonly steps: readonly IPiTourStep[] = [
        {
            target: '#tour-step-create',
            title: '1. Create Records',
            description: 'Trigger primary actions directly from the toolbar with zero-CDK focus management.',
            placement: 'bottom-start',
        },
        {
            target: '#tour-step-filter',
            title: '2. Filter & Slice Data',
            description: 'Combine virtual scrolling and roving keyboard navigation across large datasets.',
            placement: 'bottom',
        },
        {
            target: '#tour-step-publish',
            title: '3. Publish Changes',
            description: 'Use ArrowLeft/ArrowRight or Escape at any time to step through or close the tour.',
            placement: 'bottom-end',
        },
    ];

    protected startTour(): void {
        this.currentStep.set(0);
        this.tourOpen.set(true);
    }

    protected onTourFinished(): void {
        this.statusMessage.set('Tour completed!');
    }

    protected readonly basicCode = `<button pi-button variant="primary" (click)="startTour()">Start Tour</button>
<pi-tour
    [(open)]="tourOpen"
    [(current)]="currentStep"
    [steps]="steps"
    (finished)="onTourFinished()"
/>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'open', kind: 'model', type: 'boolean', defaultValue: 'false', description: 'Shows or hides the spotlight tour.' },
        { name: 'current', kind: 'model', type: 'number', defaultValue: '0', description: 'Zero-based index of the active step.' },
        { name: 'steps', kind: 'input', type: 'readonly IPiTourStep[]', defaultValue: '[]', description: 'Ordered spotlight steps with CSS selector or element targets.' },
        { name: 'mask', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Renders an SVG spotlight cutout over the page.' },
        { name: 'keyboard', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Enable ArrowLeft/ArrowRight navigation.' },
        { name: 'finished', kind: 'output', type: 'void', defaultValue: '—', description: 'Emitted when the user clicks Finish on the last step.' },
    ];
}
