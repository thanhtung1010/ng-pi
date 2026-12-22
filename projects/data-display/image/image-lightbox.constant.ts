import { IPiImageTransform } from './image.types';

export const MIN_SCALE = 0.5;
export const MAX_SCALE = 5;
export const SCALE_STEP = 0.25;

export const INITIAL_TRANSFORM: IPiImageTransform = {
    scale: 1,
    rotate: 0,
    flipX: false,
    flipY: false,
    translateX: 0,
    translateY: 0,
};
