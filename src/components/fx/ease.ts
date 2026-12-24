/** Shared easing curves — use these everywhere for a consistent feel. */
export const EASE_EXPO = [0.16, 1, 0.3, 1] as const;
export const EASE_SILK = [0.22, 1, 0.36, 1] as const;
export const EASE_IN_OUT = [0.76, 0, 0.24, 1] as const;

/** Spring presets for useSpring / transition. */
export const SPRING_SOFT = { stiffness: 120, damping: 22, mass: 0.6 };
export const SPRING_TILT = { stiffness: 180, damping: 18, mass: 0.5 };
export const SPRING_SCROLL = { stiffness: 90, damping: 24, mass: 0.4 };
