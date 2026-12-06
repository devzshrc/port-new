import type { ComponentType, ReactNode } from "react";
import { IconBrandGithub, IconBrandInstagram, IconBrandLinkedin, IconBrandX } from "@tabler/icons-react";
import avatar from "../assets/devashish-portrait.webp";
import { identity } from "../content";
import { Link } from "./link";

export type TileColor = "blue" | "orange" | "green" | "red" | "violet" | "stone" | "ink";
export type TablerIcon = ComponentType<{ className?: string; size?: number | string; stroke?: number | string; "aria-hidden"?: boolean | "true" }>;

/** A glossy square: vertical gradient, an inset ring with an offset, a soft drop shadow, and a white glyph. */
export function Tile({ icon: Icon, color, size = "md" }: { icon: TablerIcon; color: TileColor; size?: "sm" | "md" }) {
  return <span className={`tile tile-${size}`} data-color={color} aria-hidden="true"><Icon className="tile-glyph" stroke={2} aria-hidden="true" /></span>;
}

/** A product's own mark at tile size. The artwork keeps its official shape and colours; only the tile shadow is added. */
export function LogoTile({ src, size = "md" }: { src: string; size?: "sm" | "md" }) {
  return <img className={`logo-tile tile-${size}`} src={src} alt="" width={size === "md" ? 32 : 24} height={size === "md" ? 32 : 24} />;
}

/** A row of dots, used between sections. */
export function Divider() {
  return <div className="dots-divider" aria-hidden="true" />;
}

export function SectionLabel({ children, id, aside }: { children: ReactNode; id?: string; aside?: ReactNode }) {
  return <div className="section-label-row">
    <h2 id={id} className="section-label">{children}</h2>
    {aside}
  </div>;
}

const nav = [
  { label: "Home", href: "/" },
  { label: "Writing", href: "/blog" },
  { label: "Now", href: "/now" },
];

/** Name, handle and three links. `active` is the current section's href. On the homepage the name is the page's h1. */
export function SiteHeader({ active, asHeading = false }: { active?: string; asHeading?: boolean }) {
  const name = <Link href="/" className="site-name" ariaLabel={asHeading ? undefined : `${identity.name}, home`}>
    <img className="site-avatar" src={avatar} alt="" width="24" height="24" />
    <span>{identity.name} <span className="site-aka">aka</span> <em>devzshrc</em></span>
  </Link>;
  return <header className="site-top">
    {asHeading ? <h1 className="site-heading">{name}</h1> : name}
    <nav className="site-nav" aria-label="Primary navigation">
      {nav.map(item => <Link key={item.href} href={item.href} className={active === item.href ? "is-active" : undefined} ariaCurrent={active === item.href ? "page" : undefined}>{item.label}</Link>)}
    </nav>
  </header>;
}

const socialIcons: Record<string, TablerIcon> = { x: IconBrandX, github: IconBrandGithub, linkedin: IconBrandLinkedin, instagram: IconBrandInstagram };

/** Signature, social links and a credit line. Same on every page. */
export function SiteFooter() {
  const socials = identity.socials.filter(link => link.network in socialIcons);
  return <footer className="site-footer">
    <Divider />
    <p className="signature" aria-hidden="true">Devashish</p>
    <nav className="footer-socials" aria-label="Social profiles">
      {socials.map(link => {
        const Icon = socialIcons[link.network]!;
        return <a key={link.network} href={link.href} target="_blank" rel="noreferrer"><Icon size={14} stroke={1.5} aria-hidden="true" />{link.label}<span className="visually-hidden"> (opens in new tab)</span></a>;
      })}
    </nav>
    <p className="footer-note">Designed and built by {identity.name} with Bun and React. Layout inspired by <a className="dotted" href="https://www.manuarora.in" target="_blank" rel="noreferrer">Manu Arora</a>.</p>
    <p className="footer-note">© {new Date().getFullYear()} {identity.name} · <Link href="/design-system" className="dotted">Design system</Link></p>
  </footer>;
}
