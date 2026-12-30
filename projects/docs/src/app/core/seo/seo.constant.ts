import pkg from '../../../../../../package.json';
import { IStaticRouteSeoMeta } from './seo.types';

export const SITE_URL = 'https://ng-pi.tfe.id.vn';
export const LIBRARY_VERSION = pkg.version;
export const SITE_NAME = 'ng-pi';
export const ORGANIZATION_NAME = 'Pi Team';
export const ORGANIZATION_URL = 'https://tfe.id.vn';
export const ORGANIZATION_ID = 'https://tfe.id.vn/#organization';
export const LICENSE_URL = 'https://opensource.org/licenses/MIT';
export const REPOSITORY_URL = 'https://github.com/thanhtung1010/ng-pi';
export const ORGANIZATION_SAME_AS: readonly string[] = [
    'https://fl-pi.tfe.id.vn',
    'https://github.com/thanhtung1010/ng-pi',
    'https://www.npmjs.com/org/ng-pi',
];

export const META_DESC_MIN_LENGTH = 120;
export const META_DESC_MAX_LENGTH = 155;

export const DOCS_SECTION_URL = `${SITE_URL}/docs/overview`;
export const COMPONENTS_SECTION_URL = `${SITE_URL}/components/button`;

export const CATEGORY_I18N_PREFIX: ReadonlyMap<string, string> = new Map([
    ['General', 'BASE'],
    ['Layout', 'BASE'],
    ['Navigation', 'NAV_DEMO'],
    ['Data Entry', 'DATA_ENTRY'],
    ['Data Display', 'DATA_DISPLAY'],
    ['Feedback', 'FEEDBACK'],
    ['Geo', 'GEO'],
    ['Signal', 'SIGNAL'],
]);

export const ROUTE_I18N_KEY_OVERRIDES: ReadonlyMap<string, string> = new Map([
    ['/components/float-button', 'NAV_DEMO.FLOAT_BUTTON'],
    ['/components/pagination', 'DATA_DISPLAY.PAGINATION'],
    ['/components/steps', 'DATA_ENTRY.STEPS'],
    ['/components/loading', 'BASE.LOADING'],
    ['/components/result', 'BASE.RESULT'],
    ['/pi-editor', 'DATA_ENTRY.EDITOR'],
    ['/components/command', 'NAV_DEMO.COMMAND'],
    ['/components/otp-input', 'DATA_ENTRY.OTP_INPUT'],
    ['/components/rate', 'DATA_ENTRY.RATE'],
    ['/components/transfer', 'DATA_ENTRY.TRANSFER'],
    ['/components/calendar', 'DATA_DISPLAY.CALENDAR'],
    ['/components/schedule', 'DATA_DISPLAY.SCHEDULE'],
    ['/components/tour', 'FEEDBACK.TOUR'],
    ['/components/watermark', 'FEEDBACK.WATERMARK'],
    ['/geo/vn-address-converter', 'GEO.VN_CONVERTER'],
    ['/signal/array', 'SIGNAL.ARRAY'],
    ['/signal/object', 'SIGNAL.OBJECT'],
]);

export const STATIC_ROUTE_SEO_META: Readonly<Record<string, IStaticRouteSeoMeta>> = {
    '/': {
        pageTitle: '@ng-pi – Signal-First Angular 22+ UI Component Library',
        description:
            'Modular, signal-first Angular 22+ UI library on a 4px grid with pure CSS tokens (--pi-*) and localized geo inputs for countries, phones, and addresses.',
        isRootPage: true,
        isComponentPage: false,
        sectionName: 'Docs',
        sectionUrl: DOCS_SECTION_URL,
        itemTitle: 'Home',
    },
    '/docs/overview': {
        pageTitle: 'Overview & Architecture',
        description:
            'Explore the @ng-pi Angular 22+ UI architecture: 18 modular packages, zoneless Signals, 4px design tokens (--pi-*), and SSR-safe standalone components.',
        isRootPage: false,
        isComponentPage: false,
        sectionName: 'Docs',
        sectionUrl: DOCS_SECTION_URL,
        itemTitle: 'Overview',
    },
    '/docs/getting-started': {
        pageTitle: 'Getting Started',
        description:
            'Install @ng-pi packages for Angular 22+, configure pure native CSS stylesheets in dependency order, and set up providePiTheme() and SVG sprite icons.',
        isRootPage: false,
        isComponentPage: false,
        sectionName: 'Docs',
        sectionUrl: DOCS_SECTION_URL,
        itemTitle: 'Getting Started',
    },
    '/docs/theme': {
        pageTitle: 'Theme & Density',
        description:
            'Configure runtime Modern and Pixel theme presets, density scales, dark mode, and semantic --pi-* CSS custom properties with providePiTheme() in Angular.',
        isRootPage: false,
        isComponentPage: false,
        sectionName: 'Docs',
        sectionUrl: DOCS_SECTION_URL,
        itemTitle: 'Theme & Density',
    },
    '/docs/theme-studio': {
        pageTitle: 'Interactive Theme Studio',
        description:
            'Customize @ng-pi Modern and Pixel presets, UI density, primary and surface colors, and border radii live, then export pure native --pi-* CSS tokens.',
        isRootPage: false,
        isComponentPage: false,
        sectionName: 'Docs',
        sectionUrl: DOCS_SECTION_URL,
        itemTitle: 'Theme Studio',
    },
    '/docs/blocks': {
        pageTitle: 'Copy-Paste Page Blocks',
        description:
            'Production-ready Angular 22+ page blocks for Auth, server-side Admin CRUD Tables, and Workspace Settings built with standalone @ng-pi/* components.',
        isRootPage: false,
        isComponentPage: false,
        sectionName: 'Docs',
        sectionUrl: DOCS_SECTION_URL,
        itemTitle: 'Page Blocks',
    },
    '/docs/schematics': {
        pageTitle: 'CLI Schematics & AI Skills',
        description:
            'Automate Angular setup with ng add @ng-pi/base, scaffold Signal CRUD tables via Angular CLI schematics, and equip AI coding agents with ng-pi-skills.',
        isRootPage: false,
        isComponentPage: false,
        sectionName: 'Docs',
        sectionUrl: DOCS_SECTION_URL,
        itemTitle: 'CLI Schematics & AI Skills',
    },
    '/docs/i18n': {
        pageTitle: 'Internationalization (i18n)',
        description:
            'Switch between English and Vietnamese locales, configure providePiCurrency() formatting, and localize @ng-pi/geo components with zero framework lock-in.',
        isRootPage: false,
        isComponentPage: false,
        sectionName: 'Docs',
        sectionUrl: DOCS_SECTION_URL,
        itemTitle: 'Internationalization (i18n)',
    },
    '/docs/changelog': {
        pageTitle: 'Changelog & Releases',
        description:
            'Review release notes, new standalone packages, Signal API upgrades, and accessibility improvements across every @ng-pi/* Angular UI library version.',
        isRootPage: false,
        isComponentPage: false,
        sectionName: 'Docs',
        sectionUrl: DOCS_SECTION_URL,
        itemTitle: 'Changelog',
    },
    '/pi-calculator': {
        pageTitle: 'Pi Calculator',
        description:
            'Compute up to 100,000 decimal places of π off the main thread using Machin’s formula, BigInt arithmetic, and Web Worker streaming in @ng-pi/calculator.',
        isRootPage: false,
        isComponentPage: true,
        sectionName: 'Components',
        sectionUrl: COMPONENTS_SECTION_URL,
        itemTitle: 'Pi Calculator',
        entryPoint: '@ng-pi/calculator',
    },
    '/pi-qr': {
        pageTitle: 'Pi QR',
        description:
            'Zero-dependency, SSR-safe ISO/IEC 18004 QR Code Angular component (pi-qr, @ng-pi/qr) with Versions 1–40, Reed-Solomon correction, and SVG/PNG download.',
        isRootPage: false,
        isComponentPage: true,
        sectionName: 'Components',
        sectionUrl: COMPONENTS_SECTION_URL,
        itemTitle: 'Pi QR',
        entryPoint: '@ng-pi/qr',
    },
    '/404': {
        pageTitle: '404 — Page Not Found',
        description:
            'The requested @ng-pi documentation page or Angular component route could not be found. Return to the @ng-pi docs overview or browse UI components.',
        isRootPage: false,
        isComponentPage: false,
        isNotFound: true,
        sectionName: 'Docs',
        sectionUrl: DOCS_SECTION_URL,
        itemTitle: '404 — Page Not Found',
    },
};
