# Portfolio Template

A production-grade, dual-domain portfolio template built with React, TypeScript, Tailwind CSS v4, and Framer Motion. Supports **Engineering** and **MBA** portfolios through a shared design system and data-driven architecture — switch between domains with a single click.

---

## Problem Statement

Students and professionals graduating from Engineering or MBA programs need a polished portfolio to present to recruiters. Building one from scratch is time-consuming. Existing templates are either too generic (no domain-specific sections) or too rigid (hardcoded content that requires code changes). Additionally, the portfolio should be ready to accept AI-generated content as the industry moves toward automated portfolio generation from student work artifacts.

## Solution

A reusable, data-driven portfolio template with:

- **Two domain personas** — Engineering (projects, GitHub, architecture) and MBA (case studies, frameworks, analysis) under one roof
- **Single design system** — all components, tokens, and layouts are shared; only the data differs
- **Labels-driven text** — every user-facing string lives in the data file; no hardcoded display text in components
- **AI-ready** — data models are designed to be populated by an automated extraction pipeline from resumes, repositories, and documents

---

## Features

- **Domain toggle** — instant switch between Engineering and MBA views
- **Two detail templates** — ProjectDetail for technical walkthroughs, CaseStudyDetail for consulting-style analysis
- **Dark theme** — premium dark UI with green accent, responsive from mobile to ultra-wide
- **Framer Motion** — scroll reveals, staggered lists, hover animations, page transitions
- **12 UI primitives** — Button, Card, Badge, Heading, Text, Container, SectionTitle, Divider, Glow, and shared layout utilities
- **10 section components** — Hero, About, Skills, Experience, Featured Work (Projects / Case Studies), Proof of Work, Achievements, Resume, Contact
- **Empty-state safe** — sections with no data quietly hide instead of breaking layout
- **Keyboard accessible** — interactive cards support focus rings and Enter/Space activation
- **Breadcrumb navigation** — detail pages include Home / Featured Work / Project breadcrumbs with back buttons
- **Zero runtime config** — fully static; no server, no database, no environment variables

---

## Tech Stack

| Technology | Purpose |
|---|---|
| React 19 | UI framework |
| TypeScript | Type safety |
| Vite 8 | Build tool and dev server |
| Tailwind CSS v4 | Utility-first styling |
| Framer Motion | Declarative animations |
| Lucide React | Icon library |

---

## Folder Structure

```
src/
├── components/
│   ├── sections/           # 10 portfolio section components
│   │   ├── HeroSection.tsx
│   │   ├── AboutSection.tsx
│   │   ├── SkillsSection.tsx
│   │   ├── ExperienceSection.tsx
│   │   ├── FeaturedProjectsSection.tsx       # Engineering
│   │   ├── FeaturedCaseStudiesSection.tsx     # MBA
│   │   ├── ProofOfWorkSection.tsx
│   │   ├── AchievementsSection.tsx
│   │   ├── ResumeSection.tsx
│   │   ├── ContactSection.tsx
│   │   └── index.ts
│   ├── templates/          # Detail overlay templates
│   │   ├── ProjectDetail.tsx
│   │   ├── CaseStudyDetail.tsx
│   │   └── index.ts
│   └── ui/                 # Design system primitives
│       ├── Button.tsx
│       ├── Card.tsx
│       ├── Badge.tsx
│       ├── Heading.tsx
│       ├── Text.tsx
│       ├── Container.tsx
│       ├── SectionTitle.tsx
│       ├── Divider.tsx
│       ├── Glow.tsx
│       └── index.ts
├── pages/
│   └── PortfolioTemplate.tsx    # Main template orchestrator
├── data/
│   ├── engineering.ts           # Engineering sample data + labels
│   ├── mba.ts                   # MBA sample data + labels
│   └── index.ts
├── types/
│   └── template.ts              # All TypeScript interfaces
├── animations/                  # Framer Motion variants
├── hooks/                       # Custom React hooks
├── utils/                       # Shared utilities
├── constants/                   # Design tokens and constants
├── App.tsx
├── main.tsx
└── index.css                    # Tailwind + custom design tokens
```

---

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
npm install
```

### Local Development

```bash
npm run dev
```

Opens at [http://localhost:5173](http://localhost:5173).

### Production Build

```bash
npm run build
```

Output is in the `dist/` directory — a fully static site.

### Preview Production Build

```bash
npm run preview
```

---

## Deployment (Vercel)

### Manual deploy (one-click)

1. Push your repository to GitHub
2. Go to [vercel.com](https://vercel.com) and click **Add New → Project**
3. Import your GitHub repository
4. Vercel auto-detects Vite. Default settings work:
   - **Build command:** `npm run build`
   - **Output directory:** `dist`
5. Click **Deploy**

### CLI deploy

```bash
npm i -g vercel
vercel
```

Follow the prompts. The CLI auto-detects Vite configuration.

### Notes

- No environment variables are required
- The site is fully static — works on any static host (Netlify, GitHub Pages, Cloudflare Pages, S3)
- For a custom domain, add it in your Vercel project settings under **Domains**

---

## Customization

### Engineering Template

Edit `src/data/engineering.ts`. The `EngineeringData` interface includes:

- `personalInfo` — name, title, tagline, bio, avatar, social links
- `aboutMeta` — years of experience, current role, specialization, languages, availability
- `education` — degree, institution, field, GPA, achievements
- `skills` — categorized with proficiency levels
- `experience` — roles with descriptions, technologies, type labels
- `projects` — full project objects (overview, problem, objectives, features, architecture, challenges, screenshots, links)
- `proofOfWork` — work-sample cards with type icons
- `achievements` — awards, honors, certifications
- `resume` — download URL and preview image
- `labels` — every user-facing string in the Engineering template

### MBA Template

Edit `src/data/mba.ts`. The `MBAData` interface mirrors Engineering but replaces `projects` with `caseStudies`:

- `caseStudies` — full case study objects (executive summary, business problem, objectives, analysis frameworks, recommendations, outcome, supporting documents)
- Same `personalInfo`, `aboutMeta`, `education`, `skills`, `experience`, `proofOfWork`, `achievements`, `resume`, `labels` structure

### Changing colors

Edit the CSS custom properties in `src/index.css` under `@theme`:

```css
--color-primary: #22c55e;       /* Accent color */
--color-background: #0b1326;    /* Page background */
--color-on-background: #dae2fd; /* Text color */
```

### Adding a new section

1. Create a component in `src/components/sections/`
2. Add its data interface to `src/types/template.ts`
3. Add sample data in the appropriate `src/data/*.ts` file
4. Import and render it in `src/pages/PortfolioTemplate.tsx`

---

## Future Scope

- **AI-powered content generation** — automated portfolio population from uploaded work artifacts (see `AI_INTEGRATION.md`)
- **PDF export** — one-click portfolio-to-PDF conversion for offline submissions
- **Multi-language support** — labels interface is already structured for i18n
- **Analytics** — track which sections recruiters engage with most
- **Theme gallery** — preset color schemes beyond the default dark-green
- **Printable resume view** — print-optimized stylesheet

---

## License

MIT
