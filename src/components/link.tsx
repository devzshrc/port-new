import type { MouseEvent, ReactNode } from "react";
import type { IntentHandlers } from "./morph-text";

/** Client-side navigation: same-origin paths swap pages without a reload, everything else behaves like a normal link. */
export const navigateEvent = "app:navigate";

export function navigate(href: string) {
  const url = new URL(href, window.location.origin);
  if (url.origin !== window.location.origin || (url.hash && url.pathname === window.location.pathname)) {
    if (url.origin === window.location.origin) window.location.hash = url.hash;
    else window.open(url.href, "_blank", "noreferrer");
    return;
  }
  if (url.hash) {
    window.location.href = url.href;
    return;
  }
  window.history.pushState({}, "", url);
  window.dispatchEvent(new Event(navigateEvent));
}

export function Link({ href, children, className, ariaLabel, ariaCurrent, intent }: { href: string; children: ReactNode; className?: string; ariaLabel?: string; ariaCurrent?: "page"; intent?: IntentHandlers })  {
  const external = /^(https?:|mailto:)/.test(href);
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (external || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (new URL(href, window.location.origin).hash) return;
    event.preventDefault();
    navigate(href);
  };
  return <a href={href} className={className} aria-label={ariaLabel} aria-current={ariaCurrent} {...intent} onClick={onClick} target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined}>{children}</a>;
}

