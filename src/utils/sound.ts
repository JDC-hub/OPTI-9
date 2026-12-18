export type SoundtrackRegion =
  | 'prologue'
  | 'water'
  | 'earth'
  | 'air'
  | 'free_city'
  | 'fire'
  | 'light_center'
  | 'chaos';

export type SoundtrackAct = SoundtrackRegion;
export type SoundtrackMode = 'ambient' | 'battle' | 'boss';

// Accurate equal-temperament note frequencies (Hz)
const N = {
  _: 0,
  G2: 98.0,
  Gs2: 103.83,
  A2: 110.0,
  Bb2: 116.54,
  B2: 123.47,
  C3: 130.81,
  Cs3: 138.59,
  D3: 146.83,
  Ds3: 155.56,
  E3: 164.81,
  F3: 174.61,
  Fs3: 185.0,
  G3: 196.0,
  Gs3: 207.65,
  A3: 220.0,
  Bb3: 233.08,
  B3: 246.94,
  C4: 261.63,
  Cs4: 277.18,
  D4: 293.66,
  Ds4: 311.13,
  E4: 329.63,
  F4: 349.23,
  Fs4: 369.99,
  G4: 392.0,
  Gs4: 415.3,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  C5: 523.25,
  Cs5: 554.37,
  D5: 587.33,
  Ds5: 622.25,
  E5: 659.25,
  F5: 698.46,
  Fs5: 739.99,
  G5: 783.99,
  Gs5: 830.61,
  A5: 880.0,
  Bb5: 932.33,
  B5: 987.77,
  C6: 1046.5,
  Cs6: 1108.73,
} as const;

type LeadInstrument =
  | 'harp'
  | 'flute'
  | 'lute'
  | 'guzheng'
  | 'celesta'
  | 'horn'
  | 'choir'
  | 'anvil';

interface RegionThemeConfig {
  ambientTitle: string;
  battleTitle: string;
  ambientStepMs: number;
  battleStepMs: number;
  ambientInstrument: LeadInstrument;
  battleInstrument: LeadInstrument;
  ambientWave: OscillatorType;
  battleWave: OscillatorType;
  bassWave: OscillatorType;
  ambientCutoff: number;
  battleCutoff: number;
  hasHarpsichord?: boolean;
  hasFrameDrum?: boolean;
  hasShaker?: boolean;
  hasAnvil?: boolean;
  hasChime?: boolean;
  // 32-step Exploration Arrangement (4 bars of 8 eighth notes)
  ambientBass: number[];
  ambientLead: number[];
  ambientArp: number[];
  ambientPad: number[];
  ambientChime: number[];
  // 32-step Battle Arrangement (driving combat motif)
  battleBass: number[];
  battleLead: number[];
  battleCounter: number[];
  battlePad: number[];
}

const REGION_THEMES: Record<SoundtrackRegion, RegionThemeConfig> = {
  // Prologue — "Lanterns of Valenport": wistful D Dorian harp, harbor bells & hopeful strings
  prologue: {
    ambientTitle: 'Lanterns of Valenport',
    battleTitle: 'Hold the Harbor Span',
    ambientStepMs: 280,
    battleStepMs: 175,
    ambientInstrument: 'harp',
    battleInstrument: 'horn',
    ambientWave: 'triangle',
    battleWave: 'sawtooth',
    bassWave: 'triangle',
    ambientCutoff: 1950,
    battleCutoff: 1850,
    hasHarpsichord: true,
    hasChime: true,
    ambientBass: [
      N.D3, 0, 0, 0, N.A2, 0, 0, 0,
      N.C3, 0, 0, 0, N.G2, 0, 0, 0,
      N.Bb2, 0, 0, 0, N.F3, 0, 0, 0,
      N.A2, 0, 0, 0, N.A2, 0, N.C3, 0,
    ],
    ambientLead: [
      N.D4, 0, N.F4, 0, N.A4, 0, N.G4, N.F4,
      N.E4, 0, N.C4, 0, N.G4, 0, 0, 0,
      N.D4, 0, N.F4, 0, N.A4, 0, N.C5, N.A4,
      N.G4, 0, N.F4, 0, N.E4, 0, 0, 0,
    ],
    ambientArp: [
      N.A3, N.D4, N.F4, N.A4, N.F4, N.D4, N.A3, N.D4,
      N.G3, N.C4, N.E4, N.G4, N.E4, N.C4, N.G3, N.C4,
      N.F3, N.Bb3, N.D4, N.F4, N.D4, N.Bb3, N.F3, N.Bb3,
      N.E3, N.A3, N.C4, N.E4, N.C4, N.A3, N.E3, N.A3,
    ],
    ambientPad: [
      N.D4, 0, 0, 0, 0, 0, 0, 0,
      N.C4, 0, 0, 0, 0, 0, 0, 0,
      N.Bb3, 0, 0, 0, 0, 0, 0, 0,
      N.A3, 0, 0, 0, 0, 0, 0, 0,
    ],
    ambientChime: [
      N.A5, 0, 0, 0, 0, 0, 0, 0,
      N.G5, 0, 0, 0, 0, 0, 0, 0,
      N.F5, 0, 0, 0, 0, 0, 0, 0,
      N.E5, 0, 0, 0, 0, 0, N.A5, 0,
    ],
    battleBass: [
      N.D3, N.D3, N.A3, N.D3, N.D3, N.D3, N.A3, N.C3,
      N.Bb2, N.Bb2, N.F3, N.Bb2, N.C3, N.C3, N.G3, N.C3,
      N.D3, N.D3, N.A3, N.D3, N.F3, N.F3, N.C4, N.F3,
      N.G3, N.G3, N.D4, N.G3, N.A3, N.E3, N.A2, 0,
    ],
    battleLead: [
      N.D5, 0, N.A4, N.D5, N.F5, 0, N.E5, N.D5,
      N.D5, 0, N.Bb4, N.C5, N.D5, 0, N.C5, N.A4,
      N.D5, 0, N.A4, N.F4, N.A4, 0, N.C5, N.D5,
      N.E5, 0, N.D5, N.C5, N.A4, 0, 0, 0,
    ],
    battleCounter: [
      N.F4, 0, N.D4, 0, N.A4, 0, N.G4, 0,
      N.F4, 0, N.D4, 0, N.E4, 0, N.G4, 0,
      N.F4, 0, N.D4, 0, N.C5, 0, N.A4, 0,
      N.Bb4, 0, N.G4, 0, N.E4, 0, N.A4, 0,
    ],
    battlePad: [
      N.D4, 0, 0, 0, 0, 0, 0, 0,
      N.Bb3, 0, 0, 0, N.C4, 0, 0, 0,
      N.D4, 0, 0, 0, N.F4, 0, 0, 0,
      N.G4, 0, 0, 0, N.A4, 0, 0, 0,
    ],
  },

  // Pelagos (Water) — Venetian Maritime Trade Republic: Baroque harpsichord, nautical flute & sea bells
  water: {
    ambientTitle: 'Canals of Pelagos',
    battleTitle: 'Corsair Steel at Dawn',
    ambientStepMs: 255,
    battleStepMs: 165,
    ambientInstrument: 'flute',
    battleInstrument: 'lute',
    ambientWave: 'triangle',
    battleWave: 'triangle',
    bassWave: 'triangle',
    ambientCutoff: 2450,
    battleCutoff: 2400,
    hasHarpsichord: true,
    hasChime: true,
    ambientBass: [
      N.D3, 0, N.A3, 0, N.D3, 0, N.A3, 0,
      N.Bb2, 0, N.F3, 0, N.Bb2, 0, N.F3, 0,
      N.F3, 0, N.C4, 0, N.F3, 0, N.C4, 0,
      N.C3, 0, N.G3, 0, N.A2, 0, N.E3, 0,
    ],
    ambientLead: [
      N.A4, N.D5, N.F5, 0, N.E5, N.D5, N.C5, N.A4,
      N.Bb4, N.D5, N.F5, 0, N.D5, N.C5, N.Bb4, N.A4,
      N.C5, N.F5, N.A5, 0, N.G5, N.F5, N.E5, N.D5,
      N.E5, 0, N.C5, N.G4, N.A4, 0, 0, 0,
    ],
    ambientArp: [
      N.D4, N.F4, N.A4, N.F4, N.D4, N.F4, N.A4, N.F4,
      N.Bb3, N.D4, N.F4, N.D4, N.Bb3, N.D4, N.F4, N.D4,
      N.C4, N.F4, N.A4, N.F4, N.C4, N.F4, N.A4, N.F4,
      N.C4, N.E4, N.G4, N.E4, N.Cs4, N.E4, N.A4, N.E4,
    ],
    ambientPad: [
      N.D4, 0, 0, 0, 0, 0, 0, 0,
      N.Bb3, 0, 0, 0, 0, 0, 0, 0,
      N.F4, 0, 0, 0, 0, 0, 0, 0,
      N.C4, 0, 0, 0, N.A3, 0, 0, 0,
    ],
    ambientChime: [
      0, 0, N.D5, 0, 0, 0, N.A5, 0,
      0, 0, N.F5, 0, 0, 0, N.D5, 0,
      0, 0, N.C6, 0, 0, 0, N.A5, 0,
      0, 0, N.G5, 0, 0, 0, N.E5, 0,
    ],
    battleBass: [
      N.D3, N.A3, N.D3, N.F3, N.D3, N.A3, N.C3, N.A2,
      N.Bb2, N.F3, N.Bb2, N.D3, N.C3, N.G3, N.C3, N.E3,
      N.F3, N.C4, N.F3, N.A3, N.G3, N.D4, N.G3, N.Bb3,
      N.A3, N.E4, N.A3, N.G3, N.F3, N.E3, N.D3, 0,
    ],
    battleLead: [
      N.D5, N.E5, N.F5, 0, N.A5, N.G5, N.F5, N.E5,
      N.D5, N.C5, N.Bb4, N.D5, N.C5, 0, N.G4, N.C5,
      N.A4, N.C5, N.F5, 0, N.G5, N.F5, N.E5, N.D5,
      N.E5, N.F5, N.E5, N.Cs5, N.A4, 0, N.D5, 0,
    ],
    battleCounter: [
      N.A3, 0, N.D4, 0, N.F4, 0, N.E4, 0,
      N.F4, 0, N.D4, 0, N.E4, 0, N.G4, 0,
      N.F4, 0, N.A4, 0, N.Bb4, 0, N.G4, 0,
      N.A4, 0, N.G4, 0, N.E4, 0, N.F4, 0,
    ],
    battlePad: [
      N.D4, 0, 0, 0, 0, 0, 0, 0,
      N.Bb3, 0, 0, 0, N.C4, 0, 0, 0,
      N.F4, 0, 0, 0, N.G4, 0, 0, 0,
      N.A4, 0, 0, 0, 0, 0, 0, 0,
    ],
  },

  // Terravora (Earth) — Ba Sing Se & Silk Road Sandstone Canyons: guzheng/oud, warm brass & frame drums
  earth: {
    ambientTitle: 'Terraces of Terravora',
    battleTitle: 'Siege of the Triple Wall',
    ambientStepMs: 250,
    battleStepMs: 162,
    ambientInstrument: 'guzheng',
    battleInstrument: 'horn',
    ambientWave: 'triangle',
    battleWave: 'sawtooth',
    bassWave: 'sawtooth',
    ambientCutoff: 1750,
    battleCutoff: 1700,
    hasFrameDrum: true,
    hasShaker: true,
    ambientBass: [
      N.E3, 0, 0, N.B3, N.E3, 0, N.D3, 0,
      N.F3, 0, 0, N.C4, N.F3, 0, N.E3, 0,
      N.D3, 0, 0, N.A3, N.D3, 0, N.C3, 0,
      N.E3, 0, N.B2, 0, N.E3, 0, 0, 0,
    ],
    ambientLead: [
      N.E4, N.F4, N.Gs4, 0, N.B4, N.A4, N.Gs4, N.F4,
      N.F4, N.Gs4, N.A4, 0, N.C5, N.B4, N.A4, N.Gs4,
      N.D4, N.F4, N.A4, 0, N.Gs4, N.F4, N.E4, N.D4,
      N.E4, 0, N.Gs4, N.B4, N.E5, 0, 0, 0,
    ],
    ambientArp: [
      N.B3, N.E4, N.Gs4, N.E4, N.B3, N.E4, N.Gs4, N.E4,
      N.C4, N.F4, N.A4, N.F4, N.C4, N.F4, N.A4, N.F4,
      N.A3, N.D4, N.F4, N.D4, N.A3, N.D4, N.F4, N.D4,
      N.B3, N.E4, N.Gs4, N.B4, N.Gs4, N.E4, N.B3, 0,
    ],
    ambientPad: [
      N.E3, 0, 0, 0, 0, 0, 0, 0,
      N.F3, 0, 0, 0, 0, 0, 0, 0,
      N.D3, 0, 0, 0, 0, 0, 0, 0,
      N.E3, 0, 0, 0, 0, 0, 0, 0,
    ],
    ambientChime: [
      N.E5, 0, 0, 0, N.B5, 0, 0, 0,
      N.F5, 0, 0, 0, N.C6, 0, 0, 0,
      N.D5, 0, 0, 0, N.A5, 0, 0, 0,
      N.Gs5, 0, 0, 0, N.E5, 0, 0, 0,
    ],
    battleBass: [
      N.E3, N.E3, N.B3, N.E3, N.F3, N.E3, N.D3, N.E3,
      N.F3, N.F3, N.C4, N.F3, N.Gs3, N.F3, N.E3, N.D3,
      N.D3, N.D3, N.A3, N.D3, N.E3, N.D3, N.C3, N.D3,
      N.E3, N.E3, N.Gs3, N.B3, N.E3, N.B2, N.E3, 0,
    ],
    battleLead: [
      N.E5, 0, N.F5, N.Gs5, N.B5, 0, N.Gs5, N.F5,
      N.A5, 0, N.Gs5, N.F5, N.E5, 0, N.D5, N.F5,
      N.A4, N.D5, N.F5, 0, N.E5, N.D5, N.C5, N.B4,
      N.E5, 0, N.Gs4, N.B4, N.E5, 0, 0, 0,
    ],
    battleCounter: [
      N.B3, 0, N.E4, 0, N.Gs4, 0, N.F4, 0,
      N.C4, 0, N.F4, 0, N.A4, 0, N.Gs4, 0,
      N.A3, 0, N.D4, 0, N.F4, 0, N.E4, 0,
      N.B3, 0, N.Gs4, 0, N.E4, 0, N.B4, 0,
    ],
    battlePad: [
      N.E3, 0, 0, 0, 0, 0, 0, 0,
      N.F3, 0, 0, 0, 0, 0, 0, 0,
      N.D3, 0, 0, 0, 0, 0, 0, 0,
      N.E3, 0, 0, 0, 0, 0, 0, 0,
    ],
  },

  // Aetheris (Air) — Floating Alabaster Sky Archipelago: dreamy Lydian flute, celesta & soaring sky-horns
  air: {
    ambientTitle: 'Hymn of the Cloudspires',
    battleTitle: 'Tempest Above the Crown',
    ambientStepMs: 265,
    battleStepMs: 158,
    ambientInstrument: 'celesta',
    battleInstrument: 'flute',
    ambientWave: 'sine',
    battleWave: 'triangle',
    bassWave: 'sine',
    ambientCutoff: 3200,
    battleCutoff: 2900,
    hasChime: true,
    ambientBass: [
      N.F3, 0, 0, 0, N.C4, 0, 0, 0,
      N.G3, 0, 0, 0, N.D4, 0, 0, 0,
      N.E3, 0, 0, 0, N.B3, 0, 0, 0,
      N.F3, 0, 0, 0, N.C4, 0, N.G3, 0,
    ],
    ambientLead: [
      N.A4, 0, N.C5, N.E5, N.B4, 0, N.A4, N.G4,
      N.B4, 0, N.D5, N.G5, N.E5, 0, N.D5, 0,
      N.G4, 0, N.B4, N.E5, N.D5, 0, N.C5, N.B4,
      N.A4, 0, N.C5, 0, N.F5, 0, 0, 0,
    ],
    ambientArp: [
      N.C4, N.F4, N.A4, N.C5, N.E5, N.C5, N.A4, N.F4,
      N.D4, N.G4, N.B4, N.D5, N.G5, N.D5, N.B4, N.G4,
      N.B3, N.E4, N.G4, N.B4, N.E5, N.B4, N.G4, N.E4,
      N.C4, N.F4, N.A4, N.C5, N.A4, N.F4, N.C4, N.G4,
    ],
    ambientPad: [
      N.F4, 0, 0, 0, 0, 0, 0, 0,
      N.G4, 0, 0, 0, 0, 0, 0, 0,
      N.E4, 0, 0, 0, 0, 0, 0, 0,
      N.F4, 0, 0, 0, 0, 0, 0, 0,
    ],
    ambientChime: [
      N.C6, 0, 0, 0, N.B5, 0, 0, 0,
      N.G5, 0, 0, 0, N.D5, 0, 0, 0,
      N.E5, 0, 0, 0, N.B5, 0, 0, 0,
      N.A5, 0, 0, 0, N.F5, 0, 0, 0,
    ],
    battleBass: [
      N.F3, N.C4, N.F3, N.A3, N.F3, N.C4, N.G3, N.B3,
      N.G3, N.D4, N.G3, N.B3, N.G3, N.D4, N.F3, N.A3,
      N.E3, N.B3, N.E3, N.G3, N.A3, N.E4, N.A3, N.C4,
      N.D4, N.A4, N.G3, N.D4, N.F3, N.C4, N.F3, 0,
    ],
    battleLead: [
      N.F5, N.G5, N.A5, N.B5, N.C6, 0, N.B5, N.A5,
      N.G5, N.A5, N.B5, 0, N.D5, N.E5, N.G5, N.B5,
      N.E5, N.G5, N.B5, 0, N.A5, N.G5, N.E5, N.C5,
      N.D5, N.F5, N.B5, N.G5, N.F5, 0, N.C6, 0,
    ],
    battleCounter: [
      N.A4, 0, N.C5, 0, N.E5, 0, N.B4, 0,
      N.B4, 0, N.D5, 0, N.G5, 0, N.D5, 0,
      N.G4, 0, N.B4, 0, N.E5, 0, N.C5, 0,
      N.A4, 0, N.G4, 0, N.F4, 0, N.A4, 0,
    ],
    battlePad: [
      N.F4, 0, 0, 0, 0, 0, 0, 0,
      N.G4, 0, 0, 0, 0, 0, 0, 0,
      N.E4, 0, 0, 0, N.A4, 0, 0, 0,
      N.D4, 0, N.G4, 0, N.F4, 0, 0, 0,
    ],
  },

  // Vaelor (Free City) — Sovereign Medieval Guild-Republic: Mixolydian bard lute, cheerful bells & chivalry
  free_city: {
    ambientTitle: 'Ballad of the Free Guilds',
    battleTitle: 'Steel of the Free Companies',
    ambientStepMs: 240,
    battleStepMs: 160,
    ambientInstrument: 'lute',
    battleInstrument: 'horn',
    ambientWave: 'triangle',
    battleWave: 'triangle',
    bassWave: 'triangle',
    ambientCutoff: 2500,
    battleCutoff: 2250,
    hasHarpsichord: true,
    hasShaker: true,
    ambientBass: [
      N.G3, 0, N.D3, 0, N.G3, 0, N.D3, 0,
      N.F3, 0, N.C3, 0, N.F3, 0, N.C3, 0,
      N.C3, 0, N.G3, 0, N.D3, 0, N.A3, 0,
      N.G3, 0, N.D3, 0, N.G3, 0, N.F3, 0,
    ],
    ambientLead: [
      N.G4, N.B4, N.D5, 0, N.B4, N.A4, N.G4, N.F4,
      N.F4, N.A4, N.C5, 0, N.A4, N.G4, N.F4, N.E4,
      N.E4, N.G4, N.C5, 0, N.D5, N.C5, N.B4, N.A4,
      N.G4, 0, N.D5, N.B4, N.G4, 0, 0, 0,
    ],
    ambientArp: [
      N.D4, N.G4, N.B4, N.G4, N.D4, N.G4, N.B4, N.G4,
      N.C4, N.F4, N.A4, N.F4, N.C4, N.F4, N.A4, N.F4,
      N.E4, N.G4, N.C5, N.G4, N.Fs4, N.A4, N.D5, N.A4,
      N.D4, N.G4, N.B4, N.D5, N.B4, N.G4, N.D4, 0,
    ],
    ambientPad: [
      N.G3, 0, 0, 0, 0, 0, 0, 0,
      N.F3, 0, 0, 0, 0, 0, 0, 0,
      N.C4, 0, 0, 0, N.D4, 0, 0, 0,
      N.G3, 0, 0, 0, 0, 0, 0, 0,
    ],
    ambientChime: [
      N.D5, 0, 0, 0, N.G5, 0, 0, 0,
      N.C5, 0, 0, 0, N.F5, 0, 0, 0,
      N.E5, 0, 0, 0, N.D5, 0, 0, 0,
      N.B4, 0, 0, 0, N.G5, 0, 0, 0,
    ],
    battleBass: [
      N.G3, N.G3, N.D3, N.G3, N.F3, N.F3, N.C3, N.F3,
      N.C3, N.C3, N.G3, N.C3, N.D3, N.D3, N.A3, N.D3,
      N.G3, N.G3, N.B2, N.D3, N.F3, N.F3, N.A2, N.C3,
      N.C3, N.E3, N.D3, N.Fs3, N.G3, N.D3, N.G2, 0,
    ],
    battleLead: [
      N.G4, N.B4, N.D5, N.G5, N.F5, 0, N.D5, N.C5,
      N.E5, 0, N.C5, N.G4, N.D5, 0, N.B4, N.A4,
      N.G4, N.B4, N.D5, N.G5, N.F5, 0, N.C5, N.A4,
      N.G5, 0, N.Fs5, N.D5, N.G5, 0, 0, 0,
    ],
    battleCounter: [
      N.B3, 0, N.D4, 0, N.A3, 0, N.C4, 0,
      N.G3, 0, N.E4, 0, N.A3, 0, N.D4, 0,
      N.B3, 0, N.G4, 0, N.A3, 0, N.F4, 0,
      N.G4, 0, N.A4, 0, N.B4, 0, N.D5, 0,
    ],
    battlePad: [
      N.G3, 0, 0, 0, N.F3, 0, 0, 0,
      N.C4, 0, 0, 0, N.D4, 0, 0, 0,
      N.G3, 0, 0, 0, N.F3, 0, 0, 0,
      N.C4, 0, N.D4, 0, N.G4, 0, 0, 0,
    ],
  },

  // Pyrothar (Fire) — Colossal Volcanic Cinder Crescent: smoldering forge anvils, fiery brass & driving embers
  fire: {
    ambientTitle: 'Embers of the Crescent Forge',
    battleTitle: 'Fury of the Caldera',
    ambientStepMs: 255,
    battleStepMs: 152,
    ambientInstrument: 'anvil',
    battleInstrument: 'horn',
    ambientWave: 'sawtooth',
    battleWave: 'sawtooth',
    bassWave: 'sawtooth',
    ambientCutoff: 1500,
    battleCutoff: 1950,
    hasFrameDrum: true,
    hasShaker: true,
    hasAnvil: true,
    ambientBass: [
      N.E3, 0, N.E3, 0, N.B2, 0, N.E3, 0,
      N.F3, 0, N.F3, 0, N.C3, 0, N.F3, 0,
      N.G3, 0, N.D3, 0, N.F3, 0, N.C3, 0,
      N.E3, 0, N.B2, 0, N.E3, 0, N.D3, 0,
    ],
    ambientLead: [
      N.E4, 0, N.Gs4, N.B4, N.C5, 0, N.B4, N.Gs4,
      N.F4, 0, N.A4, N.C5, N.B4, 0, N.Gs4, N.F4,
      N.G4, 0, N.B4, N.D5, N.C5, 0, N.A4, N.F4,
      N.E4, 0, N.F4, N.Gs4, N.E4, 0, 0, 0,
    ],
    ambientArp: [
      N.E3, N.B3, N.E4, N.Gs4, N.E4, N.B3, N.E3, N.B3,
      N.F3, N.C4, N.F4, N.A4, N.F4, N.C4, N.F3, N.C4,
      N.G3, N.D4, N.G4, N.B4, N.F4, N.C4, N.F3, N.C4,
      N.E3, N.B3, N.Gs4, N.B4, N.Gs4, N.E4, N.B3, 0,
    ],
    ambientPad: [
      N.E3, 0, 0, 0, 0, 0, 0, 0,
      N.F3, 0, 0, 0, 0, 0, 0, 0,
      N.G3, 0, 0, 0, N.F3, 0, 0, 0,
      N.E3, 0, 0, 0, 0, 0, 0, 0,
    ],
    ambientChime: [
      N.E5, 0, 0, 0, 0, 0, N.B5, 0,
      N.F5, 0, 0, 0, 0, 0, N.C6, 0,
      N.D5, 0, 0, 0, N.A5, 0, 0, 0,
      N.Gs5, 0, 0, 0, N.E5, 0, 0, 0,
    ],
    battleBass: [
      N.E3, N.E3, N.E3, N.F3, N.E3, N.E3, N.Gs3, N.E3,
      N.F3, N.F3, N.F3, N.G3, N.F3, N.F3, N.E3, N.D3,
      N.E3, N.E3, N.B3, N.E3, N.C3, N.C3, N.D3, N.D3,
      N.E3, N.F3, N.Gs3, N.B3, N.E3, N.B2, N.E3, 0,
    ],
    battleLead: [
      N.E5, N.E5, N.F5, N.Gs5, N.B5, 0, N.Gs5, N.F5,
      N.E5, 0, N.D5, N.F5, N.Gs5, 0, N.F5, N.D5,
      N.E5, N.Gs5, N.B5, 0, N.C6, N.B5, N.A5, N.F5,
      N.Gs5, 0, N.F5, N.D5, N.E5, 0, 0, 0,
    ],
    battleCounter: [
      N.B3, 0, N.E4, 0, N.Gs4, 0, N.E4, 0,
      N.C4, 0, N.F4, 0, N.A4, 0, N.F4, 0,
      N.B3, 0, N.E4, 0, N.C4, 0, N.D4, 0,
      N.E4, 0, N.Gs4, 0, N.B4, 0, N.E5, 0,
    ],
    battlePad: [
      N.E3, 0, 0, 0, 0, 0, 0, 0,
      N.F3, 0, 0, 0, 0, 0, 0, 0,
      N.E3, 0, 0, 0, N.C4, 0, N.D4, 0,
      N.E4, 0, 0, 0, 0, 0, 0, 0,
    ],
  },

  // Solis-Aurelia (Center of the Light) — Radiant Dawn Sanctum: majestic C Major harp, choir & paladin brass
  light_center: {
    ambientTitle: 'Dawn Over Solis-Aurelia',
    battleTitle: 'Radiance Unbroken',
    ambientStepMs: 270,
    battleStepMs: 164,
    ambientInstrument: 'choir',
    battleInstrument: 'horn',
    ambientWave: 'triangle',
    battleWave: 'triangle',
    bassWave: 'triangle',
    ambientCutoff: 2800,
    battleCutoff: 2600,
    hasHarpsichord: true,
    hasChime: true,
    ambientBass: [
      N.C3, 0, 0, 0, N.G3, 0, 0, 0,
      N.G3, 0, 0, 0, N.D4, 0, 0, 0,
      N.A3, 0, 0, 0, N.E4, 0, 0, 0,
      N.F3, 0, 0, 0, N.G3, 0, 0, 0,
    ],
    ambientLead: [
      N.C5, 0, N.E5, N.G5, N.A5, 0, N.G5, N.E5,
      N.D5, 0, N.G5, N.B5, N.A5, 0, N.G5, 0,
      N.E5, 0, N.C5, N.A4, N.C5, 0, N.E5, N.D5,
      N.C5, 0, N.F5, N.E5, N.D5, 0, 0, 0,
    ],
    ambientArp: [
      N.C4, N.E4, N.G4, N.C5, N.E5, N.C5, N.G4, N.E4,
      N.B3, N.D4, N.G4, N.B4, N.D5, N.B4, N.G4, N.D4,
      N.A3, N.C4, N.E4, N.A4, N.C5, N.A4, N.E4, N.C4,
      N.F3, N.A3, N.C4, N.F4, N.G3, N.B3, N.D4, N.G4,
    ],
    ambientPad: [
      N.C4, 0, 0, 0, 0, 0, 0, 0,
      N.B3, 0, 0, 0, 0, 0, 0, 0,
      N.A3, 0, 0, 0, 0, 0, 0, 0,
      N.F4, 0, 0, 0, N.G4, 0, 0, 0,
    ],
    ambientChime: [
      N.C6, 0, 0, 0, N.G5, 0, 0, 0,
      N.B5, 0, 0, 0, N.D5, 0, 0, 0,
      N.A5, 0, 0, 0, N.E5, 0, 0, 0,
      N.F5, 0, 0, 0, N.G5, 0, N.C6, 0,
    ],
    battleBass: [
      N.C3, N.C3, N.G3, N.C3, N.G3, N.G3, N.D4, N.G3,
      N.A3, N.A3, N.E4, N.A3, N.F3, N.F3, N.C4, N.G3,
      N.C3, N.E3, N.G3, N.C4, N.F3, N.A3, N.G3, N.B3,
      N.A3, N.E3, N.F3, N.G3, N.C3, N.G3, N.C3, 0,
    ],
    battleLead: [
      N.C5, 0, N.G4, N.C5, N.E5, 0, N.G5, N.E5,
      N.D5, 0, N.B4, N.G4, N.A4, 0, N.B4, N.D5,
      N.E5, 0, N.G5, N.C6, N.A5, 0, N.G5, N.E5,
      N.F5, 0, N.D5, N.B4, N.C5, 0, 0, 0,
    ],
    battleCounter: [
      N.E4, 0, N.G4, 0, N.C5, 0, N.B4, 0,
      N.C5, 0, N.A4, 0, N.F4, 0, N.D4, 0,
      N.G4, 0, N.E5, 0, N.F5, 0, N.D5, 0,
      N.C5, 0, N.B4, 0, N.G4, 0, N.C5, 0,
    ],
    battlePad: [
      N.C4, 0, 0, 0, N.G4, 0, 0, 0,
      N.A4, 0, 0, 0, N.F4, 0, 0, 0,
      N.C4, 0, 0, 0, N.F4, 0, N.G4, 0,
      N.A4, 0, N.G4, 0, N.C5, 0, 0, 0,
    ],
  },

  // Umbral Maelstrom & Abyssal Chaos Spire — Cosmic breach, harmonic minor arpeggios & ominous brass
  chaos: {
    ambientTitle: 'Echoes of the Umbral Maelstrom',
    battleTitle: 'Shatter the Abyssal Veil',
    ambientStepMs: 260,
    battleStepMs: 150,
    ambientInstrument: 'choir',
    battleInstrument: 'horn',
    ambientWave: 'triangle',
    battleWave: 'sawtooth',
    bassWave: 'sawtooth',
    ambientCutoff: 1900,
    battleCutoff: 2150,
    hasChime: true,
    hasFrameDrum: true,
    ambientBass: [
      N.Cs3, 0, 0, N.Gs3, N.Cs3, 0, 0, 0,
      N.A2, 0, 0, N.E3, N.A2, 0, 0, 0,
      N.Fs3, 0, 0, N.Cs4, N.Gs3, 0, 0, 0,
      N.Cs3, 0, N.Gs2, 0, N.Cs3, 0, 0, 0,
    ],
    ambientLead: [
      N.Cs5, 0, N.E5, N.Gs5, N.A5, 0, N.Gs5, N.E5,
      N.Ds5, 0, N.C5, N.Gs4, N.A4, 0, N.E4, 0,
      N.Fs4, 0, N.A4, N.Cs5, N.C5, 0, N.Gs4, N.Fs4,
      N.E4, 0, N.Ds4, N.C4, N.Cs4, 0, 0, 0,
    ],
    ambientArp: [
      N.Cs4, N.E4, N.Gs4, N.Cs5, N.Gs4, N.E4, N.Cs4, N.E4,
      N.A3, N.Cs4, N.E4, N.A4, N.E4, N.Cs4, N.A3, N.E4,
      N.Fs3, N.A3, N.Cs4, N.Fs4, N.Gs3, N.C4, N.Ds4, N.Gs4,
      N.Cs4, N.E4, N.Gs4, N.C5, N.Gs4, N.E4, N.Cs4, 0,
    ],
    ambientPad: [
      N.Cs4, 0, 0, 0, 0, 0, 0, 0,
      N.A3, 0, 0, 0, 0, 0, 0, 0,
      N.Fs3, 0, 0, 0, N.Gs3, 0, 0, 0,
      N.Cs4, 0, 0, 0, 0, 0, 0, 0,
    ],
    ambientChime: [
      N.Cs6, 0, 0, 0, N.G5, 0, 0, 0,
      N.A5, 0, 0, 0, N.E5, 0, 0, 0,
      N.Fs5, 0, 0, 0, N.C6, 0, 0, 0,
      N.Gs5, 0, 0, 0, N.Cs5, 0, 0, 0,
    ],
    battleBass: [
      N.Cs3, N.Cs3, N.Gs3, N.Cs3, N.A2, N.A2, N.E3, N.A2,
      N.Fs3, N.Fs3, N.Cs4, N.Fs3, N.Gs3, N.Gs3, N.C4, N.Gs3,
      N.Cs3, N.Cs3, N.E3, N.Gs3, N.A2, N.Cs3, N.E3, N.A3,
      N.Fs3, N.A3, N.Gs3, N.C4, N.Cs3, N.Gs2, N.Cs3, 0,
    ],
    battleLead: [
      N.Cs5, N.E5, N.Gs5, 0, N.A5, N.Gs5, N.E5, N.Ds5,
      N.Cs5, 0, N.A4, N.Cs5, N.C5, 0, N.Gs4, N.E4,
      N.Fs4, N.A4, N.Cs5, N.E5, N.Ds5, 0, N.C5, N.Gs4,
      N.A5, 0, N.Gs5, N.C5, N.Cs5, 0, 0, 0,
    ],
    battleCounter: [
      N.Gs4, 0, N.Cs5, 0, N.E4, 0, N.A4, 0,
      N.Cs4, 0, N.Fs4, 0, N.Ds4, 0, N.Gs4, 0,
      N.E4, 0, N.Gs4, 0, N.A4, 0, N.Cs5, 0,
      N.Fs4, 0, N.Ds4, 0, N.C4, 0, N.Cs5, 0,
    ],
    battlePad: [
      N.Cs4, 0, 0, 0, N.A3, 0, 0, 0,
      N.Fs3, 0, 0, 0, N.Gs3, 0, 0, 0,
      N.Cs4, 0, 0, 0, N.A3, 0, 0, 0,
      N.Fs3, 0, N.Gs3, 0, N.Cs4, 0, 0, 0,
    ],
  },
};

export function continentToSoundtrackRegion(
  continentId: string | undefined | null
): SoundtrackRegion {
  switch (continentId) {
    case 'water':
      return 'water';
    case 'earth':
      return 'earth';
    case 'air':
      return 'air';
    case 'free_city':
      return 'free_city';
    case 'fire':
      return 'fire';
    case 'light_center':
      return 'light_center';
    case 'chaos':
      return 'chaos';
    default:
      return 'water';
  }
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicMasterGain: GainNode | null = null;
  private musicCompressor: DynamicsCompressorNode | null = null;
  private trackBus: GainNode | null = null;
  private reverbSendGain: GainNode | null = null;
  private activeTrackNodes: Set<AudioScheduledSourceNode> = new Set();
  private musicTimer: number | null = null;
  private stepIdx = 0;
  private activeRegion: SoundtrackRegion = 'prologue';
  private activeMode: SoundtrackMode = 'ambient';

  public enabled = true;
  public musicEnabled = true;

  private ensureAudioGraph(ctx: AudioContext) {
    if (!this.musicMasterGain || !this.musicCompressor) {
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.setValueAtTime(-16, ctx.currentTime);
      comp.knee.setValueAtTime(14, ctx.currentTime);
      comp.ratio.setValueAtTime(4, ctx.currentTime);
      comp.attack.setValueAtTime(0.012, ctx.currentTime);
      comp.release.setValueAtTime(0.22, ctx.currentTime);

      const master = ctx.createGain();
      master.gain.setValueAtTime(this.musicEnabled ? 0.6 : 0.0001, ctx.currentTime);

      master.connect(comp);
      comp.connect(ctx.destination);
      this.musicMasterGain = master;
      this.musicCompressor = comp;
    }
  }

  private ensureTrackBus(ctx: AudioContext): GainNode | null {
    if (!this.musicMasterGain) return null;
    if (this.trackBus) return this.trackBus;

    const bus = ctx.createGain();
    bus.gain.setValueAtTime(1.0, ctx.currentTime);
    bus.connect(this.musicMasterGain);

    // Track-scoped cathedral delay-reverb so switching to battle cleanly cuts off ambient echoes
    const delay = ctx.createDelay(1.0);
    delay.delayTime.setValueAtTime(0.24, ctx.currentTime);
    const feedback = ctx.createGain();
    feedback.gain.setValueAtTime(0.26, ctx.currentTime);
    const damp = ctx.createBiquadFilter();
    damp.type = 'lowpass';
    damp.frequency.setValueAtTime(2200, ctx.currentTime);
    const wet = ctx.createGain();
    wet.gain.setValueAtTime(0.22, ctx.currentTime);
    const reverbSend = ctx.createGain();
    reverbSend.gain.setValueAtTime(1.0, ctx.currentTime);

    reverbSend.connect(delay);
    delay.connect(damp);
    damp.connect(feedback);
    feedback.connect(delay);
    damp.connect(wet);
    wet.connect(bus);

    this.trackBus = bus;
    this.reverbSendGain = reverbSend;
    return bus;
  }

  private flushCurrentTrackAudio() {
    const ctx = this.ctx;
    const oldBus = this.trackBus;
    const oldRev = this.reverbSendGain;
    this.trackBus = null;
    this.reverbSendGain = null;

    if (ctx && oldBus) {
      const now = ctx.currentTime;
      try {
        oldBus.gain.cancelScheduledValues(now);
        oldBus.gain.setValueAtTime(Math.max(0.0001, oldBus.gain.value), now);
        oldBus.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);
      } catch {
        // ignore ramp failures
      }
      window.setTimeout(() => {
        try {
          oldBus.disconnect();
        } catch {
          // ignore
        }
        try {
          oldRev?.disconnect();
        } catch {
          // ignore
        }
      }, 45);
    }

    if (ctx && this.activeTrackNodes.size > 0) {
      const stopAt = ctx.currentTime + 0.025;
      this.activeTrackNodes.forEach((node) => {
        try {
          node.stop(stopAt);
        } catch {
          // already stopped
        }
      });
      this.activeTrackNodes.clear();
    }
  }

  private ensureCtx(): AudioContext | null {
    if ((!this.enabled && !this.musicEnabled) || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx) {
      this.ensureAudioGraph(this.ctx);
      if (this.ctx.state === 'suspended') {
        this.ctx
          .resume()
          .then(() => {
            if (this.musicEnabled && this.musicTimer === null) {
              this.startMusicLoop();
            }
          })
          .catch(() => {});
      }
    }
    return this.ctx;
  }

  public unlockAudio() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    if (this.musicEnabled && ctx.state === 'running' && this.musicTimer === null) {
      this.startMusicLoop();
    }
  }

  public getTrackTitle(): string {
    const cfg = REGION_THEMES[this.activeRegion] ?? REGION_THEMES.water;
    if (this.activeMode === 'boss') return `${cfg.battleTitle} (Boss)`;
    if (this.activeMode === 'battle') return `${cfg.battleTitle} (Battle)`;
    return cfg.ambientTitle;
  }

  public setSoundtrack(
    region: SoundtrackRegion,
    modeOrIsBoss: SoundtrackMode | boolean = 'ambient'
  ) {
    const nextMode: SoundtrackMode =
      typeof modeOrIsBoss === 'boolean'
        ? modeOrIsBoss
          ? 'boss'
          : 'ambient'
        : modeOrIsBoss;

    const resolvedRegion: SoundtrackRegion = REGION_THEMES[region] ? region : 'water';
    const regionChanged = this.activeRegion !== resolvedRegion;
    const modeChanged = this.activeMode !== nextMode;
    this.activeRegion = resolvedRegion;
    this.activeMode = nextMode;

    if (regionChanged || modeChanged) {
      this.stepIdx = 0;
      if (this.musicTimer !== null) {
        window.clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
      this.flushCurrentTrackAudio();
    }
    if (this.musicEnabled && this.ctx && this.ctx.state === 'running' && this.musicTimer === null) {
      this.startMusicLoop();
    }
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (this.ctx && this.musicMasterGain) {
      this.musicMasterGain.gain.setTargetAtTime(
        enabled ? 0.6 : 0.0001,
        this.ctx.currentTime,
        0.04
      );
    }
    if (!enabled) {
      this.stopMusic();
    } else {
      const ctx = this.ensureCtx();
      if (ctx && ctx.state === 'running') {
        this.startMusicLoop();
      }
    }
  }

  public stopMusic() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.flushCurrentTrackAudio();
  }

  private getCurrentStepMs(cfg: RegionThemeConfig): number {
    if (this.activeMode === 'boss') {
      return Math.max(135, Math.round(cfg.battleStepMs * 0.9));
    }
    if (this.activeMode === 'battle') {
      return cfg.battleStepMs;
    }
    return cfg.ambientStepMs;
  }

  private startMusicLoop() {
    if (this.musicTimer !== null || !this.musicEnabled || !this.ctx) return;
    const cfg = REGION_THEMES[this.activeRegion] ?? REGION_THEMES.water;
    const interval = this.getCurrentStepMs(cfg);
    if (this.ctx.state === 'running') {
      this.playMusicStep();
    }
    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      this.playMusicStep();
    }, interval);
  }

  private playInstrumentNote(
    ctx: AudioContext,
    instrument: LeadInstrument,
    freq: number,
    now: number,
    stepSec: number,
    cutoffHz: number
  ) {
    switch (instrument) {
      case 'harp':
        this.scheduleMusicTone(ctx, freq, now, stepSec * 2.5, 'triangle', 0.13, cutoffHz, 0.008, true);
        this.scheduleMusicTone(ctx, freq * 2, now, stepSec * 1.1, 'sine', 0.035, 3600, 0.005, true);
        break;
      case 'flute':
        this.scheduleMusicTone(ctx, freq, now, stepSec * 2.2, 'sine', 0.145, cutoffHz, 0.045, true);
        this.scheduleMusicTone(ctx, freq * 1.003, now, stepSec * 2.1, 'triangle', 0.032, 2400, 0.06, true);
        break;
      case 'lute':
        this.scheduleMusicTone(ctx, freq, now, stepSec * 1.45, 'triangle', 0.14, cutoffHz, 0.006, true);
        this.scheduleMusicTone(ctx, freq * 2, now, stepSec * 0.5, 'triangle', 0.042, 3400, 0.004, false);
        break;
      case 'guzheng':
        this.scheduleMusicTone(ctx, freq, now, stepSec * 1.9, 'sawtooth', 0.095, cutoffHz, 0.005, true);
        this.scheduleMusicTone(ctx, freq, now, stepSec * 2.2, 'triangle', 0.08, 2400, 0.008, true);
        break;
      case 'celesta':
        this.scheduleMusicTone(ctx, freq, now, stepSec * 2.8, 'sine', 0.13, 4600, 0.005, true);
        this.scheduleMusicTone(ctx, freq * 2, now, stepSec * 1.7, 'sine', 0.055, 5800, 0.005, true);
        break;
      case 'horn':
        this.scheduleMusicTone(ctx, freq, now, stepSec * 1.9, 'sawtooth', 0.115, cutoffHz, 0.025, true);
        this.scheduleMusicTone(ctx, freq * 0.996, now, stepSec * 1.9, 'triangle', 0.075, cutoffHz * 0.9, 0.03, false);
        break;
      case 'choir':
        this.scheduleMusicTone(ctx, freq, now, stepSec * 3.1, 'triangle', 0.11, cutoffHz, 0.08, true);
        this.scheduleMusicTone(ctx, freq * 1.004, now, stepSec * 3.1, 'sine', 0.085, 2200, 0.09, true);
        break;
      case 'anvil':
        this.scheduleMusicTone(ctx, freq, now, stepSec * 1.8, 'sawtooth', 0.105, cutoffHz, 0.008, true);
        this.scheduleMusicTone(ctx, freq * 1.5, now, stepSec * 0.9, 'sine', 0.05, 3800, 0.004, true);
        break;
    }
  }

  private playMusicStep() {
    const ctx = this.ctx;
    if (!ctx || !this.musicEnabled || !this.musicMasterGain) return;
    const cfg = REGION_THEMES[this.activeRegion] ?? REGION_THEMES.water;
    const now = ctx.currentTime;
    const stepSec = this.getCurrentStepMs(cfg) * 0.001;
    const idx = this.stepIdx % 32;
    this.stepIdx = (this.stepIdx + 1) % 4096;

    const isCombat = this.activeMode === 'battle' || this.activeMode === 'boss';
    const isBoss = this.activeMode === 'boss';

    if (!isCombat) {
      // ==================== AMBIENT EXPLORATION FANTASY ARRANGEMENT ====================
      const bassFreq = cfg.ambientBass[idx];
      const leadFreq = cfg.ambientLead[idx];
      const arpFreq = cfg.ambientArp[idx];
      const padFreq = cfg.ambientPad[idx];
      const chimeFreq = cfg.ambientChime[idx];

      if (bassFreq > 0) {
        this.scheduleMusicTone(ctx, bassFreq, now, stepSec * 3.2, cfg.bassWave, 0.135, 620, 0.03, false);
        this.scheduleMusicTone(ctx, bassFreq * 0.5, now, stepSec * 3.4, 'sine', 0.09, 340, 0.04, false);
      }

      if (leadFreq > 0) {
        this.playInstrumentNote(ctx, cfg.ambientInstrument, leadFreq, now, stepSec, cfg.ambientCutoff);
      }

      if (arpFreq > 0) {
        this.scheduleMusicTone(
          ctx,
          arpFreq,
          now + 0.01,
          stepSec * 1.45,
          cfg.hasHarpsichord ? 'triangle' : 'sine',
          cfg.hasHarpsichord ? 0.052 : 0.042,
          cfg.ambientCutoff,
          0.008,
          true
        );
      }

      if (padFreq > 0) {
        this.scheduleMusicTone(ctx, padFreq, now, stepSec * 7.8, 'sine', 0.072, 920, 0.25, true);
        this.scheduleMusicTone(ctx, padFreq * 1.498, now, stepSec * 7.5, 'sine', 0.042, 1100, 0.3, true);
      }

      if (chimeFreq > 0 && cfg.hasChime) {
        this.scheduleMusicTone(ctx, chimeFreq, now + 0.015, stepSec * 3.2, 'sine', 0.068, 4800, 0.008, true);
      }

      if (cfg.hasFrameDrum && (idx % 8 === 0 || idx % 8 === 3 || idx % 8 === 6)) {
        this.scheduleFrameDrum(ctx, now, idx % 8 === 0 ? 0.14 : 0.08, 132, 54);
      }
      if (cfg.hasShaker && idx % 2 === 1 && this.trackBus) {
        this.scheduleNoiseBurst(ctx, now, 0.032, 4600, 0.018, this.trackBus, true);
      }
      if (cfg.hasAnvil && idx % 8 === 4) {
        this.scheduleMusicTone(ctx, N.E5 * 2, now, stepSec * 1.1, 'sine', 0.035, 5200, 0.003, true);
      }
    } else {
      // ==================== DEDICATED BATTLE / BOSS MUSIC ARRANGEMENT ====================
      const bassFreq = cfg.battleBass[idx];
      const leadFreq = cfg.battleLead[idx];
      const counterFreq = cfg.battleCounter[idx];
      const padFreq = cfg.battlePad[idx];

      // Driving orchestral battle bass + sub punch
      if (bassFreq > 0) {
        this.scheduleMusicTone(ctx, bassFreq, now, stepSec * 1.35, 'sawtooth', isBoss ? 0.145 : 0.125, 760, 0.012, false);
        this.scheduleMusicTone(ctx, bassFreq * 0.5, now, stepSec * 1.4, 'triangle', 0.11, 420, 0.015, false);
        if (isBoss && idx % 2 === 0) {
          this.scheduleMusicTone(ctx, bassFreq * 1.498, now + 0.012, stepSec * 0.9, 'sawtooth', 0.065, 980, 0.014, false);
        }
      }

      // Heroic battle lead voice
      if (leadFreq > 0) {
        this.playInstrumentNote(ctx, cfg.battleInstrument, leadFreq, now, stepSec, cfg.battleCutoff);
        if (isBoss) {
          // Bold octave doubling on strong beats in boss battles
          this.scheduleMusicTone(ctx, leadFreq * 0.5, now, stepSec * 1.5, 'sawtooth', 0.055, 1350, 0.02, false);
        }
      }

      // Staccato battle strings / counter-ostinato
      if (counterFreq > 0) {
        this.scheduleMusicTone(ctx, counterFreq, now + 0.008, stepSec * 1.25, 'triangle', 0.078, 2100, 0.012, true);
      }

      // Sustained battle chord pad
      if (padFreq > 0) {
        this.scheduleMusicTone(ctx, padFreq, now, stepSec * 5.2, 'triangle', 0.06, 1100, 0.1, true);
      }

      // Driving RPG battle percussion: kick, crisp snare & hi-hat energy
      if (idx % 4 === 0 || (isBoss && idx % 8 === 6)) {
        this.scheduleFrameDrum(ctx, now, isBoss ? 0.23 : 0.19, 136, 46);
      }
      if ((idx % 4 === 2 || (isBoss && idx % 8 === 7)) && this.trackBus) {
        // Snare crack
        this.scheduleNoiseBurst(ctx, now, 0.075, 2200, isBoss ? 0.072 : 0.058, this.trackBus, true);
      }
      if (idx % 2 === 1 && this.trackBus) {
        // Battle hi-hat / shaker propulsion
        this.scheduleNoiseBurst(ctx, now, 0.028, 6200, 0.026, this.trackBus, true);
      }
      if (cfg.hasAnvil && idx % 4 === 2) {
        this.scheduleMusicTone(ctx, N.B5, now, stepSec * 0.9, 'sine', 0.045, 5600, 0.003, true);
      }
    }
  }

  private scheduleMusicTone(
    ctx: AudioContext,
    freq: number,
    startTime: number,
    durationSec: number,
    wave: OscillatorType,
    peakGain: number,
    cutoffHz: number,
    attackSec = 0.02,
    sendReverb = false
  ) {
    const bus = this.ensureTrackBus(ctx);
    if (!bus) return;
    try {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, startTime);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(cutoffHz, startTime);

      const dur = Math.max(0.09, durationSec);
      const atk = Math.min(attackSec, dur * 0.42);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(peakGain, startTime + atk);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(bus);
      if (sendReverb && this.reverbSendGain) {
        gain.connect(this.reverbSendGain);
      }
      this.activeTrackNodes.add(osc);
      osc.onended = () => {
        this.activeTrackNodes.delete(osc);
      };
      osc.start(startTime);
      osc.stop(startTime + dur + 0.04);
    } catch {
      // ignore audio scheduling failure
    }
  }

  private scheduleFrameDrum(
    ctx: AudioContext,
    startTime: number,
    peakGain: number,
    startHz = 148,
    endHz = 58
  ) {
    const bus = this.ensureTrackBus(ctx);
    if (!bus) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(startHz, startTime);
      osc.frequency.exponentialRampToValueAtTime(endHz, startTime + 0.14);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.19);
      osc.connect(gain);
      gain.connect(bus);
      this.activeTrackNodes.add(osc);
      osc.onended = () => {
        this.activeTrackNodes.delete(osc);
      };
      osc.start(startTime);
      osc.stop(startTime + 0.21);
    } catch {
      // ignore
    }
  }

  private scheduleNoiseBurst(
    ctx: AudioContext,
    startTime: number,
    durationSec: number,
    filterHz: number,
    peakGain: number,
    dest: AudioNode,
    isTrackMusic = false
  ) {
    try {
      const sampleCount = Math.max(128, Math.floor(ctx.sampleRate * durationSec));
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(filterHz, startTime);
      filter.Q.setValueAtTime(1.1, startTime);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(peakGain, startTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      if (isTrackMusic) {
        this.activeTrackNodes.add(src);
        src.onended = () => {
          this.activeTrackNodes.delete(src);
        };
      }
      src.start(startTime);
    } catch {
      // ignore
    }
  }

  // Steel blade impact with crisp metallic ring on crits
  public playHit(isCrit = false) {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = isCrit ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(isCrit ? 480 : 260, now);
    osc.frequency.exponentialRampToValueAtTime(isCrit ? 110 : 78, now + 0.095);
    gain.gain.setValueAtTime(isCrit ? 0.16 : 0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.115);

    this.scheduleNoiseBurst(ctx, now, isCrit ? 0.09 : 0.055, isCrit ? 3200 : 2100, isCrit ? 0.11 : 0.055, ctx.destination);

    if (isCrit) {
      const ring = ctx.createOscillator();
      const ringGain = ctx.createGain();
      ring.type = 'sine';
      ring.frequency.setValueAtTime(1180, now);
      ring.frequency.exponentialRampToValueAtTime(890, now + 0.14);
      ringGain.gain.setValueAtTime(0.075, now);
      ringGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      ring.connect(ringGain);
      ringGain.connect(ctx.destination);
      ring.start(now);
      ring.stop(now + 0.16);
    }
  }

  public playSkill(type: 'swordsman' | 'mage' | 'light' | 'sword' | 'staff' | 'dual' = 'mage') {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const isSword = type === 'swordsman' || type === 'sword';
    const isLight = type === 'light' || type === 'dual';
    const freqs = isSword ? [310, 560, 740] : isLight ? [440, 659.25, 880, 1174.66] : [392, 587.33, 783.99];
    if (isSword) {
      this.scheduleNoiseBurst(ctx, now, 0.11, 2600, 0.085, ctx.destination);
    }
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = isSword ? 'sawtooth' : 'triangle';
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(isSword ? 1900 : 2800, now + idx * 0.035);
      osc.frequency.setValueAtTime(f, now + idx * 0.035);
      osc.frequency.exponentialRampToValueAtTime(f * (isSword ? 1.18 : 1.32), now + idx * 0.035 + 0.16);
      gain.gain.setValueAtTime(0.068, now + idx * 0.035);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.035 + 0.19);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.035);
      osc.stop(now + idx * 0.035 + 0.2);
    });
  }

  public playUpgrade() {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.scheduleNoiseBurst(ctx, now, 0.045, 3600, 0.09, ctx.destination);
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.055);
      gain.gain.setValueAtTime(i === 0 ? 0.12 : 0.085, now + i * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.24);
    });
  }

  public playStaggerBreak() {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.scheduleNoiseBurst(ctx, now, 0.22, 1600, 0.16, ctx.destination);
    [220, 146.83, 98].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq * 1.4, now + idx * 0.04);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.65, now + idx * 0.04 + 0.25);
      gain.gain.setValueAtTime(0.11, now + idx * 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.04 + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.04);
      osc.stop(now + idx * 0.04 + 0.3);
    });
    [1318.5, 1567.98].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + 0.03 + i * 0.05);
      gain.gain.setValueAtTime(0.075, now + 0.03 + i * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + 0.03 + i * 0.05);
      osc.stop(now + 0.36);
    });
  }

  public playGuardParry() {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.scheduleNoiseBurst(ctx, now, 0.06, 4400, 0.11, ctx.destination);
    [987.77, 1479.98].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.015);
      osc.frequency.exponentialRampToValueAtTime(f * 0.94, now + 0.22);
      gain.gain.setValueAtTime(0.11, now + i * 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.015);
      osc.stop(now + 0.27);
    });
  }

  public playComboProc() {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [587.33, 880, 1174.66].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.035);
      osc.frequency.exponentialRampToValueAtTime(f * 1.12, now + i * 0.035 + 0.14);
      gain.gain.setValueAtTime(0.09, now + i * 0.035);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.035 + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.035);
      osc.stop(now + i * 0.035 + 0.2);
    });
  }

  public playHeal() {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 987.77].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.05);
      gain.gain.setValueAtTime(0.075, now + i * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.05);
      osc.stop(now + i * 0.05 + 0.24);
    });
  }

  public playCoin() {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [1046.5, 1396.91].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.045);
      gain.gain.setValueAtTime(0.07, now + i * 0.045);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.045);
      osc.stop(now + i * 0.045 + 0.18);
    });
  }

  public playChestFanfare() {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.07);
      gain.gain.setValueAtTime(0.095, now + i * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.36);
    });
  }

  public playClick() {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(380, now + 0.038);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  }
}

export const sound = new SoundEngine();
