import { IPiFocusTrap, IPiFocusTrapOptions } from './overlay.types';
import { getFocusableElements, isElementVisible } from './focus-trap.util';

/**
 * Creates an SSR-safe focus trap bound to a container element.
 * Traps Tab/Shift+Tab cycling, prevents focusin escape, and restores focus on deactivate().
 */
export function createFocusTrap(
    container: HTMLElement | null | undefined,
    restoreFocusElOrOptions?: HTMLElement | null | IPiFocusTrapOptions
): IPiFocusTrap {
    const options: IPiFocusTrapOptions =
        restoreFocusElOrOptions &&
        typeof restoreFocusElOrOptions === 'object' &&
        !('nodeType' in restoreFocusElOrOptions)
            ? restoreFocusElOrOptions
            : { restoreFocusEl: (restoreFocusElOrOptions as HTMLElement | null | undefined) ?? null };

    const isBrowser =
        typeof window !== 'undefined' &&
        typeof document !== 'undefined' &&
        Boolean(container);

    if (!isBrowser || !container) {
        return {
            activate: () => undefined,
            deactivate: () => undefined,
            focusFirst: () => false,
            isActive: () => false,
        };
    }

    const doc = options.document ?? container.ownerDocument ?? document;
    let active = false;
    let previousActive: HTMLElement | null = null;
    let addedTabIndex = false;

    const focusFirst = (): boolean => {
        if (!container.isConnected) return false;

        if (
            options.initialFocusEl &&
            container.contains(options.initialFocusEl) &&
            isElementVisible(options.initialFocusEl, doc)
        ) {
            options.initialFocusEl.focus({ preventScroll: true });
            return true;
        }

        const autoFocusEl = container.querySelector<HTMLElement>('[autofocus]:not([disabled])');
        if (
            autoFocusEl &&
            autoFocusEl.getAttribute('aria-disabled') !== 'true' &&
            isElementVisible(autoFocusEl, doc)
        ) {
            autoFocusEl.focus({ preventScroll: true });
            return true;
        }

        const focusables = getFocusableElements(container, doc);
        if (focusables.length > 0) {
            focusables[0].focus({ preventScroll: true });
            return true;
        }

        if (!container.hasAttribute('tabindex')) {
            container.setAttribute('tabindex', '-1');
            addedTabIndex = true;
        }
        container.focus({ preventScroll: true });
        return true;
    };

    const onKeyDown = (event: KeyboardEvent): void => {
        if (!active || event.key !== 'Tab') return;
        if (options.shouldTrap && !options.shouldTrap()) return;
        if (options.allowFocusWithin && options.allowFocusWithin(event.target)) {
            if (!container.contains(event.target as Node | null)) {
                return;
            }
        }

        const focusables = getFocusableElements(container, doc);
        if (focusables.length === 0) {
            event.preventDefault();
            if (!container.hasAttribute('tabindex')) {
                container.setAttribute('tabindex', '-1');
                addedTabIndex = true;
            }
            container.focus({ preventScroll: true });
            return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const current = doc.activeElement;

        if (event.shiftKey) {
            if (current === first || current === container || !container.contains(current)) {
                event.preventDefault();
                last.focus({ preventScroll: true });
            }
        } else if (current === last || !container.contains(current)) {
            event.preventDefault();
            first.focus({ preventScroll: true });
        }
    };

    const onFocusIn = (event: FocusEvent): void => {
        if (!active) return;
        if (options.shouldTrap && !options.shouldTrap()) return;
        const target = event.target as Node | null;
        if (target && container.contains(target)) return;
        if (options.allowFocusWithin && options.allowFocusWithin(event.target)) return;
        focusFirst();
    };

    const activate = (): void => {
        if (active) return;
        active = true;
        previousActive =
            options.restoreFocus !== false
                ? (options.restoreFocusEl ??
                  (doc.activeElement instanceof HTMLElement ? doc.activeElement : null))
                : null;

        doc.addEventListener('keydown', onKeyDown, true);
        doc.addEventListener('focusin', onFocusIn, true);

        if (options.autoFocus !== false) {
            queueMicrotask(() => {
                if (active) {
                    focusFirst();
                }
            });
        }
    };

    const deactivate = (): void => {
        if (!active) return;
        active = false;
        doc.removeEventListener('keydown', onKeyDown, true);
        doc.removeEventListener('focusin', onFocusIn, true);

        if (addedTabIndex) {
            container.removeAttribute('tabindex');
            addedTabIndex = false;
        }

        const restoreTarget =
            options.restoreFocus !== false ? (options.restoreFocusEl ?? previousActive) : null;
        previousActive = null;
        if (restoreTarget && restoreTarget.isConnected) {
            restoreTarget.focus({ preventScroll: true });
        }
    };

    return {
        activate,
        deactivate,
        focusFirst,
        isActive: () => active,
    };
}
