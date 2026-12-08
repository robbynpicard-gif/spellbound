import layout from './keyart.json';

/**
 * D-140 (owner): the Grand Wizard's remark bubble is never on the battlefield.
 * It sits in the top-right corner beside the TYPEL plaque: entirely right of
 * the field (keyart `field`), inside the 1920 × 1080 frame, above the spell
 * shelf. Pure (no Phaser), so it can be tested.
 */
const FRAME_W = 1920;
const FIELD = (layout as unknown as { field: { x: number; y: number; w: number; h: number } }).field;
const FIELD_RIGHT = FIELD.x + FIELD.w;
const MARGIN = 10;
/** The bubble's tail reaches this far left of its body. */
export const REMARK_TAIL = 16;
/** Padding the bubble adds around its text (left + right). */
export const REMARK_PAD = 34;
/** Text wrap width that keeps the bubble (and its tail) in the right-hand column. */
export const REMARK_WRAP = FRAME_W - FIELD_RIGHT - REMARK_TAIL - 2 * MARGIN - REMARK_PAD;

/** Centre of a bubble `w` × `h` (tail included on its left). */
export function remarkAnchor(w: number, h: number): { x: number; y: number } {
  const x = Math.min(FRAME_W - MARGIN - w / 2, Math.max(FIELD_RIGHT + REMARK_TAIL + MARGIN + w / 2, (FIELD_RIGHT + FRAME_W) / 2));
  return { x, y: MARGIN + h / 2 };
}

/** The field's right edge (for tests). */
export const REMARK_FIELD_RIGHT = FIELD_RIGHT;
