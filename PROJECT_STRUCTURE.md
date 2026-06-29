# Project Structure

```
src/
├── components/
│   ├── ui/              # Design system primitives
│   ├── sections/        # Portfolio section components
│   ├── templates/       # Detail overlay templates
│   └── layouts/         # (reserved for future page layouts)
├── data/                # Portfolio data files
├── types/               # TypeScript interfaces
├── hooks/               # Custom React hooks
├── utils/               # Shared utility functions
├── animations/          # Framer Motion animation variants
├── constants/           # Design token constants
├── assets/              # Static assets (icons, images, illustrations)
├── pages/               # Page-level components
├── App.tsx              # Root component
├── main.tsx             # Application entry point
└── index.css            # Tailwind CSS v4 + custom design tokens
```

---

## Folder Descriptions

### `src/components/ui/`
Design system primitives — the atomic building blocks used by every section and template. Includes Button, Card, Badge, Heading, Text, Container, SectionTitle, Divider, Glow, Input, Grid, Avatar, AnimatedText, and FloatingButton. All UI components accept typed props, support multiple variants, and are fully reusable across Engineering and MBA views.

### `src/components/sections/`
Ten portfolio section components, each rendering a distinct page section. HeroSection, AboutSection, SkillsSection, ExperienceSection, ProofOfWorkSection, AchievementsSection, ResumeSection, and ContactSection are shared by both domains. FeaturedProjectsSection renders for Engineering; FeaturedCaseStudiesSection renders for MBA. They are conditionally swapped in PortfolioTemplate based on the active domain.

### `src/components/templates/`
Full-page modal overlays for viewing detailed content. ProjectDetail renders a technical walkthrough (architecture, challenges, features, screenshots) for Engineering. CaseStudyDetail renders a consulting-style analysis (executive summary, frameworks, SWOT, recommendations) for MBA. Both share the same modal structure, breadcrumb navigation, contact footer, and close behavior.

### `src/data/`
Two data files that drive the entire portfolio. `engineering.ts` exports `EngineeringData` (projects, technical skills, GitHub links). `mba.ts` exports `MBAData` (case studies, business frameworks, analysis sections). Both include a `labels` object containing every user-facing string — no component has hardcoded display text. The template reads from whichever data file corresponds to the active domain.

### `src/types/`
All TypeScript interfaces used across the project. `template.ts` defines `EngineeringData`, `MBAData`, `Labels`, and all sub-types (`Project`, `CaseStudy`, `Experience`, `Skill`, `Achievement`, `ProofOfWorkItem`, etc.). The interfaces are designed to be machine-readable for future AI population.

### `src/hooks/`
Custom React hooks for interaction logic. `useScrollReveal` handles Intersection Observer-based scroll animations. Additional hooks (`useMediaQuery`, `useIntersection`, `useScrollPosition`, `useWindowSize`) are available for responsive and visibility detection.

### `src/utils/`
Shared utility functions. `cn` is a classname merge helper (clsx + twMerge). `formatDate`, `truncate`, and `fileHelpers` are general-purpose utilities. `animations` provides runtime animation helpers like `prefersReducedMotion`.

### `src/animations/`
Framer Motion animation variants organized by type: `fade.ts` (fadeInUp, fadeInDown, etc.), `stagger.ts` (staggerContainer, staggerItem), `scale.ts`, `slide.ts`, `hover.ts`, and `pageTransition.ts`. Sections import `staggerContainer`, `staggerItem`, and `fadeInUp` for scroll-triggered reveals.

### `src/constants/`
Design token constants extracted from the CSS theme: colors, spacing, breakpoints, shadows, typography, animation durations. Centralized for programmatic access.

### `src/assets/`
Static asset directories for icons, illustrations, and images. Currently reserved for future use.

### `src/pages/`
Contains `PortfolioTemplate.tsx` — the single-page orchestrator that renders all sections in order, manages domain state, handles mobile navigation, and controls detail modal open/close state.

---

## Shared Component Architecture

Engineering and MBA templates share every layer of the component tree except two:

| Layer | Shared | Domain-Specific |
|---|---|---|
| UI primitives | All 12 components | — |
| Common sections | Hero, About, Skills, Experience, ProofOfWork, Achievements, Resume, Contact | — |
| Featured section | — | FeaturedProjects (Eng) / FeaturedCaseStudies (MBA) |
| Detail template | Same modal pattern, breadcrumb, contact footer | ProjectDetail (Eng) / CaseStudyDetail (MBA) |

The `PortfolioTemplate.tsx` page component conditionally renders the domain-specific pieces:

```tsx
{isEngineering && (
  <FeaturedProjectsSection ... />
)}
{!isEngineering && (
  <FeaturedCaseStudiesSection ... />
)}
```

Both feature sections share identical card layout, hover effects, grid sizing, and padding — only the data fields differ. Both detail templates share the same overlay structure, close button, breadcrumb, back button, and contact section.

---

## Data Layer

All content flows from data files to components via typed props:

```
src/data/engineering.ts  ──►  PortfolioTemplate.tsx  ──►  Section Components
src/data/mba.ts          ──►       │                        │
                                    │                        ▼
                                    ├── data.personalInfo ──► HeroSection, AboutSection, ContactSection
                                    ├── data.labels.*    ──► Every section (via typed label props)
                                    ├── data.skills      ──► SkillsSection
                                    ├── data.experience  ──► ExperienceSection
                                    ├── data.projects    ──► FeaturedProjectsSection, ProjectDetail
                                    ├── data.caseStudies ──► FeaturedCaseStudiesSection, CaseStudyDetail
                                    ├── data.proofOfWork ──► ProofOfWorkSection
                                    ├── data.achievements ──► AchievementsSection
                                    ├── data.resume      ──► ResumeSection
                                    └── data.labels.projectDetail / caseStudyDetail ──► Detail templates
```

Key properties:

- **Labels are separate from content** — each data file has a `labels` key containing every display string. Changing labels updates all text without touching content data.
- **Props are typed** — each section component receives a strict prop interface matching only the data it needs. No section accesses the full data object.
- **Arrays are safe** — sections return `null` when their input array is empty, preventing empty grids from rendering.

---

## Future AI Population

The data layer is designed for automated population by an AI system:

1. **Strict TypeScript interfaces** — `src/types/template.ts` defines exact shapes for all entities. An LLM can be prompted to output JSON matching these interfaces.
2. **Machine-readable types** — interfaces use primitive fields (strings, numbers, arrays) without complex unions or generics, making LLM output generation straightforward.
3. **Decoupled labels** — an AI can generate labels from personal information (name, title, domain) and content from artifacts (resume, GitHub, reports). The two are merged into the same data file.
4. **No validation logic required** — the template gracefully handles empty arrays, missing optional fields, and undefined URLs. The AI only needs to populate fields it has data for.
5. **Output replaces data files** — the generated JSON for `engineering.ts` or `mba.ts` is the only file that needs to change. No components, no types, no configuration.

See `AI_INTEGRATION.md` for the complete proposed ingestion → extraction → rendering pipeline.
