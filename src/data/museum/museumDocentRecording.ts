export type MuseumDocentRecording = {
  src: string;
  duration: number;
  cues: {at: number; text: string}[];
  /** A voice change coincides with a caption. 0 is the tour guide, 1 Jon, 2 Kit. */
  speakers?: {at: number; actor: 0 | 1 | 2}[];
  /** Mouth opening every 50 ms, from rest (0) to full (1). */
  mouth?: number[];
};

// One hex digit per frame keeps the speech envelope compact. The actor can
// follow the same delivery when the visitor prefers captions in silence.
export const envelope = (hex: string) => Array.from(hex, digit => Number.parseInt(digit, 16) / 15);
