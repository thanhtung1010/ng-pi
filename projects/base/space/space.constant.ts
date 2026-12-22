import { PI_SPACE_ALIGN, PI_SPACE_PRESET_SIZE } from './space.types';

export const SIZE_GAP_CLASSES: Record<PI_SPACE_PRESET_SIZE, string> = {
    sm: 'pi-space--gap-sm',
    md: 'pi-space--gap-md',
    lg: 'pi-space--gap-lg',
};

export const ALIGN_CLASSES: Record<PI_SPACE_ALIGN, string> = {
    start: 'pi-space--align-start',
    center: 'pi-space--align-center',
    end: 'pi-space--align-end',
    baseline: 'pi-space--align-baseline',
};
