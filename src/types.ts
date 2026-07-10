export type InteractionMode = 'repel' | 'attract' | 'vortex' | 'gravity_flow' | 'none';

export interface ColorPalette {
  id: string;
  name: string;
  colors: string[]; // List of hex/rgba colors
  background: string;
  glowColor: string;
}

export interface AppSettings {
  particleCount: number;
  colorTheme: string;
  beatSpeed: number;
  interactionMode: InteractionMode;
  interactionRadius: number;
  particleSize: number;
  heartScale: number;
  gravity: number;
  springStiffness: number;
  damping: number;
  sparkleRate: number; // probability of particles brightening up randomly
  isBeating: boolean;
  soundEnabled: boolean;
  isBirthdayMode: boolean;
  // Customizable details
  language: 'zh' | 'en';
  birthdayName: string;
  birthdayAge: number;
  blessingZh: string;
  blessingEn: string;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  // Normalized target position relative to heart center
  hx: number;
  hy: number;
  // Unique speed/offset factors for individual natural flow
  speedOffset: number;
  sizeOffset: number;
  alpha: number;
  baseAlpha: number;
  color: string;
  glow: boolean;
}
