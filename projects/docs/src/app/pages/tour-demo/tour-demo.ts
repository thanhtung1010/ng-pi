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

    protected onTourClosed(): void {
        this.statusMessage.set('Tour dismissed.');
    }

    protected readonly basicCode = `import { Component, signal } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { IPiTourStep, PiTour } from '@ng-pi/feedback/tour';

@Component({
    selector: 'app-tour-basic',
    imports: [ButtonComponent, PiTour],
    template: \`
        <button pi-button variant="primary" (click)="startTour()">Start Tour</button>
        <pi-tour
            [(open)]="tourOpen"
            [(current)]="currentStep"
            [steps]="steps"
            (finished)="onTourFinished()"
            (closed)="onTourClosed()"
        />
    \`,
})
export class TourBasicComponent {
    readonly tourOpen = signal(false);
    readonly currentStep = signal(0);
    readonly statusMessage = signal('');
    readonly steps: readonly IPiTourStep[] = [
        { target: '#tour-step-create', title: '1. Create Records', description: 'Primary toolbar action.' },
        { target: '#tour-step-filter', title: '2. Filter Data', description: 'Slice large datasets.' },
        { target: '#tour-step-publish', title: '3. Publish', description: 'Ship your changes.' },
    ];

    startTour(): void {
        this.currentStep.set(0);
        this.tourOpen.set(true);
    }

    onTourFinished(): void {
        this.statusMessage.set('Tour completed!');
    }

    onTourClosed(): void {
        this.statusMessage.set('Tour dismissed.');
    }
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'open', kind: 'model', type: 'boolean', defaultValue: 'false', description: 'Shows or hides the spotlight tour.' },
        { name: 'current', kind: 'model', type: 'number', defaultValue: '0', description: 'Zero-based index of the active step.' },
        { name: 'steps', kind: 'input', type: 'readonly IPiTourStep[]', defaultValue: '[]', description: 'Ordered spotlight steps with selector, HTMLElement, ElementRef, or getter targets.' },
        { name: 'mask', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Renders an SVG spotlight cutout over the page.' },
        { name: 'closable', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Shows the close button and allows Escape key dismissal.' },
        { name: 'maskClosable', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Closes the tour when clicking outside the card or on the mask.' },
        { name: 'keyboard', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Enable ArrowLeft/ArrowRight navigation.' },
        { name: 'spotlightPadding', kind: 'input', type: 'number', defaultValue: '8', description: 'Padding in pixels around the highlighted target rect.' },
        { name: 'stepChange', kind: 'output', type: 'number', defaultValue: '—', description: 'Emitted with the new zero-based step index when navigating.' },
        { name: 'finished', kind: 'output', type: 'void', defaultValue: '—', description: 'Emitted when the user clicks Finish on the last step.' },
        { name: 'closed', kind: 'output', type: 'void', defaultValue: '—', description: 'Emitted when the tour is dismissed before finishing.' },
    ];
}
