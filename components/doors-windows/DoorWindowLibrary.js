/**
 * Door and Window Library
 * Predefined standard sizes for quick selection
 */

export const DOOR_SIZES = {
  standard: {
    name: 'Standard Door',
    width: 0.9,
    height: 2.1,
  },
  wide: {
    name: 'Wide Door',
    width: 1.2,
    height: 2.1,
  },
  double: {
    name: 'Double Door',
    width: 1.8,
    height: 2.1,
  },
  rollUp: {
    name: 'Roll-Up Door',
    width: 3.0,
    height: 3.0,
  },
  walkIn: {
    name: 'Walk-In Door',
    width: 0.9,
    height: 2.1,
  },
};

export const WINDOW_SIZES = {
  small: {
    name: 'Small Window',
    width: 0.6,
    height: 0.6,
  },
  standard: {
    name: 'Standard Window',
    width: 1.2,
    height: 0.8,
  },
  large: {
    name: 'Large Window',
    width: 1.8,
    height: 1.2,
  },
  wide: {
    name: 'Wide Window',
    width: 2.4,
    height: 0.8,
  },
  tall: {
    name: 'Tall Window',
    width: 0.9,
    height: 1.5,
  },
};

export const DEFAULT_DOOR_CONFIG = {
  type: 'walkIn',
  width: DOOR_SIZES.standard.width,
  height: DOOR_SIZES.standard.height,
  color: '#1f2937',
  frameColor: '#6b7280',
};

export const DEFAULT_WINDOW_CONFIG = {
  type: 'fixed',
  width: WINDOW_SIZES.standard.width,
  height: WINDOW_SIZES.standard.height,
  frameColor: '#6b7280',
};
