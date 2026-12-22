import { AccordionGroup } from '@angular/aria/accordion';
import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    input,
    model,
} from '@angular/core';
import { IPiCollapseParent, PI_COLLAPSE_PARENT } from './collapse.constant';
import { PiCollapsePanel } from './collapse-panel';

@Component({
    selector: 'pi-collapse',
    template: `
        <div [class]="containerClasses()">
            <ng-content />
        </div>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    hostDirectives: [AccordionGroup],
    providers: [
        {
            provide: PI_COLLAPSE_PARENT,
            useExisting: PiCollapse,
        },
    ],
    host: {
        class: 'pi-collapse-host',
    },
})
export class PiCollapse implements IPiCollapseParent {
    readonly activeKeys = model<readonly string[]>([]);
    readonly accordion = input(false, { transform: booleanAttribute });
    readonly ghost = input(false, { transform: booleanAttribute });
    readonly animated = input(true, { transform: booleanAttribute });

    protected readonly containerClasses = computed(() =>
        this.ghost() ? 'pi-collapse pi-collapse--ghost' : 'pi-collapse'
    );

    togglePanel(key: string): void {
        const current = this.activeKeys();
        const exists = current.includes(key);
        if (this.accordion()) {
            this.activeKeys.set(exists ? [] : [key]);
            return;
        }
        this.activeKeys.set(
            exists ? current.filter((k) => k !== key) : [...current, key]
        );
    }

    setPanelOpen(key: string, open: boolean): void {
        const current = this.activeKeys();
        const exists = current.includes(key);
        if (open === exists) return;
        if (this.accordion()) {
            this.activeKeys.set(open ? [key] : []);
            return;
        }
        this.activeKeys.set(
            open ? [...current, key] : current.filter((k) => k !== key)
        );
    }
}
