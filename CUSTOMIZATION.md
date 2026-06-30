# Customization Guide

## No-Code (Student Mode)

Enable **Student Mode** from the navigation bar. This provides visual forms for all editing:

1. **Edit Content** — forms for personal info, education, skills, experience, projects/case studies, proof of work, resume
2. **Upload Files** — drag & drop resumes, certificates, project documents, reports, presentations, images
3. **Customization Panel** — click the palette icon (bottom-right) to change accent color, border radius, card density, and section spacing
4. **Section Management** — in edit mode, hover over any section to show/hide, collapse/expand, or reorder it

All changes are saved automatically to browser localStorage.

## Source Code (Advanced)

For full control, edit the data files directly.

### Quick Customization Checklist

- [ ] Change name and bio in `src/data/engineering.ts` and `src/data/mba.ts`
- [ ] Update avatar URLs
- [ ] Replace sample projects with your own
- [ ] Update social links
- [ ] Change the accent color in `src/index.css` or via the Customization Panel
- [ ] Modify the domain toggle labels in `src/pages/PortfolioTemplate.tsx`
- [ ] Add your resume PDF to `public/` and update the URL

## Step-by-Step

### 1. Personal Information

Edit `src/data/engineering.ts` (for Engineering view):

```typescript
personalInfo: {
  name: "Your Name",
  title: "Your Title",
  tagline: "Short tagline under your name",
  email: "your@email.com",
  bio: "A paragraph about yourself...",
  socialLinks: [
    { platform: "GitHub", url: "https://github.com/yourhandle", icon: "github" },
  ],
}
```

Repeat for `src/data/mba.ts`.

### 2. Skills

Each skill has a `name`, `level` (0-100), and `category`:

```typescript
skills: [
  { name: "React", level: 90, category: "Frontend" },
  { name: "Strategy", level: 85, category: "Business" },
]
```

Categories are auto-grouped in the Skills section.

### 3. Projects (Engineering)

```typescript
projects: [
  {
    title: "Your Project",
    description: "What it does and why it matters",
    techStack: ["React", "Node.js", "PostgreSQL"],
    role: "Full Stack Developer",
    duration: "3 months",
    githubUrl: "https://github.com/your/repo",
    liveUrl: "https://your-project.com",
  },
]
```

### 4. Case Studies (MBA)

```typescript
caseStudies: [
  {
    title: "Your Case Study",
    company: "Company Name",
    problem: "The business problem",
    approach: "How you solved it",
    outcome: "Measurable results",
    frameworks: ["SWOT", "Porter's Five Forces"],
  },
]
```

### 5. Proof of Work

```typescript
proofOfWork: [
  {
    title: "Architecture Design",
    description: "Description of the work",
    type: "architecture", // or: research, documentation, demo, video, case-study, presentation, analysis
  },
]
```

### 6. Theme Colors

Edit `src/index.css` under `@theme`:

```css
--color-primary: #22c55e;          /* Your accent color */
--color-background: #0b1326;       /* Page background */
--color-on-background: #dae2fd;    /* Text color */
--color-surface-container: #171f33; /* Card background */
```

### 7. Typography

Fonts are loaded from Google Fonts in `index.html`. Change them there, then update:

```css
--font-display: "Plus Jakarta Sans", sans-serif;
--font-body: "Inter", sans-serif;
```

### 8. Section Order

Edit `src/pages/PortfolioTemplate.tsx` — sections render in the order they appear in the JSX.

### 9. Adding Upload Functionality

The `UploadPlaceholderSection` is purely visual. To add real upload logic:
1. Install an upload library or use the File API
2. Connect the `onClick`/`onDrop` events in `UploadPlaceholderSection.tsx`
3. Store files in state and send to your backend/AI service

### 10. Domain Switcher

The toggle is in `PortfolioTemplate.tsx`. Style it however you want — pills, dropdown, or tabs.

## File Index

| File | What to Change |
|------|----------------|
| `src/data/engineering.ts` | Engineering portfolio content |
| `src/data/mba.ts` | MBA portfolio content |
| `src/index.css` | Colors, fonts, spacing tokens |
| `src/index.html` | Font links, page title |
| `src/pages/PortfolioTemplate.tsx` | Section order, domain toggle |
| `src/components/sections/*.tsx` | Individual section layouts |
| `src/components/ui/*.tsx` | Design system components |
| `public/` | Static assets (favicon, resume PDF) |
