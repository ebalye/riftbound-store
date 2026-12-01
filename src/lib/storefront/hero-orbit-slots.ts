export interface HeroOrbitSlot {
  /** Base horizontal position in percent of hero width */
  leftPct: number;
  /** Base vertical position in percent of hero height */
  topPct: number;
  /** Horizontal drift amplitude in px */
  rx: number;
  /** Vertical drift amplitude in px */
  ry: number;
  /** Orbital angular speed in rad/s */
  speed: number;
  /** Initial phase angle in radians */
  phase: number;
  /** Subtle base rotation in degrees */
  baseRot: number;
  /** Card width tailwind class */
  sizeClass: string;
}

export const HERO_ORBIT_SLOTS: HeroOrbitSlot[] = [
  { leftPct: 4, topPct: 8, rx: 34, ry: 22, speed: 0.34, phase: 0.0, baseRot: -7, sizeClass: "w-24 sm:w-28" },
  { leftPct: 22, topPct: 4, rx: 40, ry: 18, speed: 0.28, phase: 1.1, baseRot: 5, sizeClass: "w-20 sm:w-24 hidden sm:block" },
  { leftPct: 46, topPct: 3, rx: 46, ry: 14, speed: 0.25, phase: 2.3, baseRot: -4, sizeClass: "w-20 sm:w-24 hidden lg:block" },
  { leftPct: 70, topPct: 5, rx: 38, ry: 18, speed: 0.31, phase: 3.4, baseRot: 6, sizeClass: "w-20 sm:w-24 hidden sm:block" },
  { leftPct: 86, topPct: 10, rx: 32, ry: 24, speed: 0.36, phase: 4.5, baseRot: 8, sizeClass: "w-24 sm:w-28" },
  { leftPct: 90, topPct: 40, rx: 22, ry: 44, speed: 0.3, phase: 5.2, baseRot: -6, sizeClass: "w-24 sm:w-28 hidden md:block" },
  { leftPct: 87, topPct: 72, rx: 34, ry: 26, speed: 0.33, phase: 0.8, baseRot: 7, sizeClass: "w-24 sm:w-28" },
  { leftPct: 68, topPct: 78, rx: 42, ry: 18, speed: 0.27, phase: 1.9, baseRot: -5, sizeClass: "w-20 sm:w-24 hidden sm:block" },
  { leftPct: 45, topPct: 80, rx: 48, ry: 16, speed: 0.24, phase: 3.1, baseRot: 4, sizeClass: "w-20 sm:w-24 hidden lg:block" },
  { leftPct: 21, topPct: 77, rx: 40, ry: 20, speed: 0.29, phase: 4.2, baseRot: -6, sizeClass: "w-20 sm:w-24 hidden sm:block" },
  { leftPct: 4, topPct: 71, rx: 34, ry: 26, speed: 0.35, phase: 5.6, baseRot: 6, sizeClass: "w-24 sm:w-28" },
  { leftPct: 2, topPct: 39, rx: 22, ry: 44, speed: 0.31, phase: 2.7, baseRot: -8, sizeClass: "w-24 sm:w-28 hidden md:block" },
];
