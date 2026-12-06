import avatar from "./assets/devashish-profile.jpg";
import banner from "./assets/banner.jpg";
import bbaUniversityIcon from "./assets/bbau-university.png";
import redstringIcon from "./assets/redstring-favicon.png";
import coverPortfolio from "./assets/cover-portfolio.svg";
import inferenceCover from "./assets/inference-cover.webp";
import docksReviews from "./assets/case-studies/docks-reviews.jpg";
import obbyApp from "./assets/case-studies/obby-app.jpg";
import schemaPreview from "./assets/case-studies/schema-preview.jpg";
import obbyLanding from "./assets/landing/obby.jpg";
import docksLanding from "./assets/landing/docks.jpg";
import schemaLanding from "./assets/landing/schema.jpg";
import inferenceGuide from "./content/posts/inference-engineering.txt" with { type: "text" };
import { parseMarkdown } from "./lib/markdown";


export type PublicationStatus = "published" | "draft";
export type NavigationLink = { label: string; href: string };
export type SocialLink = { label: string; href: string; network: "github" | "linkedin" | "x" | "instagram" | "cal" };

export type SiteIdentity = {
  name: string;
  role: string;
  location: string;
  domain: string;
  email: string;
  now: { text: string; updated: string };
  biography: string[];
  avatar: string;
  banner: string;
  bannerAlt: string;
  navigation: NavigationLink[];
  socials: SocialLink[];
  footer: string;
  availability: { timeZone: string; workDays: number[]; hours: { start: number; end: number } };
};

export type CaseStudy = {
  slug: string;
  role: string;
  year: string;
  stack: string[];
  body: ContentBlock[];
};

export type WorkItem = {
  title: string;
  description: string;
  href: string;
  external?: boolean;
  links?: { label: string; href: string }[];
  /** One line of evidence shown on the homepage card. */
  outcome?: string;
  /** A few words for the one-line homepage row. */
  tagline?: string;
  /** Product screenshot for the homepage card and the case study. `tint` picks the stage colour token in home.css. */
  preview?: { src: string; alt: string; tint: "warm" | "blue" | "lilac" };
  /** Light-mode screenshot of the live landing page, shown in the floating hover preview. `host` is the address it shows. */
  landing?: { src: string; host: string };
  caseStudy?: CaseStudy;
  order: number;
  status: PublicationStatus;
};

export type EducationEntry = {
  degree: string;
  institution: string;
  period: string;
  logo: string;
  summary: string;
  highlights?: string[];
};

export type ExperienceEntry = {
  company: string;
  role: string;
  period: string;
  icon: string;
  companyHref?: string;
  location?: string;
  employmentType?: string;
  stack?: string[];
  summary?: string;
  highlights?: string[];
};

export type SkillGroup = {
  category: string;
  items: string[];
};

export type ContentBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; text: string; level?: 2 | 3 }
  | { type: "image"; src: string; alt: string }
  | { type: "figure"; src: string; alt: string; caption: string }
  | { type: "quote"; text: string }
  | { type: "list"; items: string[] }
  | { type: "code"; code: string; label?: string }
  | { type: "divider" }
  | { type: "callout"; title: string; text: string; href?: string; label?: string };

export type ResourceItem = {
  slug: string;
  title: string;
  description: string;
  cover: string;
  coverAlt: string;
  status: PublicationStatus;
  externalUrl?: string;
  actionLabel?: string;
  body?: ContentBlock[];
};

export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  cover: string;
  coverAlt: string;
  status: PublicationStatus;
  body: ContentBlock[];
  tags?: string[];
  series?: string;
  updated?: string;
  project?: string;
};

/** Public profiles for structured data (sameAs): every social link except the booking link. */
export const profileLinks = () => identity.socials.filter(link => link.network !== "cal").map(link => link.href);

/** Homepage title and description: name, role and the work it's known for. */
export const homeTitle = "Devashish: Product Engineer";
export const homeDescription = "Devashish is a product engineer who designs and builds software end to end: the flows, the interface and the APIs behind them.";

export const identity: SiteIdentity = {
  name: "Devashish",
  role: "Product Engineer",
  location: "India",
  domain: "devzshrc.in",
  email: "work@devzshrc.in",
  now: { text: "Building backend and platform systems at Redstring Remote.", updated: "Sep 2026" },
  biography: [
    "I design user flows, build features, and engineer the APIs behind them. At Redstring Remote, I work on backend and platform systems.",
  ],
  avatar,
  banner,
  bannerAlt: "Steve Jobs leaning back at his desk in an early Apple office",
  navigation: [
    { label: "Work", href: "/#work" },
    { label: "Contact", href: "/#contact" },
  ],
  socials: [
    { label: "X", href: "https://x.com/devzshrc", network: "x" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/devzshrc", network: "linkedin" },
    { label: "GitHub", href: "https://github.com/devzshrc", network: "github" },
    { label: "Instagram", href: "https://www.instagram.com/devzshrc", network: "instagram" },
    { label: "Book a call", href: "https://cal.com/de5ash1zh", network: "cal" },
  ],
  footer: "All Rights Reserved.",
  availability: { timeZone: "Asia/Kolkata", workDays: [0, 1, 2, 3, 4, 5, 6], hours: { start: 0, end: 1440 } },
};

export const work: WorkItem[] = [
  {
    title: "Obby",
    description: "Find startup jobs, reach out to founders, and track applications in one place.",
    href: "/work/yc-jobs",
    outcome: "650+ people registered",
    tagline: "Startup job search agent.",
    landing: { src: obbyLanding, host: "obby.in" },
    preview: { src: obbyApp, alt: "Obby’s Discover view: a filterable list of startup jobs, with Today and Applications in the sidebar.", tint: "warm" },
    links: [
      { label: "Live", href: "https://obby.in" },
      { label: "GitHub", href: "https://github.com/devzshrc/yc" },
    ],
    caseStudy: {
      slug: "yc-jobs",
      role: "Product design and full-stack engineering",
      year: "2026",
      stack: ["React", "TypeScript", "Hono", "PostgreSQL", "Drizzle", "Better Auth", "Zod", "Bun", "OpenAI", "Groq", "Cloudflare Workers"],
      body: [
        { type: "heading", text: "Overview" },
        { type: "paragraph", text: "Obby brings startup job discovery and recruiting into one product. Job seekers can find roles, see resume matches, and track applications. Recruiters can publish jobs, review candidates, and source leads." },
        { type: "heading", text: "Job search" },
        { type: "list", items: [
          "Browser-based resume matching scores roles from 0 to 100 using skills, experience, domain, remote, and visa signals, with reasons and cautions.",
          "Job ranking combines freshness, resume match, and employer signals. Job seekers can save searches, apply, and track applications.",
        ] },
        { type: "heading", text: "Hiring" },
        { type: "list", items: [
          "Recruiters can publish jobs and configurable application forms with conditional questions and shared client and server validation.",
          "An AI sourcing workflow evaluates candidates against recruiter-defined criteria and queues leads for approval. Daily runs scan up to 200 candidates by default.",
        ] },
        { type: "heading", text: "Engineering" },
        { type: "paragraph", text: "Atomic scheduling and idempotent lead creation keep sourcing runs reliable. Provider caching, refresh windows, and budget controls manage job ingestion and AI usage." },
        { type: "heading", text: "My role" },
        { type: "paragraph", text: "I designed and built the product, from job search and recruiting flows to the API, database, and background jobs." },
      ],
    },
    order: 0,
    status: "published",
  },
  {
    title: "Docks",
    description: "A GitHub review workspace that brings pull requests into one inbox, with AI guides and code Q&A to help you review.",
    href: "/work/docks",
    outcome: "Splits large pull requests into 100-file chunks for AI review",
    tagline: "Pull request reviews with AI guides.",
    landing: { src: docksLanding, host: "app.devzshrc.in" },
    preview: { src: docksReviews, alt: "The Docks Reviews board, with a column for each review stage.", tint: "blue" },
    links: [
      { label: "Live", href: "https://app.devzshrc.in" },
      { label: "GitHub", href: "https://github.com/devzshrc/docks" },
    ],
    caseStudy: {
      slug: "docks",
      role: "Full-stack engineering",
      year: "2026",
      stack: ["Next.js", "TypeScript", "Hono", "tRPC", "PostgreSQL", "Drizzle", "Better Auth", "GitHub App", "OpenAI", "Cloudflare Workers", "Hyperdrive"],
      body: [
        { type: "heading", text: "Overview" },
        { type: "paragraph", text: "Docks brings GitHub pull request reviews into one workspace. Reviewers can find requested reviews, inspect diffs, ask questions, submit feedback, and coordinate follow-ups." },
        { type: "heading", text: "Review workflow" },
        { type: "list", items: [
          "A unified inbox and diff viewer bring review requests, comments, and approvals together.",
          "Deadline policies, reminders, reviewer escalation, and release readiness help teams coordinate follow-ups.",
        ] },
        { type: "heading", text: "AI review tools" },
        { type: "list", items: [
          "Review guides provide summaries, reading steps, and checklists. Guides are cached by commit and checked against changed file paths.",
          "Code Q&A uses bounded file context and validates citations against lines in the supplied diffs.",
          "Large pull requests are processed in chunks of up to 100 files, with up to three chunks running concurrently. Size limits provide a fallback for larger changes.",
        ] },
        { type: "heading", text: "Reliability" },
        { type: "paragraph", text: "Webhook signature verification, per-user AI quotas, and stale-request recovery protect integrations and control model usage." },
        { type: "heading", text: "My role" },
        { type: "paragraph", text: "I built the review experience and the backend services for GitHub integration, AI assistance, and team workflows." },
      ],
    },
    order: 1,
    status: "published",
  },
  {
    title: "Schema",
    description: "Describe the form you need and Schema drafts the questions, validation, and skip rules. You can edit every part.",
    href: "/work/schema",
    outcome: "AI output is validated before it reaches the editor",
    tagline: "Forms drafted from one sentence.",
    landing: { src: schemaLanding, host: "notyourtypeformx-web.vercel.app" },
    preview: { src: schemaPreview, alt: "Schema’s landing page: Forms that build themselves.", tint: "lilac" },
    links: [
      { label: "Live", href: "https://notyourtypeformx-web.vercel.app/" },
      { label: "GitHub", href: "https://github.com/devzshrc/notyourtypeformx" },
    ],
    caseStudy: {
      slug: "schema",
      role: "Design and engineering",
      year: "2026",
      stack: ["Next.js", "tRPC", "Express", "Drizzle", "Zod"],
      body: [
        { type: "heading", text: "Problem" },
        { type: "paragraph", text: "Making a good form takes a long time. You pick the questions, choose the field types, add checks, and set up skip rules. Most of that work is repeated every time." },
        { type: "heading", text: "What it does" },
        { type: "paragraph", text: "You describe the form in plain words. Schema gives you a draft with questions, field types, checks, and skip rules. You can edit everything it makes." },
        { type: "heading", text: "Key decisions" },
        { type: "list", items: [
          "One clear form format is used for both AI-made and hand-made forms, so they work the same way.",
          "Everything can be edited. The prompt is a head start.",
        ] },
        { type: "heading", level: 3, text: "Errors fail safely" },
        { type: "paragraph", text: "The AI's answer is checked before it reaches the editor. A bad answer fails safely." },
        { type: "heading", text: "My role" },
        { type: "paragraph", text: "I designed and built Schema from start to finish. That includes the user flows, the editor, and the APIs behind them." },
        { type: "heading", text: "Outcome" },
        { type: "paragraph", text: "Schema is live and open source. Try it, or read the code on GitHub." },
      ],
    },
    order: 2,
    status: "published",
  },
  {
    title: "Go Cloud",
    description: "A self-hosted dashboard to manage Google Cloud projects across accounts, enable APIs, and create restricted API keys.",
    href: "/work/go-cloud",
    outcome: "Shared projects appear once, with a choice of which account acts",
    tagline: "Self-hosted Google Cloud management.",
    links: [
      { label: "GitHub", href: "https://github.com/devzshrc/go-cloud" },
    ],
    caseStudy: {
      slug: "go-cloud",
      role: "Full-stack engineering",
      year: "2026",
      stack: ["Next.js", "React", "TypeScript", "PostgreSQL", "Kysely", "Better Auth", "Corsair", "Google Cloud APIs", "Tailwind CSS"],
      body: [
        { type: "heading", text: "Overview" },
        { type: "paragraph", text: "Go Cloud is an early, self-hosted dashboard for developers managing client work, side projects, and experiments across several Google accounts. It brings project discovery, API setup, and saved credentials together, with the app and PostgreSQL database running on your own infrastructure." },
        { type: "heading", text: "Problem" },
        { type: "paragraph", text: "Setting up a Google integration means finding the right account and project, enabling the required APIs, choosing key restrictions, and keeping track of credentials. Go Cloud gives those repeated tasks a project-first workspace with a visible acting account." },
        { type: "heading", text: "Accounts and projects" },
        { type: "list", items: [
          "Projects are grouped by project number, so a project shared by several connected accounts appears once. Each project keeps the list of accounts that can access it.",
          "Each change carries an explicit acting account. Server-side checks verify connection ownership and known project access before calling Google.",
          "Reconnect uses a fresh OAuth grant and verifies the Google identity before replacing the existing connection.",
        ] },
        { type: "heading", text: "APIs and credentials" },
        { type: "list", items: [
          "Browse enabled and available APIs, enable services in batches, and disable services. Integration recipes identify APIs and OAuth scopes for tools such as Drive, Gmail, Calendar, and Sheets.",
          "Create API keys restricted to selected APIs, with optional website or IP restrictions. Update restrictions and revoke keys from the dashboard.",
          "A guided OAuth flow links to Google Auth Platform for client creation, then imports the client JSON or pasted credentials into the local vault.",
        ] },
        { type: "heading", text: "Credential storage" },
        { type: "paragraph", text: "Saved secrets use AES-256-GCM encryption, bound to their owner, project, and credential record. Ordinary lists return metadata. A separate reveal endpoint requires a recent sign-in, limits reveal attempts, and records the event without the secret value." },
        { type: "heading", text: "Operation recovery" },
        { type: "paragraph", text: "Changes are recorded in PostgreSQL before calling Google, with request IDs to recognize retries. Google operation names let activity pages reconcile pending work after a timeout or restart. If Google creates a key but saving its secret fails, a visible save-pending state lets the user retry against the same key." },
      ],
    },
    order: 3,
    status: "published",
  },
  {
    title: "Portfolio",
    description: "A compact home for product work and useful resources.",
    href: "/resources/portfolio",
    order: 3,
    status: "draft",
  },
  {
    title: "Next product",
    description: "Reserved for a future project.",
    href: "#",
    order: 3,
    status: "draft",
  },
];

export const education: EducationEntry[] = [
  {
    degree: "Bachelor of Technology in Computer Science",
    institution: "BBA University, Lucknow",
    period: "2021 – 2025",
    logo: bbaUniversityIcon,
    summary: "Completed my B.Tech. in Computer Science in 2025 from BBA University, Lucknow.",
    highlights: [
      "Made friends who keep me happy and sane.",
      "Developed a taste for software.",
      "Made plenty of mistakes, then learned and adapted quickly.",
      "Learned computer science from first principles because it’s beautiful.",
    ],
  },
];

export const experience: ExperienceEntry[] = [
  {
    company: "Redstring",
    role: "Software Engineer, Backend and Platform",
    period: "Apr 2026 – Present",
    icon: redstringIcon,
    location: "Remote",
    employmentType: "Full-time",
    stack: ["TypeScript", "Node.js", "Express", "PostgreSQL", "Vercel AI SDK", "AWS", "Coolify"],
    summary: "Backend and platform engineering.",
    highlights: [
      "Built internal CRM tools for sales tracking, team management, work logs, and product demo scheduling.",
      "Built AI agents using the Vercel AI SDK.",
      "Managed AWS deployments with a monthly budget, configured RDS and EC2, and set up Coolify for deployments and CI/CD.",
    ],
  },
];

export const designSkills: SkillGroup[] = [
  { category: "Product design", items: ["User flows", "Interaction design", "Design systems", "Accessibility", "Responsive layouts", "Dark mode"] },
];

export const skills: SkillGroup[] = [
  { category: "Languages", items: ["TypeScript", "JavaScript", "SQL"] },
  { category: "Backend", items: ["Node.js", "Express", "tRPC", "REST"] },
  { category: "Data", items: ["PostgreSQL", "Drizzle", "Zod"] },
  { category: "Frontend & Deploy", items: ["React", "Next.js", "Vercel", "Cloudflare"] },
];

export const resources: ResourceItem[] = [
  {
    slug: "portfolio",
    title: "Portfolio build notes",
    description: "The decisions behind this small, content-led portfolio system.",
    cover: coverPortfolio,
    coverAlt: "Abstract blue editorial grid representing the portfolio",
    status: "draft",
    actionLabel: "View the website",
    body: [
      { type: "paragraph", text: "This portfolio is intentionally small. A typed content layer supplies the homepage, resource archive and detail pages while the interface stays focused on readable typography and useful links." },
      { type: "heading", text: "Built around the content" },
      { type: "paragraph", text: "The visual system uses a narrow editorial column for the homepage and wider grids for archives. Every route shares the same identity, metadata and publication rules." },
      { type: "callout", title: "A simple publishing rule", text: "Only records marked as published appear on the site. Drafts remain available for editing without creating empty links." },
    ],
  },
  {
    slug: "future-resource",
    title: "Future resource",
    description: "Reserved for a guide, download or useful collection.",
    cover: coverPortfolio,
    coverAlt: "Abstract editorial cover",
    status: "draft",
  },
];

export const posts: Post[] = [
  {
    slug: "inference-engineering",
    title: "Inference Engineering: A Complete Beginner’s Guide",
    excerpt: "A first-principles learning roadmap from zero to advanced, for developers with a backend engineering background.",
    date: "October 22, 2026",
    cover: inferenceCover,
    coverAlt: "Hand-drawn diagram of an LLM: prefill, decode, the KV cache, attention keys and the inference engine",
    status: "published",
    tags: ["inference", "llm"],
    series: "Inference Engineering",
    body: parseMarkdown(inferenceGuide),
  },
  {
    slug: "sample-blog",
    title: "Sample blog",
    excerpt: "A small placeholder for notes on product engineering and building useful software.",
    date: "September 20, 2026",
    cover: coverPortfolio,
    coverAlt: "Abstract blue editorial grid representing a sample blog post",
    status: "draft",
    body: [
      { type: "paragraph", text: "This is a sample blog entry for the portfolio. It gives the writing route a complete shape without pretending to be a finished essay." },
      { type: "heading", text: "A place for useful notes" },
      { type: "paragraph", text: "Future posts can live here: practical observations about product engineering, dependable systems, and the small details that make software feel considered." },
    ],
  },
];

/* Design system: values copied from src/index.css and src/components/reference-home.css. Update both when a token changes. */
export const colourTokens = [
  { name: "Page", token: "--page", value: "#fafaf9" },
  { name: "Card", token: "--card", value: "#ffffff" },
  { name: "Strong text", token: "--strong", value: "#0a0a0a" },
  { name: "Primary text", token: "--primary", value: "#171717" },
  { name: "Secondary text", token: "--secondary", value: "#525252" },
  { name: "Tertiary text", token: "--tertiary", value: "#6f6f6f" },
  { name: "Hairline", token: "--hairline", value: "#e7e5e4" },
  { name: "Surface", token: "--surface", value: "#f5f5f4" },
  { name: "Dotted underline", token: "--dot", value: "#a3a3a3" },
  { name: "Input border", token: "--input-border", value: "#8c8c8c" },
];

export const motionTokens = [
  { token: "--ease", value: "cubic-bezier(.25, .1, .25, 1)", use: "Colour changes on links and chips, 200ms" },
  { token: "--ease-out", value: "cubic-bezier(0.23, 1, 0.32, 1)", use: "Button and pill presses, 160ms, scaling to 0.97" },
];

export const accessibilityRules = [
  "Links and buttons show a 2px focus ring, offset 3px, in the link colour.",
  "Reduced motion: when the system asks for it, transitions and animations are cut to near zero, and nothing moves on its own.",
  "Hover effects only apply to devices with a fine pointer, so taps on touch screens don't leave a stuck state.",
  "One light theme. Every text colour meets WCAG AA on both the page and white cards, and input borders meet 3:1.",
  "Project links that open in a new tab say so for screen readers. Content images have alt text, and decorative images are hidden from them.",
  "Pages use landmark elements: a main region, a header, a footer, and labelled navigation.",
];

/* Availability: times are "HH:MM" in `timeZone`. Calls can only be booked inside `open` blocks. */
export type DayBlock = { start: string; end: string; title: string; open?: boolean };

export const availability = {
  timeZone: "Asia/Kolkata",
  city: "Lucknow",
  workDays: [1, 2, 3, 4, 5],
  callMinutes: 30,
  bookingUrl: "https://cal.com/de5ash1zh/30min",
  day: [
    { start: "08:00", end: "11:00", title: "Learning" },
    { start: "11:00", end: "20:30", title: "Redstring Remote" },
    { start: "20:30", end: "23:30", title: "Calls", open: true },
  ] satisfies DayBlock[],
};
