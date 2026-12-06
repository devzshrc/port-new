import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from "react";

/**
 * A floating screenshot that follows the pointer over a project link.
 * Mouse and trackpad only: it is decorative (aria-hidden), and touch, keyboard and screen readers reach the same page through the link itself.
 */

type Shot = { src: string; host: string };
type Handlers = { onPointerEnter: (event: PointerEvent) => void; onPointerMove: (event: PointerEvent) => void; onPointerLeave: () => void };
type Bind = (shot: Shot | undefined) => Partial<Handlers>;

const PreviewContext = createContext<Bind>(() => ({}));
export const useHoverPreview = () => useContext(PreviewContext);

const width = 320;
const offset = { x: 18, y: 22 };
const follow = 0.22; // share of the remaining distance covered each frame: a short, soft trail behind the pointer

export function HoverPreviewProvider({ shots, children }: { shots: Shot[]; children: ReactNode }) {
  const [enabled, setEnabled] = useState(false);
  const [active, setActive] = useState<Shot | null>(null);
  const frame = useRef<HTMLDivElement>(null);
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });
  const raf = useRef(0);
  const reduced = useRef(false);

  // Only where a fine pointer can hover. Re-checked if the input changes (a tablet with a trackpad).
  useEffect(() => {
    const pointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => { setEnabled(pointer.matches); reduced.current = motion.matches; };
    sync();
    pointer.addEventListener("change", sync);
    motion.addEventListener("change", sync);
    return () => { pointer.removeEventListener("change", sync); motion.removeEventListener("change", sync); };
  }, []);

  // Warm the cache once the page is idle, so the first hover shows a finished image.
  useEffect(() => {
    if (!enabled) return;
    const load = () => shots.forEach(shot => { const image = new Image(); image.decoding = "async"; image.src = shot.src; });
    const idle = window.requestIdleCallback ?? ((callback: () => void) => window.setTimeout(callback, 1200));
    const handle = idle(load);
    return () => (window.cancelIdleCallback ?? window.clearTimeout)(handle as number);
  }, [enabled, shots]);

  const place = useCallback((x: number, y: number) => {
    const node = frame.current;
    if (!node) return;
    // Flip to the other side of the pointer near the right or bottom edge, so the card never leaves the viewport.
    const height = node.offsetHeight || width * 0.7;
    const flipX = x + offset.x + width > window.innerWidth - 8;
    const flipY = y + offset.y + height > window.innerHeight - 8;
    const left = flipX ? x - offset.x - width : x + offset.x;
    const top = flipY ? y - offset.y - height : y + offset.y;
    node.style.transform = `translate3d(${Math.round(left)}px, ${Math.round(top)}px, 0)`;
    // Grow out of the corner nearest the pointer.
    const card = node.firstElementChild as HTMLElement | null;
    if (card) card.style.transformOrigin = `${flipY ? "bottom" : "top"} ${flipX ? "right" : "left"}`;
  }, []);

  const tick = useCallback(() => {
    const dx = target.current.x - current.current.x;
    const dy = target.current.y - current.current.y;
    current.current.x += dx * follow;
    current.current.y += dy * follow;
    place(current.current.x, current.current.y);
    raf.current = Math.abs(dx) + Math.abs(dy) > 0.3 ? requestAnimationFrame(tick) : 0;
  }, [place]);

  const moveTo = useCallback((x: number, y: number, snap: boolean) => {
    target.current = { x, y };
    if (snap || reduced.current) {
      current.current = { x, y };
      place(x, y);
      return;
    }
    if (!raf.current) raf.current = requestAnimationFrame(tick);
  }, [place, tick]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const bind = useCallback<Bind>(shot => {
    if (!enabled || !shot) return {};
    return {
      onPointerEnter: event => { if (event.pointerType !== "mouse") return; moveTo(event.clientX, event.clientY, true); setActive(shot); },
      // Moving again after a scroll brings the card back without leaving and re-entering.
      onPointerMove: event => { if (event.pointerType !== "mouse") return; moveTo(event.clientX, event.clientY, false); setActive(shot); },
      onPointerLeave: () => setActive(null),
    };
  }, [enabled, moveTo]);

  // Hide on scroll: the pointer stops over different content and the card would point at the wrong thing.
  useEffect(() => {
    if (!active) return;
    const hide = () => setActive(null);
    window.addEventListener("scroll", hide, { passive: true });
    return () => window.removeEventListener("scroll", hide);
  }, [active]);

  const value = useMemo(() => bind, [bind]);

  return <PreviewContext.Provider value={value}>
    {children}
    {enabled && <div ref={frame} className="hover-preview" aria-hidden="true">
      <div className="hover-preview-card" data-visible={active !== null}>
        <div className="hover-preview-shots">
          {shots.map(shot => <img key={shot.src} src={shot.src} alt="" width="1200" height="750" decoding="async" data-active={active?.src === shot.src} />)}
        </div>
        <p className="hover-preview-host">{shots.map(shot => <span key={shot.host} data-active={active?.host === shot.host}>{shot.host}</span>)}</p>
      </div>
    </div>}
  </PreviewContext.Provider>;
}
