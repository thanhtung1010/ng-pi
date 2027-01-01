import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PI_MOTION_CLASS, PI_MOTION_TOKEN } from './motion.constant';

const WORKSPACE_ROOT = resolve(process.cwd());

const INTERACTIVE_AND_OVERLAY_STYLESHEETS: readonly string[] = [
    'projects/base/styles/components/button.css',
    'projects/base/styles/components/loading.css',
    'projects/navigation/styles/components/dropdown.css',
    'projects/navigation/styles/components/menu.css',
    'projects/navigation/styles/components/context-menu.css',
    'projects/navigation/styles/components/tabs.css',
    'projects/data-entry/styles/components/select.css',
    'projects/data-entry/styles/components/cascader.css',
    'projects/data-entry/styles/components/tree-select.css',
    'projects/data-entry/styles/components/autocomplete.css',
    'projects/data-entry/styles/components/date-picker.css',
    'projects/data-entry/styles/components/date-range-picker.css',
    'projects/data-entry/styles/components/time-picker.css',
    'projects/data-entry/styles/components/color-picker.css',
    'projects/data-entry/styles/components/steps.css',
    'projects/data-entry/styles/components/input.css',
    'projects/data-entry/styles/components/checkbox.css',
    'projects/data-entry/styles/components/radio.css',
    'projects/data-entry/styles/components/switch.css',
    'projects/data-entry/styles/components/slider.css',
    'projects/data-display/styles/components/popover.css',
    'projects/data-display/styles/components/tooltip.css',
    'projects/data-display/styles/components/collapse.css',
    'projects/data-display/styles/components/segmented.css',
    'projects/feedback/styles/components/modal.css',
    'projects/feedback/styles/components/drawer.css',
    'projects/feedback/styles/components/alert.css',
    'projects/feedback/styles/components/message.css',
    'projects/feedback/styles/components/notification.css',
    'projects/feedback/styles/components/progress.css',
    'projects/command/styles/command.css',
    'projects/tour/styles/tour.css',
    'projects/geo/styles/components/country-select.css',
    'projects/geo/styles/components/nationality-select.css',
    'projects/geo/styles/components/phone-input.css',
    'projects/geo/styles/components/address.css',
    'projects/geo/styles/components/vn-address-converter.css',
];

const OVERLAY_AND_FEEDBACK_TEMPLATES: readonly {
    readonly path: string;
    readonly expectedMotionPattern: RegExp;
}[] = [
    { path: 'projects/data-entry/select/select.html', expectedMotionPattern: /pi-unroll-down-enter/ },
    { path: 'projects/data-entry/cascader/cascader.html', expectedMotionPattern: /pi-unroll-down-enter/ },
    { path: 'projects/data-entry/tree-select/tree-select.html', expectedMotionPattern: /pi-unroll-down-enter/ },
    { path: 'projects/data-entry/autocomplete/autocomplete.html', expectedMotionPattern: /pi-unroll-down-enter/ },
    { path: 'projects/data-entry/date-picker/date-picker.html', expectedMotionPattern: /pi-unroll-down-enter/ },
    { path: 'projects/data-entry/time-picker/time-picker.html', expectedMotionPattern: /pi-unroll-down-enter/ },
    { path: 'projects/data-entry/color-picker/color-picker.html', expectedMotionPattern: /pi-unroll-down-enter/ },
    { path: 'projects/navigation/dropdown/dropdown.ts', expectedMotionPattern: /pi-unroll-down-enter/ },
    { path: 'projects/navigation/context-menu/context-menu.html', expectedMotionPattern: /pi-unroll-down-enter/ },
    { path: 'projects/data-display/popover/popover.ts', expectedMotionPattern: /pi-unroll-down-enter/ },
    { path: 'projects/data-display/tooltip/tooltip.ts', expectedMotionPattern: /pi-unroll-down-enter/ },
    { path: 'projects/feedback/modal/modal.html', expectedMotionPattern: /pi-modal-zoom-enter/ },
    { path: 'projects/feedback/drawer/drawer.ts', expectedMotionPattern: /pi-drawer-right-enter/ },
    { path: 'projects/feedback/alert/alert.html', expectedMotionPattern: /pi-motion-alert-enter/ },
    { path: 'projects/feedback/message/message-container.ts', expectedMotionPattern: /pi-message-enter/ },
    { path: 'projects/feedback/notification/notification-container.ts', expectedMotionPattern: /pi-notification-enter/ },
    { path: 'projects/command/src/command.html', expectedMotionPattern: /pi-motion-dialog-enter/ },
    { path: 'projects/tour/src/tour.html', expectedMotionPattern: /pi-modal-zoom-enter/ },
    { path: 'projects/geo/country-select/country-select.html', expectedMotionPattern: /pi-unroll-down-enter/ },
    { path: 'projects/geo/nationality-select/nationality-select.html', expectedMotionPattern: /pi-unroll-down-enter/ },
    { path: 'projects/geo/phone-input/phone-input.html', expectedMotionPattern: /pi-unroll-down-enter/ },
];

describe('@ng-pi/base motion foundation structural invariants', () => {
    it('defines all required motion tokens, keyframes, classes, and prefers-reduced-motion rules in motion.css', () => {
        const motionCssPath = resolve(WORKSPACE_ROOT, 'projects/base/styles/motion.css');
        expect(existsSync(motionCssPath)).toBe(true);
        const motionCss = readFileSync(motionCssPath, 'utf8');

        for (const token of Object.values(PI_MOTION_TOKEN)) {
            expect(motionCss).toContain(token);
        }

        expect(motionCss).toContain('120ms');
        expect(motionCss).toContain('200ms');
        expect(motionCss).toContain('280ms');

        for (const cls of Object.values(PI_MOTION_CLASS)) {
            expect(motionCss).toContain(`.${cls}`);
        }

        expect(motionCss).toContain('@media (prefers-reduced-motion: reduce)');
    });

    it('imports motion.css from theme.css and exports it in @ng-pi/base package.json', () => {
        const themeCss = readFileSync(
            resolve(WORKSPACE_ROOT, 'projects/base/styles/theme.css'),
            'utf8',
        );
        expect(themeCss).toMatch(/^@import\s+["']\.\/motion\.css["'];/);

        const pkg = JSON.parse(
            readFileSync(resolve(WORKSPACE_ROOT, 'projects/base/package.json'), 'utf8'),
        ) as { exports: Record<string, unknown> };
        expect(pkg.exports['./motion.css']).toBeDefined();
        expect(pkg.exports['./styles/motion.css']).toBeDefined();
    });

    it('verifies every interactive and overlay component stylesheet references --pi-duration tokens without raw ms transitions', () => {
        const missingDuration: string[] = [];
        const rawTransitions: string[] = [];

        for (const relPath of INTERACTIVE_AND_OVERLAY_STYLESHEETS) {
            const absPath = resolve(WORKSPACE_ROOT, relPath);
            expect(existsSync(absPath)).toBe(true);
            const css = readFileSync(absPath, 'utf8');

            if (!css.includes('--pi-duration')) {
                missingDuration.push(relPath);
            }

            const transitionDecls =
                css.match(/(?:transition(?:-duration|-timing-function)?)\s*:[^;]+;/g) ?? [];
            for (const decl of transitionDecls) {
                const normalized = decl.replace(/\s+/g, ' ');
                if (/(?<!\d\.)\b(?:[1-9]\d*(?:\.\d+)?(?:ms|s))\b|cubic-bezier\(/.test(normalized)) {
                    rawTransitions.push(`${relPath}: ${normalized}`);
                }
            }
        }

        expect(missingDuration).toEqual([]);
        expect(rawTransitions).toEqual([]);
    });

    it('verifies overlay and feedback component templates reference shared @ng-pi/base motion classes', () => {
        for (const entry of OVERLAY_AND_FEEDBACK_TEMPLATES) {
            const absPath = resolve(WORKSPACE_ROOT, entry.path);
            expect(existsSync(absPath)).toBe(true);
            const source = readFileSync(absPath, 'utf8');
            expect(source).toMatch(entry.expectedMotionPattern);
        }
    });
});
