import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiLoadingBarComponent } from './loading-bar';
import { PiSkeletonComponent } from './skeleton';
import { PiSpinComponent } from './spin';

@Component({
    imports: [PiSpinComponent],
    template: `
        <pi-spin overlay [loading]="loading()" tip="Syncing...">
            <div class="projected-card">Workspace Summary</div>
        </pi-spin>
    `,
})
class SpinOverlayHostComponent {
    readonly loading = signal(true);
}

describe('pi/loading components', () => {
    it('should create PiSpinComponent', async () => {
        await TestBed.configureTestingModule({
            imports: [PiSpinComponent],
        }).compileComponents();

        const fixture: ComponentFixture<PiSpinComponent> = TestBed.createComponent(PiSpinComponent);
        fixture.detectChanges();
        expect(fixture.componentInstance).toBeTruthy();
    });

    it('should project content inside overlay spin and toggle indicator cleanly', async () => {
        await TestBed.configureTestingModule({
            imports: [SpinOverlayHostComponent],
        }).compileComponents();

        const fixture = TestBed.createComponent(SpinOverlayHostComponent);
        fixture.detectChanges();

        const contentEl = fixture.nativeElement.querySelector('.pi-spin-content') as HTMLElement;
        expect(contentEl.textContent).toContain('Workspace Summary');
        expect(contentEl.classList.contains('pi-spin-content--loading')).toBe(true);
        expect(fixture.nativeElement.querySelector('.pi-spin-indicator--overlay')).toBeTruthy();

        fixture.componentInstance.loading.set(false);
        fixture.detectChanges();

        expect(contentEl.textContent).toContain('Workspace Summary');
        expect(contentEl.classList.contains('pi-spin-content--loading')).toBe(false);
        expect(fixture.nativeElement.querySelector('.pi-spin-indicator--overlay')).toBeFalsy();
    });

    it('should create PiSkeletonComponent', async () => {
        await TestBed.configureTestingModule({
            imports: [PiSkeletonComponent],
        }).compileComponents();

        const fixture: ComponentFixture<PiSkeletonComponent> =
            TestBed.createComponent(PiSkeletonComponent);
        fixture.detectChanges();
        expect(fixture.componentInstance).toBeTruthy();
    });

    it('should create PiLoadingBarComponent', async () => {
        await TestBed.configureTestingModule({
            imports: [PiLoadingBarComponent],
        }).compileComponents();

        const fixture: ComponentFixture<PiLoadingBarComponent> =
            TestBed.createComponent(PiLoadingBarComponent);
        fixture.detectChanges();
        expect(fixture.componentInstance).toBeTruthy();
    });
});
