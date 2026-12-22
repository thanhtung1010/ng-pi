import {
    PI_TYPOGRAPHY_COLOR,
    PI_TYPOGRAPHY_VARIANT,
    PI_TYPOGRAPHY_WEIGHT,
} from './typography.types';

export const VARIANT_CLASSES: Record<PI_TYPOGRAPHY_VARIANT, string> = {
    h1: 'pi-typography--h1',
    h2: 'pi-typography--h2',
    h3: 'pi-typography--h3',
    h4: 'pi-typography--h4',
    h5: 'pi-typography--h5',
    s1: 'pi-typography--s1',
    s2: 'pi-typography--s2',
    s3: 'pi-typography--s3',
    b1: 'pi-typography--b1',
    b2: 'pi-typography--b2',
    b3: 'pi-typography--b3',
    c1: 'pi-typography--c1',
    c2: 'pi-typography--c2',
    subtitle1: 'pi-typography--s1',
    subtitle2: 'pi-typography--s2',
    subtitle3: 'pi-typography--s3',
    body1: 'pi-typography--b1',
    body2: 'pi-typography--b2',
    body3: 'pi-typography--b3',
    caption1: 'pi-typography--c1',
    caption2: 'pi-typography--c2',
};

export const DEFAULT_WEIGHT_BY_VARIANT: Record<PI_TYPOGRAPHY_VARIANT, PI_TYPOGRAPHY_WEIGHT> = {
    h1: 'bold',
    h2: 'bold',
    h3: 'semibold',
    h4: 'semibold',
    h5: 'semibold',
    s1: 'semibold',
    s2: 'semibold',
    s3: 'semibold',
    b1: 'normal',
    b2: 'normal',
    b3: 'normal',
    c1: 'medium',
    c2: 'normal',
    subtitle1: 'semibold',
    subtitle2: 'semibold',
    subtitle3: 'semibold',
    body1: 'normal',
    body2: 'normal',
    body3: 'normal',
    caption1: 'medium',
    caption2: 'normal',
};

export const WEIGHT_CLASSES: Record<PI_TYPOGRAPHY_WEIGHT, string> = {
    normal: 'pi-typography--weight-normal',
    medium: 'pi-typography--weight-medium',
    semibold: 'pi-typography--weight-semibold',
    bold: 'pi-typography--weight-bold',
};

export const COLOR_CLASSES: Record<PI_TYPOGRAPHY_COLOR, string> = {
    primary: 'pi-typography--color-primary',
    secondary: 'pi-typography--color-secondary',
    tertiary: 'pi-typography--color-tertiary',
    disabled: 'pi-typography--color-disabled',
    highlight: 'pi-typography--color-highlight',
    success: 'pi-typography--color-success',
    warning: 'pi-typography--color-warning',
    danger: 'pi-typography--color-danger',
};
