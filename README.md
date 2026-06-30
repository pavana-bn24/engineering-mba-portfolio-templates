# Portfolio Template

A reusable, data-driven portfolio template for **Engineering** and **MBA** students. Customize everything through the interface — no code changes required.

Built with React 19, TypeScript, Vite 8, Tailwind CSS v4, and Framer Motion.

---

## How It Works

```
Choose Domain (Engineering / MBA)
        │
        ▼
  Customize Portfolio  ──►  Upload Files
        │                         │
        └──────────┬──────────────┘
                   ▼
         Preview Website
                   │
        ┌──────────┴──────────┐
        ▼                     ▼
  Export Data            Import Data
  (share / backup)       (restore)
```

---

## Templates

### Engineering Template

Includes: Hero, About, Skills, Experience, **Projects** (with architecture diagrams, tech stacks, GitHub links), Proof of Work, Achievements, Resume, Contact.

### MBA Template

Includes: Hero, About, Skills, Experience, **Case Studies** (with business problem, SWOT, PESTLE, Porter's Five Forces, financial analysis), Proof of Work, Achievements, Resume, Contact.

Switch between domains instantly using the toggle in the navigation bar.

---

## Features

### Student Mode (No-Code Customization)

Enable **Customize Portfolio** from the navigation bar to edit everything through visual forms:

1. **Upload Your Work** — drag & drop resumes, certificates, reports, presentations
2. **Edit Portfolio** — fill in personal info, education, skills, experience, projects or case studies, proof of work, resume URL
3. **Portfolio Preview** — see your changes instantly
4. **Customization Panel** — change accent color, border radius, card density, section spacing

### Export Portfolio Data

Export your entire portfolio as a single JSON file:

- Personal information, education, skills, experience
- Projects (Engineering) or Case Studies (MBA)
- Proof of work, achievements, resume
- Theme, accent color, customization settings
- Section visibility and order

Share this file with others or keep it as a backup.

### Import Portfolio Data

Import a previously exported JSON configuration:

- Restores all portfolio data
- Restores theme and customization
- Restores section order and visibility
- Validates structure and version before applying
- Updates the website immediately — no page refresh

### Reset Template

Restore the original sample Engineering or MBA template with one click.

### Section Management

Show, hide, collapse, expand, and reorder sections in edit mode.

---

## Workflow

### For Students

1. Open the template
2. Choose Engineering or MBA
3. Enable Customize Portfolio
4. Upload your work files
5. Edit your information through forms
6. Preview your portfolio
7. Export Portfolio Data as a backup

### Sharing with Another Student

1. Export Portfolio Data → saves a `.json` file
2. Send the file to another student
3. They open the template and click **Import Data**
4. The portfolio is restored instantly — no code changes needed

---

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Install

```bash
npm install
```

### Development

```bash
npm run dev
```

Opens at [http://localhost:5173](http://localhost:5173).

### Build

```bash
npm run build
```

Output is in the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

---

## Deployment

### Vercel

1. Push the project to a GitHub repository
2. Go to [vercel.com](https://vercel.com) and import the repository
3. Vercel auto-detects Vite — click **Deploy**

### Netlify

1. Push the project to a GitHub repository
2. Go to [netlify.com](https://netlify.com) and import the repository
3. Set build command: `npm run build`
4. Set publish directory: `dist`

### GitHub Pages

1. Add `base: "/<repository-name>/"` to `vite.config.ts`
2. Build: `npm run build`
3. Deploy the `dist/` folder to the `gh-pages` branch

---

## Project Structure

```
src/
├── components/
│   ├── sections/        # 10 portfolio section components (Hero, About, Skills, etc.)
│   ├── templates/       # ProjectDetail, CaseStudyDetail overlay modals
│   ├── ui/              # Design system: Button, Card, Badge, Heading, Text, etc.
│   ├── forms/           # Form editors for student data
│   ├── workspace/       # File upload workspace
│   ├── preview/         # Data summary preview
│   ├── customization/   # Customization panel
│   └── sections/        # Section management controls
├── pages/
│   └── PortfolioTemplate.tsx   # Main application orchestrator
├── context/
│   └── PortfolioContext.tsx    # Global state management
├── data/
│   ├── engineering.ts          # Engineering sample data
│   ├── mba.ts                  # MBA sample data
│   └── index.ts
├── types/
│   └── template.ts             # All TypeScript interfaces
├── utils/
│   ├── portfolioConfig.ts      # Export / Import / Validate configuration
│   ├── websiteExport.ts        # Complete website project export
│   └── ...                     # Shared utilities
├── hooks/                      # Custom React hooks
├── animations/                 # Framer Motion variants
├── constants/                  # Design tokens
├── App.tsx
├── main.tsx
└── index.css                   # Tailwind + custom design tokens
```

---

## Architecture

The template follows a **configuration-driven architecture**:

- **Template** (React application) — never changes between students
- **Configuration** (JSON data) — changes for every student

Students interact only with the interface. The `engineering.ts` and `mba.ts` data files serve as sample defaults. When a student exports their portfolio, all customization is captured in a portable JSON file. Importing that file into a fresh instance of the template restores the complete portfolio without modifying the source code.

---

## Tech Stack

| Technology | Purpose |
|---|---|
| React 19 | UI framework |
| TypeScript | Type safety |
| Vite 8 | Build tool |
| Tailwind CSS v4 | Utility-first styling |
| Framer Motion | Animations |
| Lucide React | Icons |
| JSZip | Website export packaging |

---

## License

MIT
