import { IOverlayVirtualRect } from '@ng-pi/base/overlay';
import { MIRROR_STYLE_PROPS } from './mention.constant';

export interface IActiveMentionMatch {
    readonly prefix: string;
    readonly query: string;
    readonly startIndex: number;
    readonly endIndex: number;
}

export function detectMentionTrigger(
    text: string,
    caret: number,
    prefixes: readonly string[]
): IActiveMentionMatch | null {
    const before = text.slice(0, caret);
    let best: IActiveMentionMatch | null = null;

    for (const prefix of prefixes) {
        if (!prefix) continue;
        const idx = before.lastIndexOf(prefix);
        if (idx === -1) continue;
        const prevChar = idx > 0 ? before[idx - 1] : ' ';
        if (idx > 0 && !/\s/.test(prevChar)) continue;
        const query = before.slice(idx + prefix.length);
        if (/\s/.test(query)) continue;
        if (!best || idx > best.startIndex) {
            best = {
                prefix,
                query,
                startIndex: idx,
                endIndex: caret,
            };
        }
    }

    return best;
}

export function getCaretViewportRect(
    el: HTMLTextAreaElement | HTMLInputElement,
    caretIndex: number,
    doc: Document
): IOverlayVirtualRect {
    const fallbackRect = el.getBoundingClientRect();
    const fallback: IOverlayVirtualRect = {
        top: fallbackRect.top,
        left: fallbackRect.left,
        right: fallbackRect.right,
        bottom: fallbackRect.bottom,
        width: fallbackRect.width,
        height: fallbackRect.height,
    };

    const win = doc.defaultView;
    if (!win || typeof win.getComputedStyle !== 'function' || !doc.body) {
        return fallback;
    }

    try {
        const computed = win.getComputedStyle(el);
        const mirror = doc.createElement('div');
        const style = mirror.style;

        style.position = 'fixed';
        style.top = '-9999px';
        style.left = '-9999px';
        style.visibility = 'hidden';
        style.pointerEvents = 'none';
        style.whiteSpace = el.tagName === 'TEXTAREA' ? 'pre-wrap' : 'pre';
        style.wordWrap = el.tagName === 'TEXTAREA' ? 'break-word' : 'normal';

        for (const prop of MIRROR_STYLE_PROPS) {
            const value = computed.getPropertyValue(
                prop.replace(/[A-Z]/g, (ch) => `-${ch.toLowerCase()}`)
            );
            if (value) {
                style.setProperty(
                    prop.replace(/[A-Z]/g, (ch) => `-${ch.toLowerCase()}`),
                    value
                );
            }
        }

        const safeCaret = Math.max(0, Math.min(caretIndex, el.value.length));
        mirror.textContent = el.value.slice(0, safeCaret);

        const marker = doc.createElement('span');
        marker.textContent = el.value.slice(safeCaret, safeCaret + 1) || '\u200b';
        mirror.appendChild(marker);

        doc.body.appendChild(mirror);
        const lineHeight = Number.parseFloat(computed.lineHeight) || Number.parseFloat(computed.fontSize) * 1.4 || 20;
        const borderTop = Number.parseFloat(computed.borderTopWidth) || 0;
        const borderLeft = Number.parseFloat(computed.borderLeftWidth) || 0;

        const top = fallbackRect.top + marker.offsetTop - el.scrollTop + borderTop;
        const left = fallbackRect.left + marker.offsetLeft - el.scrollLeft + borderLeft;
        doc.body.removeChild(mirror);

        if (!Number.isFinite(top) || !Number.isFinite(left)) {
            return fallback;
        }

        return {
            top,
            left,
            right: left,
            bottom: top + lineHeight,
            width: 0,
            height: lineHeight,
        };
    } catch {
        return fallback;
    }
}
