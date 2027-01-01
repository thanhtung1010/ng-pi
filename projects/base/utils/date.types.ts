import { PI_DATE_VALUE_FORMAT } from './date.constant';

export type PiDateValueFormat =
    (typeof PI_DATE_VALUE_FORMAT)[keyof typeof PI_DATE_VALUE_FORMAT];
