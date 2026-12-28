import pkg from '../../../../../../package.json';

export const SITE_URL = 'https://ng-pi.tfe.id.vn';
export const LIBRARY_VERSION = pkg.version;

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
