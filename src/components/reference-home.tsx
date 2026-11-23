import { useState, type ReactNode } from "react";
import { CalendarDays, Globe, Users } from "lucide-react";
import { Highlighter } from "./ui/highlighter";
import { TechLogo } from "./tech-logo";
import { GitHubHeatmap } from "./github-heatmap";
import { ContactForm } from "./contact-form";
import { ThemeToggle } from "./theme-toggle";
import { LeetCodeWidget } from "./leetcode-widget";
import { education, experience, identity, posts, work } from "../content";
import { published } from "../lib/site";
import awsLogo from "../assets/stack/aws.svg";
import coolifyLogo from "../assets/stack/coolify.svg";
import claudeLogo from "../assets/stack/claude.svg";
import openaiLogo from "../assets/stack/openai.svg";
import figmaLogo from "../assets/stack/figma.svg";
import doopLogo from "../assets/stack/doop.png";
import cloudflareLogo from "../assets/stack/cloudflare.svg";
import postgresqlLogo from "../assets/stack/postgresql.svg";
import betterauthLogo from "../assets/stack/betterauth.svg";
import clerkLogo from "../assets/stack/clerk.svg";
import zodLogo from "../assets/stack/zod.svg";
import reactLogo from "../assets/stack/react.svg";
import nextdotjsLogo from "../assets/stack/nextdotjs.svg";
import trpcLogo from "../assets/stack/trpc.svg";
import bannerAsset from "../assets/city-scene.webp";
import docksPreview from "../assets/case-studies/docks-preview.jpg";
import orbiterPreview from "../assets/case-studies/orbiter-current.png";
import schemaPreview from "../assets/case-studies/schema-preview.jpg";

const projectPreviews: Record<string, string> = { Docks: docksPreview, Orbiter: orbiterPreview, Schema: schemaPreview };

const contactNetworks = ["instagram", "x", "github", "linkedin", "cal"];

function SocialIcon({ network }: { network: string }) {
  if (network === "instagram") return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".6" fill="currentColor" /></svg>;
  if (network === "github") return <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" /></svg>;
  if (network === "linkedin") return <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" /></svg>;
  if (network === "x") return <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" /></svg>;
  return <CalendarDays size={14} aria-hidden="true" />;
}

function Keyword({ children, color }: { children: ReactNode; color: string }) {
  const [size, setSize] = useState("");
  const measure = (element: HTMLElement) => {
    const rect = element.getBoundingClientRect();
    setSize(`${Math.round(rect.width)} × ${Math.round(rect.height)}`);
  };
  return <span className={`intro-keyword keyword-${color}`} data-size={size} onMouseEnter={event => measure(event.currentTarget)} onFocus={event => measure(event.currentTarget)}>{children}<span className="keyword-size" aria-hidden="true">{size}</span></span>;
}

function ExperienceHighlight({ text }: { text: string }) {
  const phrases = ["internal CRM tools", "AI agents", "AWS deployments", "friends who keep me happy and sane", "taste for software", "learned and adapted quickly", "computer science from first principles"];
  const phrase = phrases.find(item => text.includes(item));
  if (!phrase) return <>{text}</>;
  const [before, after] = text.split(phrase);
  return <>{before}<Highlighter action="underline" color="#d6a45a" isView>{phrase}</Highlighter>{after}</>;
}

export function ReferenceHome() {
  const [bannerReady, setBannerReady] = useState(false);
  const projects = published(work).sort((a, b) => a.order - b.order);
  const socials = identity.socials.filter(link => contactNetworks.includes(link.network));

  return <main id="content" className="folio home">
    <figure className="home-scene">
      <img className={bannerReady ? "home-banner is-loaded" : "home-banner"} src={bannerAsset} alt="Pixel-art city scene with a red railway station and busy streets" width="1080" height="1350" onLoad={() => setBannerReady(true)} onError={() => setBannerReady(true)} />
    </figure>

    <section id="top" className="intro">
      <h1>I’m <Keyword color="blue"><strong>{identity.name}</strong></Keyword>, an <Keyword color="purple">engineer</Keyword> who builds <span className="highlight-ink"><Highlighter action="highlight" color="#b9e2fa" isView><Keyword color="gold">beautiful products</Keyword></Highlighter></span> end to end.</h1>
      <p>My journey started with <Keyword color="green">backend engineering</Keyword>. Then <Keyword color="purple">AI</Keyword> gave me some awesome superpowers: the <Highlighter action="underline" color="#d6a45a" isView>control and confidence</Highlighter> to ship <Keyword color="gold">production-ready</Keyword>, scalable products.</p>
      <p>Currently I’m building <Keyword color="orange"><a href="https://orbiter.co.in" target="_blank" rel="noreferrer">Orbiter</a></Keyword> and working as an AI engineer at <Keyword color="orange">Redstring</Keyword>. Say hello at <a href={`mailto:${identity.email}`}>{identity.email}</a>, or find me on <Keyword color="purple"><a href="https://x.com/devzshrc" target="_blank" rel="noreferrer">X</a></Keyword> and <Keyword color="green"><a href="https://github.com/devzshrc" target="_blank" rel="noreferrer">GitHub</a></Keyword>.</p>
    </section>


    {projects.length > 0 && <section id="work" className="section">
      <h2 className="section-title">Proof of work</h2>
      <div className="project-grid">
      {projects.map(project => {
        const live = project.links?.find(link => link.label === "Live")?.href;
        const github = project.links?.find(link => link.label === "GitHub")?.href;
        return <article className="work-item" key={project.href}>
          <a className={`project-art project-art-${project.title.toLowerCase().replace(/[^a-z]/g, "")}`} href={project.title === "Orbiter" ? live : project.href} aria-label={`Explore ${project.title}`}>
            <img src={projectPreviews[project.title]} alt="" loading="lazy" />
          </a>
          <div className="work-head">
            <a className="work-title" href={project.title === "Orbiter" ? live : project.href}>{project.title}</a>
            {project.caseStudy && <time dateTime={project.caseStudy.year}>{project.caseStudy.year}</time>}
          </div>
          <p>{project.title === "Orbiter" ? <>{project.description.replace(" Over 650 people have registered.", "")} <span className="highlight-ink"><Highlighter action="highlight" color="#b9e2fa" isView><Users size={15} aria-hidden="true" style={{ display: "inline", verticalAlign: "-2px", marginRight: "4px" }} />Over 650 people have registered</Highlighter></span>.</> : project.title === "Docks" ? <>A GitHub review workspace that brings pull requests into one inbox, with <Highlighter action="underline" color="#d6a45a" isView>AI guides and code Q&amp;A</Highlighter> to help you review.</> : project.title === "Schema" ? <>Describe the form you need and Schema drafts the questions, validation, and <Highlighter action="underline" color="#d6a45a" isView>skip rules</Highlighter>. You can edit every part.</> : project.description}</p>
          <div className="work-links">
            {live && <a className="pill" href={live} target="_blank" rel="noreferrer"><Globe size={14} aria-hidden="true" />Live<span className="visually-hidden"> (opens in new tab)</span></a>}
            {github && <a className="pill" href={github} target="_blank" rel="noreferrer"><SocialIcon network="github" />GitHub<span className="visually-hidden"> (opens in new tab)</span></a>}
          </div>
        </article>;
      })}
      </div>
    </section>}

    <section id="experience" className="section">
      <h2 className="section-title">Experience & education</h2>
      <ul className="row-list">
        {experience.map(entry => <li className="experience-item" key={entry.company}>
          <div className="experience-details">
            <div className="experience-summary">
              <img className="row-logo experience-logo" src={entry.icon} alt="" width="28" height="28" />
              <span className="row-main"><span className="row-title">{entry.company}</span><span className="experience-role">{entry.role}</span></span>
              <time>{entry.period}</time>
            </div>
            <div className="experience-content">
              {entry.highlights && <><p className="experience-label">What I work on</p><ul>{entry.highlights.map(highlight => <li key={highlight}><ExperienceHighlight text={highlight} /></li>)}</ul></>}
              {entry.stack && <div className="experience-tools"><p className="experience-label">Tools</p><ul aria-label="Tools used">{entry.stack.map(tool => <li key={tool} className="experience-tool" data-tool={tool}>{tool === "AWS" ? <img src={awsLogo} alt="" /> : tool === "Coolify" ? <img src={coolifyLogo} alt="" /> : <TechLogo name={tool === "Vercel AI SDK" ? "Vercel" : tool} />}<span>{tool}</span></li>)}</ul></div>}
            </div>
          </div>
        </li>)}
        {education.map(entry => <li className="experience-item" key={entry.institution}>
          <div className="experience-details">
            <div className="experience-summary">
              <img className="row-logo" src={entry.logo} alt="" width="28" height="28" />
              <span className="row-main"><span className="row-title">{entry.institution}</span><span className="experience-role">{entry.degree}</span></span>
              <time>{entry.period}</time>
            </div>
            <div className="experience-content">
              <p className="experience-label">What I took away</p>
              <ul>{entry.highlights?.map(highlight => <li key={highlight}><ExperienceHighlight text={highlight} /></li>)}</ul>
            </div>
          </div>
        </li>)}
      </ul>
    </section>

    <section className="section" id="stack">
      <h2 className="section-title">Tools I use</h2>
      <p className="stack-intro">The tools I reach for to design, build, and ship products.</p>
      <div className="stack-marquee"><div className="stack-marquee-track">
      {[0, 1].map(copy => <ul className="stack-grid" key={copy} aria-hidden={copy === 1 ? true : undefined}>
        {[
          ["Claude Code", "Coding", claudeLogo], ["Codex", "Coding", openaiLogo],
          ["Figma", "Design", figmaLogo], ["Doop", "Design", doopLogo],
          ["Cloudflare", "Deployment", cloudflareLogo], ["PostgreSQL", "Database", postgresqlLogo],
          ["Better Auth", "Auth & access", betterauthLogo], ["Clerk", "Auth & access", clerkLogo],
          ["Zod", "Validation", zodLogo], ["React", "Frontend", reactLogo],
          ["Next.js", "Frontend", nextdotjsLogo], ["tRPC", "Type-safe APIs", trpcLogo],
        ].map(([name, , logo]) => <li className="stack-cell" key={name}>
          <div className="stack-brand"><img src={logo} alt="" loading="lazy" /><span>{name}</span></div>
        </li>)}
      </ul>)}
      </div></div>
    </section>

    {published(posts).length > 0 && <section id="writing" className="section">
      <div className="section-head">
        <h2 className="section-title">Writing</h2>
        <a className="section-link" href="/blog">All writing →</a>
      </div>
      {published(posts).map(post => <article className="work-item" key={post.slug}>
        <div className="work-head">
          <a className="work-title" href={`/blog/${post.slug}`}>{post.title}</a>
          <time>{post.date}</time>
        </div>
        <p>{post.excerpt}</p>
      </article>)}
    </section>}

    <section id="github" className="section">
      <h2 className="section-title">GitHub</h2>
      <GitHubHeatmap />
    </section>

    <section id="practice" className="section">
      <h2 className="section-title">Practice</h2>
      <LeetCodeWidget />
    </section>





    <footer id="contact" className="section contact">
      <h2 className="section-title">Contact</h2>
      <p>Hiring for a product design role, or have something to build? Send me a message. I would love to hear it.</p>
      <ContactForm />
      <nav className="contact-links" aria-label="Social profiles">
        {socials.map(link => <a className="pill" key={link.network} href={link.href} target="_blank" rel="noreferrer"><SocialIcon network={link.network} />{link.network === "cal" ? "Book a call" : link.label}</a>)}
      </nav>
      <nav className="footer-quick-links" aria-label="More pages">
        <a href="/now">Now</a>
        <a href="/design-system">Design system</a>
        <a href={`mailto:${identity.email}`}>Email</a>
      </nav>
      <div className="footer-bar">
        <p className="folio-footer">© {new Date().getFullYear()} {identity.name}</p>
        <ThemeToggle />
      </div>
    </footer>
  </main>;
}
