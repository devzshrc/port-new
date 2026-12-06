import { useState, type FocusEvent, type PointerEvent } from "react";
import { TextMorph } from "torph/react";

/**
 * Text that morphs to a second line on hover or keyboard focus.
 * Hover tier: fires tens of times a visit, so it stays fast (280ms) on the site's strong ease-out, and torph cuts it under reduced motion.
 * Screen readers read torph's hidden copy of the current text; the swap is never announced.
 */
const morph = { duration: 280, ease: "cubic-bezier(0.23, 1, 0.32, 1)", locale: "en" } as const;

export function Morph({ children, className }: { children: string; className?: string }) {
  return <TextMorph {...morph} className={className}>{children}</TextMorph>;
}

export function HoverMorph({ active, idle, hover, className }: { active: boolean; idle: string; hover: string; className?: string }) {
  return <Morph className={className}>{active ? hover : idle}</Morph>;
}

export type IntentHandlers = {
  onPointerEnter: (event: PointerEvent) => void;
  onPointerLeave: () => void;
  onFocus: (event: FocusEvent) => void;
  onBlur: () => void;
};

/** Hover from a mouse or trackpad, or focus from the keyboard. Touch never triggers it, so a tap can't leave text half-swapped. */
export function useHoverIntent(): [boolean, IntentHandlers] {
  const [active, setActive] = useState(false);
  return [active, {
    onPointerEnter: event => { if (event.pointerType === "mouse") setActive(true); },
    onPointerLeave: () => setActive(false),
    onFocus: event => { if ((event.target as Element).matches(":focus-visible")) setActive(true); },
    onBlur: () => setActive(false),
  }];
}
