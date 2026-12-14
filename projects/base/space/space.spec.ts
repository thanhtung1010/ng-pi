import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SpaceComponent, SpaceItemDirective } from './space';
import { SpaceCompactComponent } from './space-compact';

@Component({
    imports: [SpaceComponent, SpaceItemDirective],
    template: `
        <pi-space size="md" split="|">
            <span *piSpaceItem>Profile</span>
            <span *piSpaceItem>Security</span>
            <span *piSpaceItem>Billing</span>
        </pi-space>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
class TestSpaceSplitHostComponent {}

describe('SpaceComponent', () => {
    let fixture: ComponentFixture<SpaceComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [SpaceComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(SpaceComponent);
    });

    it('should create', () => {
        fixture.detectChanges();
        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.nativeElement.className).toContain('pi-space');
        expect(fixture.nativeElement.className).toContain('pi-space--gap-sm');
    });

    it('should switch layout classes for vertical direction, custom numeric size, and wrap', () => {
        fixture.componentRef.setInput('direction', 'vertical');
        fixture.componentRef.setInput('size', 20);
        fixture.componentRef.setInput('align', 'end');
        fixture.componentRef.setInput('wrap', true);
        fixture.detectChanges();

        const host = fixture.nativeElement as HTMLElement;
        expect(host.className).toContain('pi-space');
        expect(host.className).toContain('pi-space--vertical');
        expect(host.className).toContain('pi-space--align-end');
        expect(host.className).toContain('pi-space--wrap');
        expect(host.style.gap).toBe('20px');
    });

    it('should render split separators between piSpaceItem siblings', async () => {
        const hostFixture = TestBed.createComponent(TestSpaceSplitHostComponent);
        hostFixture.detectChanges();

        const spaceEl = hostFixture.nativeElement.querySelector('pi-space') as HTMLElement;
        expect(spaceEl.textContent).toContain('Profile');
        expect(spaceEl.textContent).toContain('Security');
        expect(spaceEl.textContent).toContain('Billing');
        expect(spaceEl.querySelectorAll('[aria-hidden="true"]').length).toBe(2);
    });
});

describe('SpaceCompactComponent', () => {
    let fixture: ComponentFixture<SpaceCompactComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [SpaceCompactComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(SpaceCompactComponent);
    });

    it('should create', () => {
        fixture.detectChanges();
        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.nativeElement.className).toContain('pi-space-compact');
    });

    it('should expand to full width when block is true', () => {
        fixture.componentRef.setInput('block', true);
        fixture.detectChanges();

        expect(fixture.nativeElement.className).toContain('pi-space-compact--block');
    });
});
