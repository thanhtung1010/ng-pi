import { IPiSegmentedOption } from '@ng-pi/data-display/segmented';

export const SIDEBAR_EXPANDED_STORAGE_KEY = 'pi-docs-sidebar-expanded';
export const DEFAULT_DOCS_ROUTE = '/docs/overview';
export const DEFAULT_COMPONENTS_ROUTE = '/components/button';
export const ROUTE_LOADER_HIDE_DELAY_MS = 180;
export const ROUTE_LOADER_SAFETY_TIMEOUT_MS = 3000;

export const DOCS_LANGUAGE_OPTIONS: readonly IPiSegmentedOption[] = [
    { value: 'en', label: 'EN' },
    { value: 'vi', label: 'VI' },
];

export const DOCS_CATEGORY_ICONS: Readonly<Record<string, string>> = {
    General: 'sparkles',
    Layout: 'layout-grid',
    Navigation: 'compass',
    'Data Entry': 'text-cursor-input',
    'Data Display': 'table-2',
    Feedback: 'bell',
    Geo: 'globe',
    Signal: 'zap',
};

export const DOCS_SHELL_FALLBACK_LABELS: Readonly<Record<string, string>> = {
    'SHELL.TAB_DOCS': 'Docs',
    'SHELL.TAB_COMPONENTS': 'Components',
    'SHELL.THEME_LIGHT': 'Light',
    'SHELL.THEME_DARK': 'Dark',
    'SHELL.DENSITY_COMPACT': 'Compact',
    'SHELL.DENSITY_DEFAULT': 'Default',
    'SHELL.DENSITY_COMFORTABLE': 'Comfortable',
    'SHELL.PRESET_MODERN': 'Modern',
    'SHELL.PRESET_PIXEL': 'Pixel',
    'NAV.DOCS_GROUPS.FUNDAMENTALS': 'Introduction',
    'NAV.DOCS_GROUPS.CUSTOMIZATION': 'Customization & Tooling',
    'NAV.DOCS_GROUPS.RELEASES': 'Releases',
    'NAV.OVERVIEW': 'Overview',
    'NAV.GETTING_STARTED': 'Getting Started',
    'NAV.THEME_GUIDE': 'Theme & Density',
    'NAV.THEME_STUDIO': 'Theme Studio',
    'NAV.BLOCKS': 'Blocks',
    'NAV.SCHEMATICS_GUIDE': 'CLI Schematics & AI Skills',
    'NAV.I18N_GUIDE': 'Internationalization (i18n)',
    'NAV.CHANGELOG': 'Changelog',
};
