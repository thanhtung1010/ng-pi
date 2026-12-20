import { TestBed } from '@angular/core/testing';
import { PiTreeSelect } from './tree-select';

describe('PiTreeSelect', () => {
    it('should create', () => {
        const fixture = TestBed.createComponent(PiTreeSelect);
        fixture.detectChanges();
        expect(fixture.componentInstance).toBeTruthy();
    });

    it('should display selected node title', () => {
        const fixture = TestBed.createComponent(PiTreeSelect);
        fixture.componentRef.setInput('nodes', [
            { key: 'eng', title: 'Engineering', children: [{ key: 'fe', title: 'Frontend' }] },
        ]);
        fixture.componentInstance.writeValue('fe');
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('Frontend');
    });
});
