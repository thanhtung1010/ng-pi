export type DOCS_ITEM_STATUS = 'ready' | 'planned';

export interface IDocsNavItem {
    readonly title: string;
    readonly subtitle?: string;
    readonly route?: string;
    readonly status: DOCS_ITEM_STATUS;
    readonly entryPoint?: string;
}

export interface IDocsNavCategory {
    readonly name: string;
    readonly items: readonly IDocsNavItem[];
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
                entryPoint: '@pi/base/icon',
            },
            {
                title: 'Button',
                route: '/components/button',
                status: 'ready',
                entryPoint: '@pi/base/button',
            },
            {
                title: 'Typography',
                route: '/components/typography',
                status: 'ready',
                entryPoint: '@pi/base/typography',
            },
            {
                title: 'Float Button',
                route: '/components/float-button',
                status: 'ready',
                entryPoint: '@pi/navigation/float-button',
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
                entryPoint: '@pi/base/divider',
            },
            {
                title: 'Flex',
                route: '/components/flex',
                status: 'ready',
                entryPoint: '@pi/base/flex',
            },
            {
                title: 'Grid',
                route: '/components/grid',
                status: 'ready',
                entryPoint: '@pi/base/grid',
            },
            {
                title: 'Layout',
                route: '/components/layout',
                status: 'ready',
                entryPoint: '@pi/base/layout',
            },
            {
                title: 'Space',
                route: '/components/space',
                status: 'ready',
                entryPoint: '@pi/base/space',
            },
            {
                title: 'Splitter',
                route: '/components/splitter',
                status: 'ready',
                entryPoint: '@pi/base/splitter',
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
                entryPoint: '@pi/navigation/breadcrumb',
            },
            {
                title: 'Dropdown',
                route: '/components/dropdown',
                status: 'ready',
                entryPoint: '@pi/navigation/dropdown',
            },
            {
                title: 'Menu',
                route: '/components/menu',
                status: 'ready',
                entryPoint: '@pi/navigation/menu',
            },
            {
                title: 'Pagination',
                route: '/components/pagination',
                status: 'ready',
                entryPoint: '@pi/data-display/pagination',
            },
            {
                title: 'Steps',
                route: '/components/steps',
                status: 'ready',
                entryPoint: '@pi/data-entry/steps',
            },
            {
                title: 'Tabs',
                route: '/components/tabs',
                status: 'ready',
                entryPoint: '@pi/navigation/tabs',
            },
            {
                title: 'Anchor',
                route: '/components/anchor',
                status: 'ready',
                entryPoint: '@pi/navigation/anchor',
            },
            {
                title: 'Page Header',
                route: '/components/page-header',
                status: 'ready',
                entryPoint: '@pi/navigation/page-header',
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
                entryPoint: '@pi/data-entry/input',
            },
            {
                title: 'Textarea',
                route: '/components/textarea',
                status: 'ready',
                entryPoint: '@pi/data-entry/textarea',
            },
            {
                title: 'Editor',
                route: '/components/editor',
                status: 'ready',
                entryPoint: '@pi/data-entry/editor',
            },
            {
                title: 'Form',
                route: '/components/form',
                status: 'ready',
                entryPoint: '@pi/data-entry/form',
            },
            {
                title: 'Input Number',
                route: '/components/input-number',
                status: 'ready',
                entryPoint: '@pi/data-entry/input-number',
            },
            {
                title: 'Checkbox',
                route: '/components/checkbox',
                status: 'ready',
                entryPoint: '@pi/data-entry/checkbox',
            },
            {
                title: 'Radio',
                route: '/components/radio',
                status: 'ready',
                entryPoint: '@pi/data-entry/radio',
            },
            {
                title: 'Switch',
                route: '/components/switch',
                status: 'ready',
                entryPoint: '@pi/data-entry/switch',
            },
            {
                title: 'Select',
                route: '/components/select',
                status: 'ready',
                entryPoint: '@pi/data-entry/select',
            },
            {
                title: 'Date Picker',
                route: '/components/date-picker',
                status: 'ready',
                entryPoint: '@pi/data-entry/date-picker',
            },
            {
                title: 'Time Picker',
                route: '/components/time-picker',
                status: 'ready',
                entryPoint: '@pi/data-entry/time-picker',
            },
            {
                title: 'Upload',
                route: '/components/upload',
                status: 'ready',
                entryPoint: '@pi/data-entry/upload',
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
                entryPoint: '@pi/data-display/avatar',
            },
            {
                title: 'Badge',
                route: '/components/badge',
                status: 'ready',
                entryPoint: '@pi/data-display/badge',
            },
            {
                title: 'Card',
                route: '/components/card',
                status: 'ready',
                entryPoint: '@pi/data-display/card',
            },
            {
                title: 'Collapse',
                route: '/components/collapse',
                status: 'ready',
                entryPoint: '@pi/data-display/collapse',
            },
            {
                title: 'Descriptions',
                route: '/components/descriptions',
                status: 'ready',
                entryPoint: '@pi/data-display/descriptions',
            },
            {
                title: 'Popover',
                route: '/components/popover',
                status: 'ready',
                entryPoint: '@pi/data-display/popover',
            },
            {
                title: 'Tooltip',
                route: '/components/tooltip',
                status: 'ready',
                entryPoint: '@pi/data-display/tooltip',
            },
            {
                title: 'Segmented',
                route: '/components/segmented',
                status: 'ready',
                entryPoint: '@pi/data-display/segmented',
            },
            {
                title: 'Table',
                route: '/components/table',
                status: 'ready',
                entryPoint: '@pi/data-display/table',
            },
            {
                title: 'Tag',
                route: '/components/tag',
                status: 'ready',
                entryPoint: '@pi/data-display/tag',
            },
            {
                title: 'Timeline',
                route: '/components/timeline',
                status: 'ready',
                entryPoint: '@pi/data-display/timeline',
            },
            {
                title: 'Tree',
                route: '/components/tree',
                status: 'ready',
                entryPoint: '@pi/data-display/tree',
            },
            {
                title: 'Tree SVG',
                route: '/components/tree-svg',
                status: 'ready',
                entryPoint: '@pi/data-display/tree-svg',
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
                entryPoint: '@pi/feedback/alert',
            },
            {
                title: 'Drawer',
                route: '/components/drawer',
                status: 'ready',
                entryPoint: '@pi/feedback/drawer',
            },
            {
                title: 'Modal',
                route: '/components/modal',
                status: 'ready',
                entryPoint: '@pi/feedback/modal',
            },
            {
                title: 'Message',
                route: '/components/message',
                status: 'ready',
                entryPoint: '@pi/feedback/message',
            },
            {
                title: 'Loading',
                route: '/components/loading',
                status: 'ready',
                entryPoint: '@pi/base/loading',
            },
            {
                title: 'Notification',
                route: '/components/notification',
                status: 'ready',
                entryPoint: '@pi/feedback/notification',
            },
            {
                title: 'Progress',
                route: '/components/progress',
                status: 'ready',
                entryPoint: '@pi/feedback/progress',
            },
            {
                title: 'Result',
                route: '/components/result',
                status: 'ready',
                entryPoint: '@pi/base/result',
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
                entryPoint: '@pi/geo/country-select',
            },
            {
                title: 'Nationality Select',
                route: '/geo/nationality-select',
                status: 'ready',
                entryPoint: '@pi/geo/nationality-select',
            },
            {
                title: 'Phone Input',
                route: '/geo/phone-input',
                status: 'ready',
                entryPoint: '@pi/geo/phone-input',
            },
            {
                title: 'Address',
                route: '/geo/address',
                status: 'ready',
                entryPoint: '@pi/geo/address',
            },
            {
                title: 'VN Address Converter',
                route: '/geo/vn-address-converter',
                status: 'ready',
                entryPoint: '@pi/geo/vn-address-converter',
            },
        ],
    },
];
