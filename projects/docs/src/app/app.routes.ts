import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: '',
        title: '@ng-pi – Signal-First Angular 22+ UI Component Library',
        loadComponent: () =>
            import('./pages/overview/overview').then((m) => m.OverviewPageComponent),
    },
    {
        path: 'docs',
        redirectTo: 'docs/overview',
        pathMatch: 'full',
    },
    {
        path: 'docs/overview',
        title: 'Overview — Pi UI',
        loadComponent: () =>
            import('./pages/overview/overview').then((m) => m.OverviewPageComponent),
    },
    {
        path: 'docs/getting-started',
        title: 'Getting Started — Pi UI',
        loadComponent: () =>
            import('./pages/getting-started/getting-started').then(
                (m) => m.GettingStartedPageComponent
            ),
    },
    {
        path: 'docs/theme',
        title: 'Theme & Density — Pi UI',
        loadComponent: () =>
            import('./pages/theme-demo/theme-demo').then((m) => m.ThemeDemoPageComponent),
    },
    {
        path: 'docs/theme-studio',
        title: 'Theme Studio — Pi UI',
        loadComponent: () =>
            import('./pages/theme-studio/theme-studio').then((m) => m.ThemeStudioPageComponent),
    },
    {
        path: 'docs/blocks',
        title: 'Page Blocks — Pi UI',
        loadComponent: () =>
            import('./pages/docs-blocks/docs-blocks').then((m) => m.DocsBlocksPageComponent),
    },
    {
        path: 'docs/schematics',
        title: 'CLI Schematics & AI Skills — Pi UI',
        loadComponent: () =>
            import('./pages/docs-schematics/docs-schematics').then(
                (m) => m.DocsSchematicsPageComponent
            ),
    },
    {
        path: 'docs/i18n',
        title: 'Internationalization (i18n) — Pi UI',
        loadComponent: () =>
            import('./pages/docs-i18n/docs-i18n').then((m) => m.DocsI18nPageComponent),
    },
    {
        path: 'docs/changelog',
        title: 'Changelog — Pi UI',
        loadComponent: () =>
            import('./pages/docs-changelog/docs-changelog').then(
                (m) => m.DocsChangelogPageComponent
            ),
    },
    {
        path: 'getting-started',
        redirectTo: 'docs/getting-started',
        pathMatch: 'full',
    },
    {
        path: 'guides/theme',
        redirectTo: 'docs/theme',
        pathMatch: 'full',
    },
    {
        path: 'theme-studio',
        redirectTo: 'docs/theme-studio',
        pathMatch: 'full',
    },
    {
        path: 'blocks',
        redirectTo: 'docs/blocks',
        pathMatch: 'full',
    },
    {
        path: 'components/cascader',
        title: 'Cascader — Pi UI',
        loadComponent: () =>
            import('./pages/cascader-demo/cascader-demo').then(
                (m) => m.CascaderDemoPageComponent
            ),
    },
    {
        path: 'components/tree-select',
        title: 'Tree Select — Pi UI',
        loadComponent: () =>
            import('./pages/tree-select-demo/tree-select-demo').then(
                (m) => m.TreeSelectDemoPageComponent
            ),
    },
    {
        path: 'components/date-range-picker',
        title: 'Date Range Picker — Pi UI',
        loadComponent: () =>
            import('./pages/date-range-picker-demo/date-range-picker-demo').then(
                (m) => m.DateRangePickerDemoPageComponent
            ),
    },
    {
        path: 'components/otp-input',
        title: 'OTP Input — Pi UI',
        loadComponent: () =>
            import('./pages/otp-input-demo/otp-input-demo').then(
                (m) => m.OtpInputDemoPageComponent
            ),
    },
    {
        path: 'components/color-picker',
        title: 'Color Picker — Pi UI',
        loadComponent: () =>
            import('./pages/color-picker-demo/color-picker-demo').then(
                (m) => m.ColorPickerDemoPageComponent
            ),
    },
    {
        path: 'components/mention',
        title: 'Mention — Pi UI',
        loadComponent: () =>
            import('./pages/mention-demo/mention-demo').then((m) => m.MentionDemoPageComponent),
    },
    {
        path: 'components/rate',
        title: 'Rate — Pi UI',
        loadComponent: () =>
            import('./pages/rate-demo/rate-demo').then((m) => m.RateDemoPageComponent),
    },
    {
        path: 'components/transfer',
        title: 'Transfer — Pi UI',
        loadComponent: () =>
            import('./pages/transfer-demo/transfer-demo').then((m) => m.TransferDemoPageComponent),
    },
    {
        path: 'components/tag-input',
        title: 'Tag Input — Pi UI',
        loadComponent: () =>
            import('./pages/tag-input-demo/tag-input-demo').then(
                (m) => m.TagInputDemoPageComponent
            ),
    },
    {
        path: 'components/command',
        title: 'Command Palette — Pi UI',
        loadComponent: () =>
            import('./pages/command-demo/command-demo').then((m) => m.CommandDemoPageComponent),
    },
    {
        path: 'components/context-menu',
        title: 'Context Menu — Pi UI',
        loadComponent: () =>
            import('./pages/context-menu-demo/context-menu-demo').then(
                (m) => m.ContextMenuDemoPageComponent
            ),
    },
    {
        path: 'components/tour',
        title: 'Tour — Pi UI',
        loadComponent: () =>
            import('./pages/tour-demo/tour-demo').then((m) => m.TourDemoPageComponent),
    },
    {
        path: 'components/watermark',
        title: 'Watermark — Pi UI',
        loadComponent: () =>
            import('./pages/watermark-demo/watermark-demo').then(
                (m) => m.WatermarkDemoPageComponent
            ),
    },
    {
        path: 'pi-calculator',
        title: 'Pi Calculator — Pi UI',
        loadComponent: () =>
            import('./pages/pi-calculator/pi-calculator.page').then(
                (m) => m.PiCalculatorPageComponent
            ),
    },
    {
        path: 'pi-editor',
        title: 'Pi Editor — Pi UI',
        loadComponent: () =>
            import('./pages/editor-demo/editor-demo').then((m) => m.EditorDemoPageComponent),
    },
    {
        path: 'pi-qr',
        title: 'Pi QR — Pi UI',
        loadComponent: () =>
            import('./pages/pi-qr/pi-qr.page').then((m) => m.PiQrPageComponent),
    },
    {
        path: 'components/icon',
        title: 'Icon — Pi UI',
        loadComponent: () =>
            import('./pages/icon-demo/icon-demo').then(
                (m) => m.IconDemoPageComponent
            ),
    },
    {
        path: 'components/button',
        title: 'Button — Pi UI',
        loadComponent: () =>
            import('./pages/button-demo/button-demo').then((m) => m.ButtonDemoPageComponent),
    },
    {
        path: 'components/typography',
        title: 'Typography — Pi UI',
        loadComponent: () =>
            import('./pages/typography-demo/typography-demo').then(
                (m) => m.TypographyDemoPageComponent
            ),
    },
    {
        path: 'components/float-button',
        title: 'Float Button — Pi UI',
        loadComponent: () =>
            import('./pages/float-button-demo/float-button-demo').then(
                (m) => m.FloatButtonDemoPageComponent
            ),
    },
    {
        path: 'components/divider',
        title: 'Divider — Pi UI',
        loadComponent: () =>
            import('./pages/divider-demo/divider-demo').then((m) => m.DividerDemoPageComponent),
    },
    {
        path: 'components/flex',
        title: 'Flex — Pi UI',
        loadComponent: () =>
            import('./pages/flex-demo/flex-demo').then((m) => m.FlexDemoPageComponent),
    },
    {
        path: 'components/grid',
        title: 'Grid — Pi UI',
        loadComponent: () =>
            import('./pages/grid-demo/grid-demo').then((m) => m.GridDemoPageComponent),
    },
    {
        path: 'components/layout',
        title: 'Layout — Pi UI',
        loadComponent: () =>
            import('./pages/layout-demo/layout-demo').then((m) => m.LayoutDemoPageComponent),
    },
    {
        path: 'components/space',
        title: 'Space — Pi UI',
        loadComponent: () =>
            import('./pages/space-demo/space-demo').then((m) => m.SpaceDemoPageComponent),
    },
    {
        path: 'components/splitter',
        title: 'Splitter — Pi UI',
        loadComponent: () =>
            import('./pages/splitter-demo/splitter-demo').then(
                (m) => m.SplitterDemoPageComponent
            ),
    },
    {
        path: 'components/input',
        title: 'Input — Pi UI',
        loadComponent: () =>
            import('./pages/input-demo/input-demo').then((m) => m.InputDemoPageComponent),
    },
    {
        path: 'components/textarea',
        title: 'Textarea — Pi UI',
        loadComponent: () =>
            import('./pages/textarea-demo/textarea-demo').then(
                (m) => m.TextareaDemoPageComponent
            ),
    },
    {
        path: 'components/editor',
        redirectTo: 'pi-editor',
        pathMatch: 'full',
    },
    {
        path: 'components/checkbox',
        title: 'Checkbox — Pi UI',
        loadComponent: () =>
            import('./pages/checkbox-demo/checkbox-demo').then(
                (m) => m.CheckboxDemoPageComponent
            ),
    },
    {
        path: 'components/radio',
        title: 'Radio — Pi UI',
        loadComponent: () =>
            import('./pages/radio-demo/radio-demo').then((m) => m.RadioDemoPageComponent),
    },
    {
        path: 'components/switch',
        title: 'Switch — Pi UI',
        loadComponent: () =>
            import('./pages/switch-demo/switch-demo').then((m) => m.SwitchDemoPageComponent),
    },
    {
        path: 'components/input-number',
        title: 'Input Number — Pi UI',
        loadComponent: () =>
            import('./pages/input-number-demo/input-number-demo').then(
                (m) => m.InputNumberDemoPageComponent
            ),
    },
    {
        path: 'components/currency',
        title: 'Currency — Pi UI',
        loadComponent: () =>
            import('./pages/currency-demo/currency-demo').then(
                (m) => m.CurrencyDemoPageComponent
            ),
    },
    {
        path: 'components/alert',
        title: 'Alert — Pi UI',
        loadComponent: () =>
            import('./pages/alert-demo/alert-demo').then((m) => m.AlertDemoPageComponent),
    },
    {
        path: 'components/avatar',
        title: 'Avatar — Pi UI',
        loadComponent: () =>
            import('./pages/avatar-demo/avatar-demo').then((m) => m.AvatarDemoPageComponent),
    },
    {
        path: 'components/badge',
        title: 'Badge — Pi UI',
        loadComponent: () =>
            import('./pages/badge-demo/badge-demo').then((m) => m.BadgeDemoPageComponent),
    },
    {
        path: 'components/tag',
        title: 'Tag — Pi UI',
        loadComponent: () =>
            import('./pages/tag-demo/tag-demo').then((m) => m.TagDemoPageComponent),
    },
    {
        path: 'components/loading',
        title: 'Loading — Pi UI',
        loadComponent: () =>
            import('./pages/loading-demo/loading-demo').then((m) => m.LoadingDemoPageComponent),
    },
    {
        path: 'components/progress',
        title: 'Progress — Pi UI',
        loadComponent: () =>
            import('./pages/progress-demo/progress-demo').then(
                (m) => m.ProgressDemoPageComponent
            ),
    },
    {
        path: 'components/result',
        title: 'Result — Pi UI',
        loadComponent: () =>
            import('./pages/result-demo/result-demo').then((m) => m.ResultDemoPageComponent),
    },
    {
        path: 'components/breadcrumb',
        title: 'Breadcrumb — Pi UI',
        loadComponent: () =>
            import('./pages/breadcrumb-demo/breadcrumb-demo').then(
                (m) => m.BreadcrumbDemoPageComponent
            ),
    },
    {
        path: 'components/page-header',
        title: 'Page Header — Pi UI',
        loadComponent: () =>
            import('./pages/page-header-demo/page-header-demo').then(
                (m) => m.PageHeaderDemoPageComponent
            ),
    },
    {
        path: 'components/steps',
        title: 'Steps — Pi UI',
        loadComponent: () =>
            import('./pages/steps-demo/steps-demo').then((m) => m.StepsDemoPageComponent),
    },
    {
        path: 'components/pagination',
        title: 'Pagination — Pi UI',
        loadComponent: () =>
            import('./pages/pagination-demo/pagination-demo').then(
                (m) => m.PaginationDemoPageComponent
            ),
    },
    {
        path: 'components/tabs',
        title: 'Tabs — Pi UI',
        loadComponent: () =>
            import('./pages/tabs-demo/tabs-demo').then((m) => m.TabsDemoPageComponent),
    },
    {
        path: 'components/segmented',
        title: 'Segmented — Pi UI',
        loadComponent: () =>
            import('./pages/segmented-demo/segmented-demo').then(
                (m) => m.SegmentedDemoPageComponent
            ),
    },
    {
        path: 'components/anchor',
        title: 'Anchor — Pi UI',
        loadComponent: () =>
            import('./pages/anchor-demo/anchor-demo').then((m) => m.AnchorDemoPageComponent),
    },
    {
        path: 'components/card',
        title: 'Card — Pi UI',
        loadComponent: () =>
            import('./pages/card-demo/card-demo').then((m) => m.CardDemoPageComponent),
    },
    {
        path: 'components/descriptions',
        title: 'Descriptions — Pi UI',
        loadComponent: () =>
            import('./pages/descriptions-demo/descriptions-demo').then(
                (m) => m.DescriptionsDemoPageComponent
            ),
    },
    {
        path: 'components/collapse',
        title: 'Collapse — Pi UI',
        loadComponent: () =>
            import('./pages/collapse-demo/collapse-demo').then(
                (m) => m.CollapseDemoPageComponent
            ),
    },
    {
        path: 'components/timeline',
        title: 'Timeline — Pi UI',
        loadComponent: () =>
            import('./pages/timeline-demo/timeline-demo').then(
                (m) => m.TimelineDemoPageComponent
            ),
    },
    {
        path: 'components/modal',
        title: 'Modal — Pi UI',
        loadComponent: () =>
            import('./pages/modal-demo/modal-demo').then((m) => m.ModalDemoPageComponent),
    },
    {
        path: 'components/drawer',
        title: 'Drawer — Pi UI',
        loadComponent: () =>
            import('./pages/drawer-demo/drawer-demo').then((m) => m.DrawerDemoPageComponent),
    },
    {
        path: 'components/message',
        title: 'Message — Pi UI',
        loadComponent: () =>
            import('./pages/message-demo/message-demo').then((m) => m.MessageDemoPageComponent),
    },
    {
        path: 'components/notification',
        title: 'Notification — Pi UI',
        loadComponent: () =>
            import('./pages/notification-demo/notification-demo').then(
                (m) => m.NotificationDemoPageComponent
            ),
    },
    {
        path: 'components/tooltip',
        title: 'Tooltip — Pi UI',
        loadComponent: () =>
            import('./pages/tooltip-demo/tooltip-demo').then(
                (m) => m.TooltipDemoPageComponent
            ),
    },
    {
        path: 'components/popover',
        title: 'Popover — Pi UI',
        loadComponent: () =>
            import('./pages/popover-demo/popover-demo').then(
                (m) => m.PopoverDemoPageComponent
            ),
    },
    {
        path: 'components/dropdown',
        title: 'Dropdown — Pi UI',
        loadComponent: () =>
            import('./pages/dropdown-demo/dropdown-demo').then(
                (m) => m.DropdownDemoPageComponent
            ),
    },
    {
        path: 'components/menu',
        title: 'Menu — Pi UI',
        loadComponent: () =>
            import('./pages/menu-demo/menu-demo').then((m) => m.MenuDemoPageComponent),
    },
    {
        path: 'components/form',
        title: 'Form — Pi UI',
        loadComponent: () =>
            import('./pages/form-demo/form-demo').then((m) => m.FormDemoPageComponent),
    },
    {
        path: 'components/upload',
        title: 'Upload — Pi UI',
        loadComponent: () =>
            import('./pages/upload-demo/upload-demo').then((m) => m.UploadDemoPageComponent),
    },
    {
        path: 'components/slider',
        title: 'Slider — Pi UI',
        loadComponent: () =>
            import('./pages/slider-demo/slider-demo').then((m) => m.SliderDemoPageComponent),
    },
    {
        path: 'components/autocomplete',
        title: 'Autocomplete — Pi UI',
        loadComponent: () =>
            import('./pages/autocomplete-demo/autocomplete-demo').then(
                (m) => m.AutocompleteDemoPageComponent
            ),
    },
    {
        path: 'components/select',
        title: 'Select — Pi UI',
        loadComponent: () =>
            import('./pages/select-demo/select-demo').then((m) => m.SelectDemoPageComponent),
    },
    {
        path: 'components/date-picker',
        title: 'Date Picker — Pi UI',
        loadComponent: () =>
            import('./pages/date-picker-demo/date-picker-demo').then(
                (m) => m.DatePickerDemoPageComponent
            ),
    },
    {
        path: 'components/time-picker',
        title: 'Time Picker — Pi UI',
        loadComponent: () =>
            import('./pages/time-picker-demo/time-picker-demo').then(
                (m) => m.TimePickerDemoPageComponent
            ),
    },
    {
        path: 'components/table',
        title: 'Table — Pi UI',
        loadComponent: () =>
            import('./pages/table-demo/table-demo').then((m) => m.TableDemoPageComponent),
    },
    {
        path: 'components/statistic',
        title: 'Statistic — Pi UI',
        loadComponent: () =>
            import('./pages/statistic-demo/statistic-demo').then(
                (m) => m.StatisticDemoPageComponent
            ),
    },
    {
        path: 'components/tree',
        title: 'Tree — Pi UI',
        loadComponent: () =>
            import('./pages/tree-demo/tree-demo').then((m) => m.TreeDemoPageComponent),
    },
    {
        path: 'components/tree-svg',
        title: 'Tree SVG — Pi UI',
        loadComponent: () =>
            import('./pages/tree-svg-demo/tree-svg-demo').then((m) => m.TreeSvgDemoPageComponent),
    },
    {
        path: 'components/image',
        title: 'Image — Pi UI',
        loadComponent: () =>
            import('./pages/image-demo/image-demo').then((m) => m.ImageDemoPageComponent),
    },
    {
        path: 'components/carousel',
        title: 'Carousel — Pi UI',
        loadComponent: () =>
            import('./pages/carousel-demo/carousel-demo').then((m) => m.CarouselDemoPageComponent),
    },
    {
        path: 'components/calendar',
        title: 'Calendar — Pi UI',
        loadComponent: () =>
            import('./pages/calendar-demo/calendar-demo').then((m) => m.CalendarDemoPageComponent),
    },
    {
        path: 'components/schedule',
        title: 'Schedule — Pi UI',
        loadComponent: () =>
            import('./pages/schedule-demo/schedule-demo').then((m) => m.ScheduleDemoPageComponent),
    },
    {
        path: 'geo/country-select',
        title: 'Country Select — Pi UI',
        loadComponent: () =>
            import('./pages/country-select-demo/country-select-demo').then(
                (m) => m.CountrySelectDemoPageComponent
            ),
    },
    {
        path: 'geo/nationality-select',
        title: 'Nationality Select — Pi UI',
        loadComponent: () =>
            import('./pages/nationality-select-demo/nationality-select-demo').then(
                (m) => m.NationalitySelectDemoPageComponent
            ),
    },
    {
        path: 'geo/phone-input',
        title: 'Phone Input — Pi UI',
        loadComponent: () =>
            import('./pages/phone-input-demo/phone-input-demo').then(
                (m) => m.PhoneInputDemoPageComponent
            ),
    },
    {
        path: 'geo/address',
        title: 'Address — Pi UI',
        loadComponent: () =>
            import('./pages/address-demo/address-demo').then((m) => m.AddressDemoPageComponent),
    },
    {
        path: 'geo/vn-address-converter',
        title: 'VN Address Converter — Pi UI',
        loadComponent: () =>
            import('./pages/vn-address-converter-demo/vn-address-converter-demo').then(
                (m) => m.VnAddressConverterDemoPageComponent
            ),
    },
    {
        path: 'signal/array',
        title: 'Array Signal — Pi UI',
        loadComponent: () =>
            import('./pages/signal-array-demo/signal-array-demo').then(
                (m) => m.SignalArrayDemoPageComponent
            ),
    },
    {
        path: 'signal/object',
        title: 'Object Signal — Pi UI',
        loadComponent: () =>
            import('./pages/signal-object-demo/signal-object-demo').then(
                (m) => m.SignalObjectDemoPageComponent
            ),
    },
    {
        path: '404',
        title: '404 — Page Not Found — @ng-pi',
        loadComponent: () =>
            import('./pages/not-found/not-found').then((m) => m.NotFoundPageComponent),
    },
    {
        path: '**',
        title: '404 — Page Not Found — @ng-pi',
        loadComponent: () =>
            import('./pages/not-found/not-found').then((m) => m.NotFoundPageComponent),
    },
];
