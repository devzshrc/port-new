import { useId, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import {
  IconArrowUpRight, IconBolt, IconBrandGithubFilled, IconBriefcaseFilled, IconCalendarFilled,
  IconChevronDown, IconCloud, IconFileCvFilled, IconForms, IconGitPullRequest, IconMailFilled,
  IconMessageFilled, IconSchool,
} from "@tabler/icons-react";
import { TechLogo } from "./tech-logo";
import { GitHubHeatmap, summarise, useGitHubActivity } from "./github-heatmap";
import { ContactForm } from "./contact-form";
import { Divider, LogoTile, SectionLabel, SiteFooter, SiteHeader, Tile, type TablerIcon, type TileColor } from "./site-chrome";
import obbyLogo from "../assets/brand/obby-logo.svg";
import { Link } from "./link";
import { HoverPreviewProvider, useHoverPreview } from "./hover-preview";
import { HoverMorph, Morph, useHoverIntent } from "./morph-text";
import { tenure } from "../lib/tenure";
import { education, experience, identity, posts, work, type Post } from "../content";
import { published, readingMinutes } from "../lib/site";
import awsLogo from "../assets/logos/aws.svg";
import coolifyLogo from "../assets/stack/coolify.svg";
import typescriptLogo from "../assets/logos/typescript.svg";
import reactLogo from "../assets/logos/react.svg";
import nextLogo from "../assets/logos/nextjs.svg";
import nodeLogo from "../assets/logos/nodejs.svg";
import postgresLogo from "../assets/logos/postgresql.svg";
import cloudflareLogo from "../assets/logos/cloudflare.svg";
import awsMark from "../assets/logos/aws.svg";
import openaiLogo from "../assets/logos/openai.svg";
import figmaLogo from "../assets/logos/figma.svg";

/** Official logos where the product has one; otherwise an icon tile. */
const projectLogos: Record<string, string> = { Obby: obbyLogo };

/** Icon and colour for each project tile. */
const projectTiles: Record<string, { icon: TablerIcon; color: TileColor }> = {
  Docks: { icon: IconGitPullRequest, color: "blue" },
  Schema: { icon: IconForms, color: "violet" },
  "Go Cloud": { icon: IconCloud, color: "blue" },
};

/** Official marks in their own colours (Simple Icons, CC0, plus the multi-colour Figma and AWS marks). */
const tools: { name: string; use: string; logo: string; glow: string }[] = [
  { name: "TypeScript", use: "Every project, front to back.", logo: typescriptLogo, glow: "#3178C6" },
  { name: "React", use: "Interfaces and interaction.", logo: reactLogo, glow: "#61DAFB" },
  { name: "Next.js", use: "Docks and Schema run on it.", logo: nextLogo, glow: "#737373" },
  { name: "Node.js", use: "APIs, jobs and agents.", logo: nodeLogo, glow: "#5FA04E" },
  { name: "PostgreSQL", use: "With Drizzle, for all product data.", logo: postgresLogo, glow: "#4169E1" },
  { name: "Cloudflare", use: "Workers, Hyperdrive, this site.", logo: cloudflareLogo, glow: "#F38020" },
  { name: "AWS", use: "RDS and EC2 at Redstring.", logo: awsMark, glow: "#FF9900" },
  { name: "OpenAI", use: "Matching, review guides, drafts.", logo: openaiLogo, glow: "#737373" },
  { name: "Figma", use: "Flows before code.", logo: figmaLogo, glow: "#A259FF" },
];

type PointerHandlers = { onPointerEnter?: (event: PointerEvent) => void; onPointerMove?: (event: PointerEvent) => void; onPointerLeave?: () => void };

function External({ href, children, className, hover }: { href: string; children: ReactNode; className?: string; hover?: PointerHandlers }) {
  return <a className={className} href={href} target="_blank" rel="noreferrer" {...hover}>{children}<span className="visually-hidden"> (opens in new tab)</span></a>;
}

/** A row that opens in place: tile, title, a dot, a one-line summary, and a chevron. `metaHover` morphs the right-hand meta on hover or focus. */
function Disclosure({ tile, title, summary, meta, metaHover, children, defaultOpen = false }: { tile: ReactNode; title: string; summary: string; meta?: string; metaHover?: string; children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const [intent, intentHandlers] = useHoverIntent();
  const id = useId();
  return <li className="disclosure" data-open={open}>
    <button type="button" className="row-button" id={`${id}-trigger`} aria-expanded={open} aria-controls={`${id}-panel`} onClick={() => setOpen(value => !value)} {...(metaHover ? intentHandlers : {})}>
      {tile}
      <span className="row-text">
        <span className="row-title">{title}</span>
        <span className="row-dot" aria-hidden="true" />
        <span className="row-summary">{summary}</span>
      </span>
      {meta && (metaHover ? <HoverMorph className="row-meta" active={intent} idle={meta} hover={metaHover} /> : <span className="row-meta">{meta}</span>)}
      <IconChevronDown className="row-chevron" size={16} stroke={1.5} aria-hidden="true" />
    </button>
    <div className="row-panel" id={`${id}-panel`} role="region" aria-labelledby={`${id}-trigger`} inert={!open}>
      <div className="row-panel-inner">{children}</div>
    </div>
  </li>;
}

/** A row that goes somewhere. On hover or focus the summary morphs into what clicking will do. */
function ActionRow({ href, external = false, tile, title, summary, hint }: { href: string; external?: boolean; tile: ReactNode; title: string; summary: string; hint: string }) {
  const [intent, intentHandlers] = useHoverIntent();
  const content = <>
    {tile}
    <span className="row-text">
      <span className="row-title">{title}</span>
      <span className="row-dot" aria-hidden="true" />
      <HoverMorph className="row-summary" active={intent} idle={summary} hover={hint} />
    </span>
    <IconArrowUpRight className="row-chevron" size={16} stroke={1.5} aria-hidden="true" />
  </>;
  return <li>
    {external
      ? <a className="row-button" href={href} target="_blank" rel="noreferrer" {...intentHandlers}>{content}<span className="visually-hidden"> (opens in new tab)</span></a>
      : <a className="row-button" href={href} {...intentHandlers}>{content}</a>}
  </li>;
}

/** Proof card. The value morphs when live data lands; the footer morphs into where the card goes. */
function StatCard({ href, tile, title, handle, value, label, foot, footHover }: { href: string; tile: ReactNode; title: string; handle: string; value: string; label: string; foot: string; footHover: string }) {
  const [intent, intentHandlers] = useHoverIntent();
  const external = /^https?:/.test(href);
  const body = <>
    <span className="stat-head">
      {tile}
      <span className="stat-name"><span>{title}</span><span className="stat-handle">{handle}</span></span>
      <IconArrowUpRight className="stat-arrow" size={16} stroke={1.5} aria-hidden="true" />
    </span>
    <Morph className="stat-value">{value}</Morph>
    <span className="stat-label">{label}</span>
    <span className="stat-foot"><HoverMorph active={intent} idle={foot} hover={footHover} /></span>
  </>;
  return external
    ? <a className="stat-card card" href={href} target="_blank" rel="noreferrer" {...intentHandlers}>{body}<span className="visually-hidden"> (opens in new tab)</span></a>
    : <Link className="stat-card card" href={href} intent={intentHandlers}>{body}</Link>;
}

function ProofCards() {
  const { activity, failed } = useGitHubActivity();
  const stats = activity ? summarise(activity) : null;
  const projects = published(work);
  return <div className="stat-grid">
    <StatCard href="https://obby.in" tile={<LogoTile src={obbyLogo} />} title="Obby" handle="obby.in" value="650+" label="people registered" foot="Startup job search agent" footHover="Visit obby.in" />
    <StatCard href="https://github.com/devzshrc" tile={<Tile icon={IconBrandGithubFilled} color="ink" />} title="GitHub" handle="@devzshrc" value={stats ? stats.total.toLocaleString("en-US") : failed ? "—" : "…"} label="contributions / 12 mo" foot={stats ? `${stats.activeDays} active days` : "Live from GitHub"} footHover="Open the profile" />
    <StatCard href="/#built" tile={<Tile icon={IconBolt} color="violet" />} title="Shipped" handle="2026" value={String(projects.length)} label="products live" foot={projects.map(project => project.title).join(", ")} footHover="Jump to the projects" />
  </div>;
}

/** Writing row: the date morphs into the reading time. */
function PostRow({ post }: { post: Post }) {
  const [intent, intentHandlers] = useHoverIntent();
  return <li {...intentHandlers}>
    <Link href={`/blog/${post.slug}`}>{post.title}</Link>
    <HoverMorph className="post-row-meta" active={intent} idle={formatShortDate(post.date)} hover={`${readingMinutes(post.body)} min read`} />
  </li>;
}

export function ReferenceHome() {
  // The floating preview lives only on the intro paragraph's project link.
  const shots = published(work).filter(project => project.title === "Obby").flatMap(project => project.landing ? [project.landing] : []);
  return <HoverPreviewProvider shots={shots}><HomeContent /></HoverPreviewProvider>;
}

function HomeContent() {
  const preview = useHoverPreview();
  const projects = published(work).sort((a, b) => a.order - b.order);
  const obbyLanding = projects.find(project => project.title === "Obby")?.landing;
  const writing = published(posts);
  const booking = identity.socials.find(link => link.network === "cal")?.href;

  return <div className="page">
    <SiteHeader active="/" asHeading />
    <main id="content" className="page-main home">
      <section className="intro" aria-label="Introduction">
        <p>I design and build software end to end, from the first user flow to the API behind it. Right now I’m building <External className="dotted" href="https://obby.in" hover={preview(obbyLanding)}>Obby</External>, a startup job search agent, and working as an AI engineer at <span className="strong">Redstring</span>.</p>
        <p>Need something built? {booking ? <External className="dotted" href={booking}>Book a call</External> : "Get in touch"}, or write to <a className="dotted" href={`mailto:${identity.email}`}>{identity.email}</a>. I also keep <Link className="dotted" href="/blog">notes</Link> on what I learn while building.</p>
      </section>

      <Divider />
      <section aria-labelledby="proof-title">
        <SectionLabel id="proof-title" aside={<p className="section-aside">GitHub numbers are live</p>}>Proof</SectionLabel>
        <ProofCards />
      </section>

      <Divider />
      <section id="built" aria-labelledby="built-title">
        <SectionLabel id="built-title">Things I’ve built</SectionLabel>
        <ul className="rows">
          {projects.map(project => {
            const tile = projectTiles[project.title] ?? { icon: IconBolt, color: "stone" as const };
            const live = project.links?.find(link => link.label === "Live")?.href;
            const github = project.links?.find(link => link.label === "GitHub")?.href;
            const logo = projectLogos[project.title];
            return <Disclosure key={project.href} tile={logo ? <LogoTile src={logo} /> : <Tile icon={tile.icon} color={tile.color} />} title={project.title} summary={project.tagline ?? project.description} defaultOpen={project.title === "Obby"}>
              <p className="row-desc">{project.description}</p>
              {project.landing && <Link className="row-preview" href={project.href}><img src={project.landing.src} alt={`The ${project.title} landing page at ${project.landing.host}`} width="1200" height="750" loading="lazy" /></Link>}
              {project.outcome && <p className="row-outcome">{project.outcome}</p>}
              <div className="row-links">
                {project.caseStudy && <Link className="dotted" href={project.href}>Read the case study</Link>}
                {live && <External className="dotted" href={live}>Open {project.title}</External>}
                {github && <External className="dotted" href={github}>View code</External>}
              </div>
            </Disclosure>;
          })}
        </ul>
      </section>

      <Divider />
      <section id="experience" aria-labelledby="experience-title">
        <SectionLabel id="experience-title">Experience</SectionLabel>
        <ul className="rows">
          {experience.map(entry => <Disclosure key={entry.company} tile={<Tile icon={IconBriefcaseFilled} color="red" />} title={entry.company} summary={entry.role} meta={entry.period.replace(" – ", "–")} metaHover={tenure(entry.period) ?? undefined}>
            {entry.highlights && <ul className="row-points">{entry.highlights.map(item => <li key={item}>{item}</li>)}</ul>}
            {entry.stack && <ul className="row-tools" aria-label="Tools used">{entry.stack.map(tool => <li key={tool} data-tool={tool}>{tool === "AWS" ? <img src={awsLogo} alt="" /> : tool === "Coolify" ? <img src={coolifyLogo} alt="" /> : <TechLogo name={tool === "Vercel AI SDK" ? "Vercel" : tool} />}{tool}</li>)}</ul>}
          </Disclosure>)}
          {education.map(entry => <Disclosure key={entry.institution} tile={<Tile icon={IconSchool} color="blue" />} title={entry.institution} summary={entry.degree.replace("Bachelor of Technology", "B.Tech.")} meta={entry.period.replace(" – ", "–")} metaHover={tenure(entry.period) ?? undefined}>
            <ul className="row-points">{entry.highlights?.map(item => <li key={item}>{item}</li>)}</ul>
          </Disclosure>)}
        </ul>
      </section>

      <Divider />
      <section aria-labelledby="activity-title">
        <SectionLabel id="activity-title">Activity</SectionLabel>
        <div className="section-body"><GitHubHeatmap /></div>
      </section>

      <Divider />
      <section aria-labelledby="tools-title">
        <SectionLabel id="tools-title">Tools I use</SectionLabel>
        <ul className="tool-grid">
          {tools.map(tool => <li key={tool.name} style={{ "--glow": tool.glow } as CSSProperties}>
            <span className="tool-name"><span className="tool-logo" aria-hidden="true"><img src={tool.logo} alt="" width="20" height="20" loading="lazy" /></span>{tool.name}</span>
            <span className="tool-use">{tool.use}</span>
          </li>)}
        </ul>
      </section>

      <Divider />
      <section id="contact" aria-labelledby="contact-title">
        <SectionLabel id="contact-title">Work with me</SectionLabel>
        <ul className="rows">
          {booking && <ActionRow href={booking} external tile={<Tile icon={IconCalendarFilled} color="blue" />} title="Book a call" summary="30 minutes to talk through your product." hint="Pick a time on cal.com" />}
          <ActionRow href={`mailto:${identity.email}`} tile={<Tile icon={IconMailFilled} color="green" />} title="Email me" summary={identity.email} hint="Opens your mail app" />
          <ActionRow href="/resume.pdf" external tile={<Tile icon={IconFileCvFilled} color="orange" />} title="Résumé" summary="One page, PDF." hint="Opens in a new tab" />
          <Disclosure tile={<Tile icon={IconMessageFilled} color="violet" />} title="Send a message" summary="Write here and I’ll reply by email.">
            <ContactForm />
          </Disclosure>
        </ul>
      </section>

      {writing.length > 0 && <>
        <Divider />
        <section id="writing" aria-labelledby="writing-title">
          <SectionLabel id="writing-title" aside={<Link className="section-aside dotted" href="/blog">All writing</Link>}>Writing</SectionLabel>
          <ul className="post-rows">
            {writing.map(post => <PostRow key={post.slug} post={post} />)}
          </ul>
        </section>
      </>}
    </main>
    <SiteFooter />
  </div>;
}

/** "October 22, 2026" → "22-10-2026", for the mono date column. */
export function formatShortDate(date: string) {
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return date;
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(parsed.getDate())}-${pad(parsed.getMonth() + 1)}-${parsed.getFullYear()}`;
}
