export const DOCS_SECTION = {
    DOCS: 'docs',
    COMPONENTS: 'components',
} as const;

export type DocsSection = (typeof DOCS_SECTION)[keyof typeof DOCS_SECTION];

export type DOCS_ITEM_STATUS = 'ready' | 'planned';

export interface IDocsGuideNavItem {
    readonly id: string;
    readonly titleKey: string;
    readonly route: string;
    readonly icon: string;
    readonly badge?: string;
    readonly matchRoot?: boolean;
}

export interface IDocsGuideNavGroup {
    readonly id: string;
    readonly labelKey: string;
    readonly items: readonly IDocsGuideNavItem[];
}

export const DOCS_GUIDE_GROUPS: readonly IDocsGuideNavGroup[] = [
    {
        id: 'fundamentals',
        labelKey: 'NAV.DOCS_GROUPS.FUNDAMENTALS',
        items: [
            {
                id: 'overview',
                titleKey: 'NAV.OVERVIEW',
                route: '/docs/overview',
                icon: 'book-open',
                matchRoot: true,
            },
            {
                id: 'getting-started',
                titleKey: 'NAV.GETTING_STARTED',
                route: '/docs/getting-started',
                icon: 'rocket',
            },
        ],
    },
    {
        id: 'customization',
        labelKey: 'NAV.DOCS_GROUPS.CUSTOMIZATION',
        items: [
            {
                id: 'theme',
                titleKey: 'NAV.THEME_GUIDE',
                route: '/docs/theme',
                icon: 'palette',
            },
            {
                id: 'theme-studio',
                titleKey: 'NAV.THEME_STUDIO',
                route: '/docs/theme-studio',
                icon: 'swatch-book',
                badge: 'New',
            },
            {
                id: 'blocks',
                titleKey: 'NAV.BLOCKS',
                route: '/docs/blocks',
                icon: 'layout-template',
                badge: 'New',
            },
            {
                id: 'schematics',
                titleKey: 'NAV.SCHEMATICS_GUIDE',
                route: '/docs/schematics',
                icon: 'terminal',
            },
            {
                id: 'i18n',
                titleKey: 'NAV.I18N_GUIDE',
                route: '/docs/i18n',
                icon: 'languages',
            },
        ],
    },
    {
        id: 'releases',
        labelKey: 'NAV.DOCS_GROUPS.RELEASES',
        items: [
            {
                id: 'changelog',
                titleKey: 'NAV.CHANGELOG',
                route: '/docs/changelog',
                icon: 'history',
                badge: 'v1.8.0',
            },
        ],
    },
];

export interface IDocsNavItem {
    readonly title: string;
    readonly subtitle?: string;
    readonly route?: string;
    readonly status: DOCS_ITEM_STATUS;
    readonly entryPoint?: string;
    readonly icon?: string;
}

export interface IDocsNavCategory {
    readonly name: string;
    readonly items: readonly IDocsNavItem[];
}

export const DOCS_CATEGORY_I18N_KEY = {
    General: 'NAV.CATEGORIES.GENERAL',
    Layout: 'NAV.CATEGORIES.LAYOUT',
    Navigation: 'NAV.CATEGORIES.NAVIGATION',
    'Data Entry': 'NAV.CATEGORIES.DATA_ENTRY',
    'Data Display': 'NAV.CATEGORIES.DATA_DISPLAY',
    Feedback: 'NAV.CATEGORIES.FEEDBACK',
    Geo: 'NAV.CATEGORIES.GEO',
    'Pi Command': 'NAV.CATEGORIES.PI_COMMAND',
    'Pi OTP Input': 'NAV.CATEGORIES.PI_OTP_INPUT',
    'Pi Rate': 'NAV.CATEGORIES.PI_RATE',
    'Pi Transfer': 'NAV.CATEGORIES.PI_TRANSFER',
    'Pi Calendar': 'NAV.CATEGORIES.PI_CALENDAR',
    'Pi Schedule': 'NAV.CATEGORIES.PI_SCHEDULE',
    'Pi Tour': 'NAV.CATEGORIES.PI_TOUR',
    'Pi Watermark': 'NAV.CATEGORIES.PI_WATERMARK',
    'Pi Editor': 'NAV.CATEGORIES.PI_EDITOR',
    'Pi Calculator': 'NAV.CATEGORIES.PI_CALCULATOR',
    'Pi QR': 'NAV.CATEGORIES.PI_QR',
    Signal: 'NAV.CATEGORIES.SIGNAL',
} as const;

export function getDocsCategoryLabelKey(categoryName: string): string {
    if (Object.hasOwn(DOCS_CATEGORY_I18N_KEY, categoryName)) {
        return DOCS_CATEGORY_I18N_KEY[categoryName as keyof typeof DOCS_CATEGORY_I18N_KEY];
    }
    return `NAV.CATEGORIES.${categoryName.trim().toUpperCase().replace(/\s+/g, '_')}`;
}

export const DOCS_NAV_CATEGORIES: readonly IDocsNavCategory[] = [
    {
        name: 'General',
        items: [
            {
                title: 'Icon',
                subtitle: 'SVG Sprite',
                route: '/components/icon',
                status: 'ready',
                entryPoint: '@ng-pi/base/icon',
            },
            {
                title: 'Button',
                route: '/components/button',
                status: 'ready',
                entryPoint: '@ng-pi/base/button',
            },
            {
                title: 'Typography',
                route: '/components/typography',
                status: 'ready',
                entryPoint: '@ng-pi/base/typography',
            },
            {
                title: 'Float Button',
                route: '/components/float-button',
                status: 'ready',
                entryPoint: '@ng-pi/navigation/float-button',
            },
        ],
    },
    {
        name: 'Layout',
        items: [
            {
                title: 'Divider',
                route: '/components/divider',
                status: 'ready',
                entryPoint: '@ng-pi/base/divider',
            },
            {
                title: 'Flex',
                route: '/components/flex',
                status: 'ready',
                entryPoint: '@ng-pi/base/flex',
            },
            {
                title: 'Grid',
                route: '/components/grid',
                status: 'ready',
                entryPoint: '@ng-pi/base/grid',
            },
            {
                title: 'Layout',
                route: '/components/layout',
                status: 'ready',
                entryPoint: '@ng-pi/base/layout',
            },
            {
                title: 'Space',
                route: '/components/space',
                status: 'ready',
                entryPoint: '@ng-pi/base/space',
            },
            {
                title: 'Splitter',
                route: '/components/splitter',
                status: 'ready',
                entryPoint: '@ng-pi/base/splitter',
            },
        ],
    },
    {
        name: 'Navigation',
        items: [
            {
                title: 'Breadcrumb',
                route: '/components/breadcrumb',
                status: 'ready',
                entryPoint: '@ng-pi/navigation/breadcrumb',
            },
            {
                title: 'Dropdown',
                route: '/components/dropdown',
                status: 'ready',
                entryPoint: '@ng-pi/navigation/dropdown',
            },
            {
                title: 'Menu',
                route: '/components/menu',
                status: 'ready',
                entryPoint: '@ng-pi/navigation/menu',
            },
            {
                title: 'Pagination',
                route: '/components/pagination',
                status: 'ready',
                entryPoint: '@ng-pi/data-display/pagination',
            },
            {
                title: 'Steps',
                route: '/components/steps',
                status: 'ready',
                entryPoint: '@ng-pi/data-entry/steps',
            },
            {
                title: 'Tabs',
                route: '/components/tabs',
                status: 'ready',
                entryPoint: '@ng-pi/navigation/tabs',
            },
            {
                title: 'Anchor',
                route: '/components/anchor',
                status: 'ready',
                entryPoint: '@ng-pi/navigation/anchor',
            },
            {
                title: 'Page Header',
                route: '/components/page-header',
                status: 'ready',
                entryPoint: '@ng-pi/navigation/page-header',
            },
            {
                title: 'Context Menu',
                route: '/components/context-menu',
                status: 'ready',
                entryPoint: '@ng-pi/navigation/context-menu',
            },
        ],
    },
    {
        name: 'Data Entry',
        items: [
            {
                title: 'Input',
                route: '/components/input',
                status: 'ready',
                entryPoint: '@ng-pi/data-entry/input',
            },
            {
                title: 'Textarea',
                route: '/components/textarea',
                status: 'ready',
                entryPoint: '@ng-pi/data-entry/textarea',
            },
            {
                title: 'Form',
                route: '/components/form',
                status: 'ready',
                entryPoint: '@ng-pi/data-entry/form',
            },
            {
                title: 'Input Number',
                route: '/components/input-number',
                status: 'ready',
                entryPoint: '@ng-pi/data-entry/input-number',
            },
            {
                title: 'Currency',
                route: '/components/currency',
                status: 'ready',
                entryPoint: '@ng-pi/data-entry/currency',
            },
            {
                title: 'Checkbox',
                route: '/components/checkbox',
                status: 'ready',
                entryPoint: '@ng-pi/data-entry/checkbox',
            },
            {
                title: 'Radio',
                route: '/components/radio',
                status: 'ready',
                entryPoint: '@ng-pi/data-entry/radio',
            },
            {
                title: 'Switch',
                route: '/components/switch',
                status: 'ready',
                entryPoint: '@ng-pi/data-entry/switch',
            },
            {
                title: 'Select',
                route: '/components/select',
                status: 'ready',
                entryPoint: '@ng-pi/data-entry/select',
            },
            {
                title: 'Date Picker',
                route: '/components/date-picker',
                status: 'ready',
                entryPoint: '@ng-pi/data-entry/date-picker',
            },
            {
                title: 'Time Picker',
                route: '/components/time-picker',
                status: 'ready',
                entryPoint: '@ng-pi/data-entry/time-picker',
            },
            {
                title: 'Upload',
                route: '/components/upload',
                status: 'ready',
                entryPoint: '@ng-pi/data-entry/upload',
            },
            {
                title: 'Slider',
                route: '/components/slider',
                status: 'ready',
                entryPoint: '@ng-pi/data-entry/slider',
            },
            {
                title: 'Autocomplete',
                route: '/components/autocomplete',
                status: 'ready',
                entryPoint: '@ng-pi/data-entry/autocomplete',
            },
            {
                title: 'Cascader',
                route: '/components/cascader',
                status: 'ready',
                entryPoint: '@ng-pi/data-entry/cascader',
            },
            {
                title: 'Tree Select',
                route: '/components/tree-select',
                status: 'ready',
                entryPoint: '@ng-pi/data-entry/tree-select',
            },
            {
                title: 'Date Range Picker',
                route: '/components/date-range-picker',
                status: 'ready',
                entryPoint: '@ng-pi/data-entry/date-range-picker',
            },
            {
                title: 'Color Picker',
                route: '/components/color-picker',
                status: 'ready',
                entryPoint: '@ng-pi/data-entry/color-picker',
            },
            {
                title: 'Mention',
                route: '/components/mention',
                status: 'ready',
                entryPoint: '@ng-pi/data-entry/mention',
            },
            {
                title: 'Tag Input',
                route: '/components/tag-input',
                status: 'ready',
                entryPoint: '@ng-pi/data-entry/tag-input',
            },
        ],
    },
    {
        name: 'Data Display',
        items: [
            {
                title: 'Avatar',
                route: '/components/avatar',
                status: 'ready',
                entryPoint: '@ng-pi/data-display/avatar',
            },
            {
                title: 'Badge',
                route: '/components/badge',
                status: 'ready',
                entryPoint: '@ng-pi/data-display/badge',
            },
            {
                title: 'Card',
                route: '/components/card',
                status: 'ready',
                entryPoint: '@ng-pi/data-display/card',
            },
            {
                title: 'Collapse',
                route: '/components/collapse',
                status: 'ready',
                entryPoint: '@ng-pi/data-display/collapse',
            },
            {
                title: 'Descriptions',
                route: '/components/descriptions',
                status: 'ready',
                entryPoint: '@ng-pi/data-display/descriptions',
            },
            {
                title: 'Popover',
                route: '/components/popover',
                status: 'ready',
                entryPoint: '@ng-pi/data-display/popover',
            },
            {
                title: 'Tooltip',
                route: '/components/tooltip',
                status: 'ready',
                entryPoint: '@ng-pi/data-display/tooltip',
            },
            {
                title: 'Segmented',
                route: '/components/segmented',
                status: 'ready',
                entryPoint: '@ng-pi/data-display/segmented',
            },
            {
                title: 'Statistic',
                route: '/components/statistic',
                status: 'ready',
                entryPoint: '@ng-pi/data-display/statistic',
            },
            {
                title: 'Table',
                route: '/components/table',
                status: 'ready',
                entryPoint: '@ng-pi/data-display/table',
            },
            {
                title: 'Tag',
                route: '/components/tag',
                status: 'ready',
                entryPoint: '@ng-pi/data-display/tag',
            },
            {
                title: 'Timeline',
                route: '/components/timeline',
                status: 'ready',
                entryPoint: '@ng-pi/data-display/timeline',
            },
            {
                title: 'Tree',
                route: '/components/tree',
                status: 'ready',
                entryPoint: '@ng-pi/data-display/tree',
            },
            {
                title: 'Tree SVG',
                route: '/components/tree-svg',
                status: 'ready',
                entryPoint: '@ng-pi/data-display/tree-svg',
            },
            {
                title: 'Image',
                route: '/components/image',
                status: 'ready',
                entryPoint: '@ng-pi/data-display/image',
            },
            {
                title: 'Carousel',
                route: '/components/carousel',
                status: 'ready',
                entryPoint: '@ng-pi/data-display/carousel',
            },
        ],
    },
    {
        name: 'Feedback',
        items: [
            {
                title: 'Alert',
                route: '/components/alert',
                status: 'ready',
                entryPoint: '@ng-pi/feedback/alert',
            },
            {
                title: 'Drawer',
                route: '/components/drawer',
                status: 'ready',
                entryPoint: '@ng-pi/feedback/drawer',
            },
            {
                title: 'Modal',
                route: '/components/modal',
                status: 'ready',
                entryPoint: '@ng-pi/feedback/modal',
            },
            {
                title: 'Message',
                route: '/components/message',
                status: 'ready',
                entryPoint: '@ng-pi/feedback/message',
            },
            {
                title: 'Loading',
                route: '/components/loading',
                status: 'ready',
                entryPoint: '@ng-pi/base/loading',
            },
            {
                title: 'Notification',
                route: '/components/notification',
                status: 'ready',
                entryPoint: '@ng-pi/feedback/notification',
            },
            {
                title: 'Progress',
                route: '/components/progress',
                status: 'ready',
                entryPoint: '@ng-pi/feedback/progress',
            },
            {
                title: 'Result',
                route: '/components/result',
                status: 'ready',
                entryPoint: '@ng-pi/base/result',
            },
        ],
    },
    {
        name: 'Geo',
        items: [
            {
                title: 'Country Select',
                route: '/geo/country-select',
                status: 'ready',
                entryPoint: '@ng-pi/geo/country-select',
            },
            {
                title: 'Nationality Select',
                route: '/geo/nationality-select',
                status: 'ready',
                entryPoint: '@ng-pi/geo/nationality-select',
            },
            {
                title: 'Phone Input',
                route: '/geo/phone-input',
                status: 'ready',
                entryPoint: '@ng-pi/geo/phone-input',
            },
            {
                title: 'Address',
                route: '/geo/address',
                status: 'ready',
                entryPoint: '@ng-pi/geo/address',
            },
            {
                title: 'VN Address Converter',
                route: '/geo/vn-address-converter',
                status: 'ready',
                entryPoint: '@ng-pi/geo/vn-address-converter',
            },
        ],
    },
    {
        name: 'Pi Command',
        items: [
            {
                title: 'Pi Command',
                subtitle: '⌘K',
                route: '/components/command',
                status: 'ready',
                entryPoint: '@ng-pi/command',
                icon: 'command',
            },
        ],
    },
    {
        name: 'Pi OTP Input',
        items: [
            {
                title: 'Pi OTP Input',
                subtitle: 'OTP',
                route: '/components/otp-input',
                status: 'ready',
                entryPoint: '@ng-pi/otp-input',
                icon: 'key-round',
            },
        ],
    },
    {
        name: 'Pi Rate',
        items: [
            {
                title: 'Pi Rate',
                subtitle: 'Rating',
                route: '/components/rate',
                status: 'ready',
                entryPoint: '@ng-pi/rate',
                icon: 'star',
            },
        ],
    },
    {
        name: 'Pi Transfer',
        items: [
            {
                title: 'Pi Transfer',
                subtitle: 'Dual List',
                route: '/components/transfer',
                status: 'ready',
                entryPoint: '@ng-pi/transfer',
                icon: 'arrow-left-right',
            },
        ],
    },
    {
        name: 'Pi Calendar',
        items: [
            {
                title: 'Pi Calendar',
                subtitle: 'Month',
                route: '/components/calendar',
                status: 'ready',
                entryPoint: '@ng-pi/calendar',
                icon: 'calendar',
            },
        ],
    },
    {
        name: 'Pi Schedule',
        items: [
            {
                title: 'Pi Schedule',
                subtitle: 'Timeline',
                route: '/components/schedule',
                status: 'ready',
                entryPoint: '@ng-pi/schedule',
                icon: 'calendar-clock',
            },
        ],
    },
    {
        name: 'Pi Tour',
        items: [
            {
                title: 'Pi Tour',
                subtitle: 'Guide',
                route: '/components/tour',
                status: 'ready',
                entryPoint: '@ng-pi/tour',
                icon: 'compass',
            },
        ],
    },
    {
        name: 'Pi Watermark',
        items: [
            {
                title: 'Pi Watermark',
                subtitle: 'Canvas',
                route: '/components/watermark',
                status: 'ready',
                entryPoint: '@ng-pi/watermark',
                icon: 'stamp',
            },
        ],
    },
    {
        name: 'Pi Editor',
        items: [
            {
                title: 'Pi Editor',
                subtitle: 'Rich Text',
                route: '/pi-editor',
                status: 'ready',
                entryPoint: '@ng-pi/editor',
                icon: 'file-text',
            },
        ],
    },
    {
        name: 'Pi Calculator',
        items: [
            {
                title: 'Pi Calculator',
                subtitle: 'BigInt',
                route: '/pi-calculator',
                status: 'ready',
                entryPoint: '@ng-pi/calculator',
                icon: 'calculator',
            },
        ],
    },
    {
        name: 'Pi QR',
        items: [
            {
                title: 'Pi QR',
                subtitle: 'SVG',
                route: '/pi-qr',
                status: 'ready',
                entryPoint: '@ng-pi/qr',
                icon: 'qr-code',
            },
        ],
    },
    {
        name: 'Signal',
        items: [
            {
                title: 'Array',
                subtitle: 'arraySignal',
                route: '/signal/array',
                status: 'ready',
                entryPoint: '@ng-pi/signal/array',
            },
            {
                title: 'Object',
                subtitle: 'objectSignal',
                route: '/signal/object',
                status: 'ready',
                entryPoint: '@ng-pi/signal/object',
            },
        ],
    },
];
