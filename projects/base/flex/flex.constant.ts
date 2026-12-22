import {
    PI_FLEX_ALIGN,
    PI_FLEX_GAP_PRESET,
    PI_FLEX_JUSTIFY,
} from './flex.types';

export const JUSTIFY_CLASSES: Record<PI_FLEX_JUSTIFY, string> = {
    start: 'pi-flex--justify-start',
    center: 'pi-flex--justify-center',
    end: 'pi-flex--justify-end',
    between: 'pi-flex--justify-between',
    'space-between': 'pi-flex--justify-between',
    around: 'pi-flex--justify-around',
    evenly: 'pi-flex--justify-evenly',
};

export const ALIGN_CLASSES: Record<PI_FLEX_ALIGN, string> = {
    start: 'pi-flex--align-start',
    center: 'pi-flex--align-center',
    end: 'pi-flex--align-end',
    stretch: 'pi-flex--align-stretch',
    baseline: 'pi-flex--align-baseline',
};

export const GAP_PRESET_CLASSES: Record<PI_FLEX_GAP_PRESET, string> = {
    sm: 'pi-flex--gap-sm',
    md: 'pi-flex--gap-md',
    lg: 'pi-flex--gap-lg',
};
