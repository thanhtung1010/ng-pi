import { PI_FOCUSABLE_SELECTOR } from './focus-trap.constant';

export function isElementVisible(el: HTMLElement, ownerDoc: Document): boolean {
    if (!el.isConnected) return false;
    if (el.hasAttribute('hidden') || el.closest('[hidden], [inert]')) {
        return false;
    }

    const view = ownerDoc.defaultView;
    if (view && typeof view.getComputedStyle === 'function') {
        const selfStyle = view.getComputedStyle(el);
        if (
            selfStyle.display === 'none' ||
            selfStyle.visibility === 'hidden' ||
            selfStyle.visibility === 'collapse'
        ) {
            return false;
        }
        let ancestor = el.parentElement;
        while (ancestor && ancestor !== ownerDoc.documentElement) {
            if (view.getComputedStyle(ancestor).display === 'none') {
                return false;
            }
            ancestor = ancestor.parentElement;
        }
        return true;
    }

    return el.offsetParent !== null || el === ownerDoc.activeElement;
}

export function getFocusableElements(container: HTMLElement, doc?: Document): HTMLElement[] {
    const ownerDoc = doc ?? container.ownerDocument;
    if (!ownerDoc) return [];

    return Array.from(container.querySelectorAll<HTMLElement>(PI_FOCUSABLE_SELECTOR)).filter(
        (el) => {
            if (el.hasAttribute('disabled') || el.getAttribute('aria-disabled') === 'true') {
                return false;
            }
            return isElementVisible(el, ownerDoc);
        }
    );
}
