# Batch 02a — Clean shelf scrolls (RCK-002)

_Requested 2026-12-08 · Shared style block: **TYPEL SHARED STYLE v1** · Prompt: v1_

**Why:** the owner asked (2026-12-08) for the shelf scrolls to fill their shelves and to name their cast words (D-142). The scrolls in the game are cut from the concept painting. They carry its painted counts ("x4", "x1") and slivers of shelf, which show once enlarged, and their seal band sits where the cast word is written. These replace them: a clean, isolated scroll per spell, longer and slimmer (about 4:1) so each fills its shelf's width, with the left half plain for the live cast word.

**Order:** the shelf order, SPELL_ORDER: Slow, Block (Barrier), Wind, Fire, Ice, Shock, Alter, Harvest.

| Field | Value |
|---|---|
| **Kind** | New image |
| **Technical** | 16:9 sheet on flat magenta. Split into 8 files; shipped at about 100 px tall, as `rack_<spell>.png`. |
| **Attach** | `REF-001-C4_spell-rack.jpg` (shelf close-up) |
| **Return as** | `RCK-002_shelf-scrolls_v1.png` |

**Flow prompt (copy all):**

```
TYPEL SHARED STYLE v1: Hand-painted digital fantasy illustration that matches the attached Typel concept art exactly in technique: painterly brushwork with soft blended gradients and fine visible brush texture, confident dark-umber (never pure black) contour lines on object edges, warm saturated colour, storybook-meets-premium-indie-game finish. World: an Arcane Renaissance alchemist-wizard's workshop. Materials: aged polished brass with warm cream highlights and deep umber shadows, round rivets and engraved filigree; dark walnut and mahogany wood with visible grain; warm cream parchment with soft stains; ivory; clear glass with bright rim highlights; dark blackened iron. Lighting: cool blue-violet moonlight from the upper left as a rim light, warm amber candlelight from below on both sides as the fill, strong readable value contrast, soft shadows in crevices. Mood: whimsical, grounded, quietly satirical, mature; neither childish cartoon nor grim and dark.

TASK: Paint a neat set of EIGHT rolled-up spell scrolls, exactly like the coloured scrolls lying on the shelves in the attached image, arranged in two rows of four with clear empty gaps between them, none overlapping. All eight are identical in size, shape, angle and lighting; only the colour and the emblem change. Each one lies horizontally and is about FOUR times as long as it is tall: a tightly rolled parchment scroll whose outer paper is tinted with its colour, with a darker spiral end on the right. A narrow gold ribbon band wraps around it about one third of the way in from the RIGHT end, holding a small round wax seal stamped with a simple emblem. The LEFT half of every scroll is smooth, plain, evenly coloured parchment with no band, seal, marks or writing.

TOP ROW, left to right: 1. soft violet, hourglass emblem. 2. pale periwinkle-silver, shield emblem. 3. leaf green, curling wind-swirl emblem. 4. burnt orange, flame emblem.
BOTTOM ROW, left to right: 5. icy cyan, snowflake emblem. 6. golden lemon yellow, lightning-bolt emblem. 7. dusty rose-pink, feather-quill emblem. 8. amber gold, wheat-sheaf emblem.

BACKGROUND: one perfectly flat, uniform, pure magenta colour (#FF00FF). No shelf, no shadow, no gradient, no glow, no surface.

DO NOT INCLUDE: numbers, counts, labels, letters or any text; magic effects; a shelf or cabinet; overlapping scrolls.
```

**Acceptance criteria:**
- eight scrolls in the right order and colours, separated by magenta;
- all the same size and angle, each about 4× as long as it is tall;
- the band and seal toward the right end, with the left half plain;
- no text or numbers anywhere.

**Expected limitations:**
- colour order may shuffle, which I can re-map;
- Flow may centre the band anyway, which still works if the left part is plain;
- violet and pink sit nearest magenta, so I'll check their edges.
