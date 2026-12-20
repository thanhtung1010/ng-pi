import { IPiHsvColor, IPiRgbColor } from './color-picker.types';

export function clamp(val: number, min: number, max: number): number {
    if (Number.isNaN(val)) return min;
    return Math.max(min, Math.min(max, val));
}

export function hexToRgb(hex: string): IPiRgbColor | null {
    const clean = hex.trim().replace(/^#/, '');
    if (clean.length === 3 && /^[0-9a-fA-F]{3}$/.test(clean)) {
        return {
            r: Number.parseInt(clean[0] + clean[0], 16),
            g: Number.parseInt(clean[1] + clean[1], 16),
            b: Number.parseInt(clean[2] + clean[2], 16),
        };
    }
    if (clean.length === 6 && /^[0-9a-fA-F]{6}$/.test(clean)) {
        return {
            r: Number.parseInt(clean.slice(0, 2), 16),
            g: Number.parseInt(clean.slice(2, 4), 16),
            b: Number.parseInt(clean.slice(4, 6), 16),
        };
    }
    return null;
}

export function rgbToHex({ r, g, b }: IPiRgbColor): string {
    const toHex = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function rgbToHsv({ r, g, b }: IPiRgbColor): IPiHsvColor {
    const rn = clamp(r, 0, 255) / 255;
    const gn = clamp(g, 0, 255) / 255;
    const bn = clamp(b, 0, 255) / 255;

    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    const delta = max - min;

    let h = 0;
    if (delta !== 0) {
        if (max === rn) {
            h = 60 * (((gn - bn) / delta) % 6);
        } else if (max === gn) {
            h = 60 * ((bn - rn) / delta + 2);
        } else {
            h = 60 * ((rn - gn) / delta + 4);
        }
    }
    if (h < 0) h += 360;

    const s = max === 0 ? 0 : (delta / max) * 100;
    const v = max * 100;

    return {
        h: Math.round(h) % 360,
        s: Math.round(s),
        v: Math.round(v),
    };
}

export function hsvToRgb({ h, s, v }: IPiHsvColor): IPiRgbColor {
    const safeH = Number.isFinite(h) ? h : 0;
    const hh = ((safeH % 360) + 360) % 360;
    const sn = clamp(s, 0, 100) / 100;
    const vn = clamp(v, 0, 100) / 100;

    const c = vn * sn;
    const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
    const m = vn - c;

    let rp = 0;
    let gp = 0;
    let bp = 0;
    if (hh < 60) {
        [rp, gp, bp] = [c, x, 0];
    } else if (hh < 120) {
        [rp, gp, bp] = [x, c, 0];
    } else if (hh < 180) {
        [rp, gp, bp] = [0, c, x];
    } else if (hh < 240) {
        [rp, gp, bp] = [0, x, c];
    } else if (hh < 300) {
        [rp, gp, bp] = [x, 0, c];
    } else {
        [rp, gp, bp] = [c, 0, x];
    }

    return {
        r: Math.round((rp + m) * 255),
        g: Math.round((gp + m) * 255),
        b: Math.round((bp + m) * 255),
    };
}

export function parseHsvString(raw: string): IPiHsvColor | null {
    const trimmed = raw.trim();
    const hsvMatch = trimmed.match(/^hsv\(\s*(-?\d+)\s*,\s*(\d+)%?\s*,\s*(\d+)%?\s*\)$/i);
    if (!hsvMatch) return null;
    const rawH = Number(hsvMatch[1]);
    const h = rawH === 360 ? 360 : ((rawH % 360) + 360) % 360;
    return {
        h,
        s: clamp(Number(hsvMatch[2]), 0, 100),
        v: clamp(Number(hsvMatch[3]), 0, 100),
    };
}

export function parseColorString(raw: string): IPiRgbColor | null {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    if (trimmed.startsWith('#') || /^[0-9a-fA-F]{3,6}$/.test(trimmed)) {
        return hexToRgb(trimmed);
    }
    const rgbMatch = trimmed.match(/^rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/i);
    if (rgbMatch) {
        return {
            r: clamp(Number(rgbMatch[1]), 0, 255),
            g: clamp(Number(rgbMatch[2]), 0, 255),
            b: clamp(Number(rgbMatch[3]), 0, 255),
        };
    }
    const rgbaMatch = trimmed.match(
        /^rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*(?:\d+(?:\.\d+)?|\.\d+)%?\s*\)$/i
    );
    if (rgbaMatch) {
        return {
            r: clamp(Number(rgbaMatch[1]), 0, 255),
            g: clamp(Number(rgbaMatch[2]), 0, 255),
            b: clamp(Number(rgbaMatch[3]), 0, 255),
        };
    }
    const hsv = parseHsvString(trimmed);
    if (hsv) {
        return hsvToRgb(hsv);
    }
    return null;
}

export function formatColor(rgb: IPiRgbColor, hsv: IPiHsvColor, format: 'hex' | 'rgb' | 'hsv'): string {
    if (format === 'rgb') {
        return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
    }
    if (format === 'hsv') {
        return `hsv(${Math.round(hsv.h)}, ${Math.round(hsv.s)}%, ${Math.round(hsv.v)}%)`;
    }
    return rgbToHex(rgb);
}
