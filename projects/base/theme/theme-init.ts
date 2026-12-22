import { PiThemeDensity, PiThemeMode, PiThemePreset } from './theme.types';

export const DEFAULT_PI_THEME_STORAGE_KEY = 'pi-theme';
export const DEFAULT_PI_THEME_PRESET_STORAGE_KEY = 'pi-theme-preset';
export const DEFAULT_PI_THEME_DENSITY_STORAGE_KEY = 'pi-theme-density';

export interface IPiThemeInitScriptOptions {
    readonly storageKey?: string;
    readonly presetStorageKey?: string;
    readonly densityStorageKey?: string;
    readonly defaultMode?: PiThemeMode;
    readonly defaultPreset?: PiThemePreset;
    readonly defaultDensity?: PiThemeDensity;
    readonly nonce?: string;
}

/**
 * Generates a zero-dependency, synchronous inline `<script>` string that applies
 * persisted theme mode, preset, density, and `colorScheme` on `<html>` before
 * First Paint to prevent light/dark and preset FOUC during SSR cold reloads.
 *
 * Also sets a transient `data-pi-no-transition` attribute removed on the next
 * animation frame so initial paint never animates across the page.
 */
export function getPiThemeInitScript(options: IPiThemeInitScriptOptions = {}): string {
    const storageKey = JSON.stringify(options.storageKey ?? DEFAULT_PI_THEME_STORAGE_KEY);
    const presetKey = JSON.stringify(
        options.presetStorageKey ?? DEFAULT_PI_THEME_PRESET_STORAGE_KEY
    );
    const densityKey = JSON.stringify(
        options.densityStorageKey ?? DEFAULT_PI_THEME_DENSITY_STORAGE_KEY
    );
    const defaultMode = JSON.stringify(options.defaultMode ?? 'system');
    const defaultPreset = JSON.stringify(options.defaultPreset ?? 'modern');
    const defaultDensity = JSON.stringify(options.defaultDensity ?? 'default');
    const nonceAttr = options.nonce ? ` nonce="${escapeAttr(options.nonce)}"` : '';

    const code =
        `(function(){try{` +
        `var d=document.documentElement;` +
        `d.setAttribute('data-pi-no-transition','');` +
        `var m=localStorage.getItem(${storageKey});` +
        `if(m!=='light'&&m!=='dark'&&m!=='system')m=${defaultMode};` +
        `var r=m==='system'?(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):m;` +
        `d.setAttribute('data-theme',r);` +
        `d.style.colorScheme=r;` +
        `var meta=document.querySelector('meta[name="color-scheme"]');` +
        `if(meta)meta.content=m==='system'?'light dark':r;` +
        `var p=localStorage.getItem(${presetKey});` +
        `if(p!=='modern'&&p!=='pixel')p=${defaultPreset};` +
        `if(p==='modern'){d.removeAttribute('data-theme-preset');}else{d.setAttribute('data-theme-preset',p);}` +
        `var s=localStorage.getItem(${densityKey});` +
        `if(s!=='compact'&&s!=='default'&&s!=='comfortable')s=${defaultDensity};` +
        `if(s==='default'){d.removeAttribute('data-density');}else{d.setAttribute('data-density',s);}` +
        `var done=function(){d.removeAttribute('data-pi-no-transition');};` +
        `if(window.requestAnimationFrame){window.requestAnimationFrame(done);}else{setTimeout(done,0);}` +
        `}catch(e){}})();`;

    return `<script${nonceAttr}>${code}</script>`;
}

function escapeAttr(value: string): string {
    return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

export const PI_THEME_INIT_SCRIPT: string = getPiThemeInitScript();
