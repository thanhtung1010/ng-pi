import { PI_ROW_ALIGN, PI_ROW_JUSTIFY } from './grid.types';

export const ROW_ALIGN_CLASSES: Record<PI_ROW_ALIGN, string> = {
    top: 'pi-row--align-top',
    middle: 'pi-row--align-middle',
    bottom: 'pi-row--align-bottom',
    stretch: 'pi-row--align-stretch',
};

export const ROW_JUSTIFY_CLASSES: Record<PI_ROW_JUSTIFY, string> = {
    start: 'pi-row--justify-start',
    center: 'pi-row--justify-center',
    end: 'pi-row--justify-end',
    between: 'pi-row--justify-between',
    around: 'pi-row--justify-around',
    evenly: 'pi-row--justify-evenly',
};
