import JSZip from "jszip";
import type { Domain, SectionConfig, TemplateCustomization, ThemeMode, UploadedFile } from "../types";

interface ExportInput {
  domain: Domain;
  sectionConfigs: SectionConfig[];
  customization: TemplateCustomization;
  theme: ThemeMode;
  uploadedFiles: UploadedFile[];
  engineeringDataStr: string;
  mbaDataStr: string;
}

/* ── Import source files as raw strings at build time ── */
const componentFiles = import.meta.glob("/src/components/{ui,sections,templates}/**/*.{ts,tsx}", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
const utilFiles = import.meta.glob("/src/utils/**/*.ts", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
const hookFiles = import.meta.glob("/src/hooks/**/*.ts", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
const animationFiles = import.meta.glob("/src/animations/**/*.ts", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
const constantFiles = import.meta.glob("/src/constants/**/*.ts", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
const typeFiles = import.meta.glob("/src/types/**/*.ts", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
const cssFiles = import.meta.glob("/src/index.css", { query: "?raw", import: "default", eager: true }) as Record<string, string>;

function getSourceFiles(): Record<string, string> {
  return {
    ...componentFiles,
    ...utilFiles,
    ...hookFiles,
    ...animationFiles,
    ...constantFiles,
    ...typeFiles,
    ...cssFiles,
  };
}

function stripLeadingSlash(p: string): string {
  return p.replace(/^\//, "");
}

/* ── Configuration file generators ── */

function generatePackageJson(): string {
  return JSON.stringify(
    {
      name: "portfolio",
      private: true,
      version: "1.0.0",
      type: "module",
      scripts: {
        dev: "vite",
        build: "tsc && vite build",
        preview: "vite preview",
      },
      dependencies: {
        "framer-motion": "^12.42.0",
        "lucide-react": "^1.22.0",
        react: "^19.2.7",
        "react-dom": "^19.2.7",
        tailwindcss: "^4.3.1",
        "@tailwindcss/vite": "^4.3.1",
      },
      devDependencies: {
        typescript: "~6.0.2",
        vite: "^8.1.0",
        "@types/react": "^19.2.17",
        "@types/react-dom": "^19.2.3",
      },
    },
    null,
    2
  );
}

function generateViteConfig(): string {
  return `import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [tailwindcss()],
});
`;
}

function generateTsconfig(): string {
  return JSON.stringify(
    {
      compilerOptions: {
        target: "ES2020",
        useDefineForClassFields: true,
        lib: ["ES2020", "DOM", "DOM.Iterable"],
        module: "ESNext",
        skipLibCheck: true,
        moduleResolution: "bundler",
        allowImportingTsExtensions: true,
        resolveJsonModule: true,
        isolatedModules: true,
        noEmit: true,
        jsx: "react-jsx",
        strict: true,
        noUnusedLocals: true,
        noUnusedParameters: true,
        noFallthroughCasesInSwitch: true,
      },
      include: ["src"],
    },
    null,
    2
  );
}

function generateIndexHtml(domain: Domain): string {
  return `<!doctype html>
<html lang="en" class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${domain === "engineering" ? "Engineering" : "MBA"} Portfolio</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap"
      rel="stylesheet"
    />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`;
}

function generateMainTsx(): string {
  return `import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
`;
}

function generateAppTsx(): string {
  return `import { PortfolioProvider } from "./context/PortfolioContext";
import { PortfolioView } from "./pages/PortfolioView";

export default function App() {
  return (
    <PortfolioProvider>
      <PortfolioView />
    </PortfolioProvider>
  );
}
`;
}

/* ── Context generator ── */
function generateContext(input: ExportInput): string {
  const { domain, sectionConfigs, customization, theme } = input;

  const configsJs = JSON.stringify(sectionConfigs, null, 2);
  const customJs = JSON.stringify(customization, null, 2);

  return `import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import type { Domain, ThemeMode, SectionConfig, TemplateCustomization, EngineeringData, MBAData } from "../types";
import { engineeringData } from "../data/engineering";
import { mbaData } from "../data/mba";

interface PortfolioContextValue {
  domain: Domain;
  setDomain: (d: Domain) => void;
  theme: ThemeMode;
  setTheme: (t: ThemeMode) => void;
  setViewMode: (m: string) => void;
  sectionConfigs: SectionConfig[];
  customization: TemplateCustomization;
  getActiveData: () => EngineeringData | MBAData;
}

const initialSectionConfigs: SectionConfig[] = ${configsJs};

const initialCustomization: TemplateCustomization = ${customJs};

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [domain, setDomain] = useState<Domain>("${domain}");
  const [theme, setTheme] = useState<ThemeMode>("${theme}");

  const setViewMode = useCallback((_m: string) => {
    /* no-op in view-only export */
  }, []);

  /* Apply customization CSS */
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--color-primary", initialCustomization.accentColor);
    root.style.setProperty("--color-primary-hover", initialCustomization.accentColor + "cc");
    root.style.setProperty("--color-primary-active", initialCustomization.accentColor + "99");
    root.style.setProperty("--color-primary-glow", initialCustomization.accentColor + "26");
    root.style.setProperty("--color-border-primary", initialCustomization.accentColor + "40");

    const radiusMap: Record<string, string> = { sm: "6px", md: "10px", lg: "14px" };
    root.style.setProperty("--radius-custom", radiusMap[initialCustomization.borderRadius]);
    root.style.setProperty("--card-padding", initialCustomization.cardDensity === "compact" ? "1rem" : "1.5rem");

    const spacing = initialCustomization.sectionSpacing === "spacious" ? "10rem" : "7rem";
    root.style.setProperty("--section-spacing", spacing);

    const radius = radiusMap[initialCustomization.borderRadius];
    let styleEl = document.getElementById("template-custom-styles") as HTMLStyleElement;
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = "template-custom-styles";
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = \`
      .rounded-custom { border-radius: \${radius} !important; }
      section[id] { padding-top: \${spacing} !important; padding-bottom: \${spacing} !important; }
      .card-density-compact .card-padding { padding: 1rem !important; }
      .card-density-comfortable .card-padding { padding: 1.5rem !important; }
    \`;
  }, []);

  /* Sync theme */
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  return (
    <PortfolioContext.Provider value={{
      domain, setDomain,
      theme, setTheme,
      setViewMode,
      sectionConfigs: initialSectionConfigs,
      customization: initialCustomization,
      getActiveData: () => domain === "engineering" ? engineeringData : mbaData,
    }}>
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error("usePortfolio must be used within PortfolioProvider");
  return ctx;
}
`;
}

/* ── PortfolioView generator ── */
function generatePortfolioView(): string {
  return `import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sun, Moon, Globe } from "lucide-react";
import type { Project, CaseStudy, SectionId, EngineeringData, MBAData } from "../types";
import { usePortfolio } from "../context/PortfolioContext";
import { Container } from "../components/ui";

import {
  HeroSection,
  AboutSection,
  SkillsSection,
  ExperienceSection,
  FeaturedProjectsSection,
  FeaturedCaseStudiesSection,
  ProofOfWorkSection,
  AchievementsSection,
  ResumeSection,
  ContactSection,
} from "../components/sections";

import { ProjectDetail, CaseStudyDetail } from "../components/templates";

const themeIcons: Record<string, React.ElementType> = { dark: Moon, light: Sun, "high-contrast": Sun };

export function PortfolioView() {
  const { domain, setDomain, theme, setTheme, sectionConfigs, getActiveData } = usePortfolio();
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedCaseStudy, setSelectedCaseStudy] = useState<CaseStudy | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const isEngineering = domain === "engineering";
  const data = getActiveData();

  const contactInfo = useMemo(() => ({
    linkedin: data.personalInfo.socialLinks.find((l) => l.platform === "LinkedIn")?.url || "#",
    github: data.personalInfo.socialLinks.find((l) => l.platform === "GitHub")?.url || "#",
    email: data.personalInfo.email,
    name: data.personalInfo.name,
  }), [data]);

  const ThemeIcon = themeIcons[theme] || Moon;

  /* ── Navigation ── */
  const [activeSection, setActiveSection] = useState("");
  const activeSectionRef = useRef("");
  const NAVBAR_HEIGHT = 56;

  const navItems = useMemo(() => sectionConfigs
    .filter((s) => s.visible && s.id !== "hero" && s.id !== "contact")
    .map((s) => ({ id: s.id, label: s.label })), [sectionConfigs]);

  useEffect(() => {
    const sectionIds = navItems.map((item) => item.id);
    if (sectionIds.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          const id = visible[0].target.id;
          setActiveSection(id);
          activeSectionRef.current = id;
        }
      },
      { rootMargin: \`-\${NAVBAR_HEIGHT + 16}px 0px -55% 0px\`, threshold: 0 }
    );
    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [navItems]);

  const scrollTo = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el || activeSectionRef.current === id) return;
    const top = el.getBoundingClientRect().top + window.scrollY - NAVBAR_HEIGHT;
    window.scrollTo({ top, behavior: "smooth" });
  }, []);

  /* ── Render sections ── */
  const renderSections = () => {
    const sectionRenderers: Record<SectionId, () => React.ReactNode> = {
      hero: () => <HeroSection personalInfo={data.personalInfo} resume={data.resume} domain={domain} hasCustomized={true} studentMode={false} labels={data.labels.hero} />,
      about: () => <AboutSection profile={data.profile} careerObjective={data.careerObjective} education={data.education} aboutMeta={data.aboutMeta} location={data.personalInfo.location} labels={data.labels.about} />,
      skills: () => <SkillsSection skills={data.skills} title={data.labels.skills.title} subtitle={data.labels.skills.subtitle} />,
      experience: () => <ExperienceSection experience={data.experience} labels={data.labels.experience} />,
      "featured-work": () => isEngineering
        ? <FeaturedProjectsSection projects={(data as EngineeringData).projects} onProjectClick={setSelectedProject} labels={data.labels.featuredProjects} />
        : <FeaturedCaseStudiesSection caseStudies={(data as MBAData).caseStudies} onCaseStudyClick={setSelectedCaseStudy} labels={data.labels.featuredCaseStudies} />,
      "proof-of-work": () => <ProofOfWorkSection items={data.proofOfWork} labels={data.labels.proofOfWork} />,
      achievements: () => <AchievementsSection achievements={data.achievements} labels={data.labels.achievements} />,
      resume: () => <ResumeSection resume={data.resume} labels={data.labels.resume} />,
      contact: () => <ContactSection personalInfo={data.personalInfo} labels={data.labels.contact} />,
    };

    return sectionConfigs.map((config) => {
      if (!config.visible) return null;
      const renderFn = sectionRenderers[config.id];
      if (!renderFn) return null;
      return (
        <div key={config.id} id={config.id === "hero" ? undefined : config.id}>
          {config.collapsed ? null : renderFn()}
        </div>
      );
    });
  };

  return (
    <div className="min-h-screen bg-background text-on-background">
      {/* Navigation */}
      <div className="fixed top-0 left-0 right-0 z-navbar bg-background/80 backdrop-blur-xl border-b border-white/[0.08]">
        <Container>
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold tracking-tight cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
                Portfolio
              </span>
            </div>

            <nav className="hidden md:flex items-center gap-5">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => scrollTo(item.id)}
                  className={\`text-[11px] uppercase tracking-widest font-medium transition-colors \${
                    activeSection === item.id ? "text-primary" : "text-muted hover:text-on-surface"
                  }\`}
                  aria-current={activeSection === item.id ? "true" : undefined}
                >
                  {item.label}
                </button>
              ))}
              <span className="w-px h-3 bg-border mx-1" />
              <div className="flex items-center gap-1 p-0.5 rounded-md bg-white/[0.02] border border-border" role="group" aria-label="Domain">
                <button onClick={() => setDomain("engineering")} className={\`flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-medium transition-all duration-300 \${isEngineering ? "bg-primary/10 text-primary" : "text-muted hover:text-on-surface"}\`} aria-label="Engineering domain">
                  <Globe size={12} /> Engineering
                </button>
                <button onClick={() => setDomain("mba")} className={\`flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-medium transition-all duration-300 \${!isEngineering ? "bg-primary/10 text-primary" : "text-muted hover:text-on-surface"}\`} aria-label="MBA domain">
                  <Globe size={12} /> MBA
                </button>
              </div>
              <button onClick={() => setTheme(theme === "dark" ? "light" : theme === "light" ? "high-contrast" : "dark")} className="p-1.5 rounded-md text-muted hover:text-on-surface hover:bg-white/[0.03] transition-all" aria-label={\`Theme: \${theme}\`}>
                <ThemeIcon size={13} />
              </button>
            </nav>
          </div>
        </Container>
      </div>

      {/* Main Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={domain}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        >
          {renderSections()}
        </motion.div>
      </AnimatePresence>

      {/* Footer */}
      <footer className="border-t border-border print:hidden">
        <Container>
          <div className="flex flex-col md:flex-row items-center justify-between py-10 gap-4">
            <p className="text-sm text-muted">&copy; {new Date().getFullYear()} {data.personalInfo.name}</p>
            <div className="flex items-center gap-5">
              <button onClick={() => scrollTo("about")} className="text-xs text-muted hover:text-on-surface transition-colors">About</button>
              <button onClick={() => scrollTo("contact")} className="text-xs text-muted hover:text-on-surface transition-colors">Contact</button>
              <button onClick={() => scrollTo("resume")} className="text-xs text-muted hover:text-on-surface transition-colors">Resume</button>
            </div>
          </div>
        </Container>
      </footer>

      {/* Detail Modals */}
      <ProjectDetail project={selectedProject} isOpen={!!selectedProject} onClose={() => setSelectedProject(null)} contact={contactInfo} labels={data.labels.projectDetail} />
      <CaseStudyDetail caseStudy={selectedCaseStudy} isOpen={!!selectedCaseStudy} onClose={() => setSelectedCaseStudy(null)} contact={contactInfo} labels={data.labels.caseStudyDetail} />
    </div>
  );
}
`;
}

/* ── README generator ── */
function generateReadme(): string {
  return `# Portfolio Website

A personal portfolio website built with React, TypeScript, and Vite.

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Install

\`\`\`bash
npm install
\`\`\`

### Development

\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build

\`\`\`bash
npm run build
\`\`\`

The built files will be in the \`dist/\` directory.

### Preview

\`\`\`bash
npm run preview
\`\`\`

---

## Deployment

### Vercel

1. Push the project to a GitHub repository.
2. Go to [vercel.com](https://vercel.com) and import the repository.
3. Vercel will automatically detect Vite and configure the build.
4. Click **Deploy**.

### Netlify

1. Push the project to a GitHub repository.
2. Go to [netlify.com](https://netlify.com) and import the repository.
3. Set the build command to \`npm run build\`.
4. Set the publish directory to \`dist\`.
5. Click **Deploy**.

### GitHub Pages

1. In \`vite.config.ts\`, add \`base: "/<repository-name>/"\`.
2. Push to GitHub and enable GitHub Pages from the \`gh-pages\` branch.
3. Run \`npm run build\` and deploy the \`dist/\` folder.

---

Built with [React](https://react.dev) + [Vite](https://vite.dev) + [Tailwind CSS](https://tailwindcss.com).
`;
}

/* ── Uploaded assets handler ── */
async function addUploadedFiles(zip: JSZip, files: UploadedFile[]): Promise<void> {
  for (const file of files) {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const path = "public/uploads/" + safeName;
    try {
      const buffer = await file.file.arrayBuffer();
      zip.file(path, buffer);
    } catch {
      /* skip files that can't be read */
    }
  }
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* ── Main export function ── */
export async function exportWebsite(input: ExportInput): Promise<void> {
  const zip = new JSZip();
  const sourceFiles = getSourceFiles();

  /* 1. Add source files (skipping data, context, pages, and editing components) */
  for (const [filePath, content] of Object.entries(sourceFiles)) {
    const relPath = stripLeadingSlash(filePath);
    if (relPath.startsWith("src/data/")) continue;
    if (relPath === "src/context/PortfolioContext.tsx") continue;
    if (relPath.startsWith("src/pages/")) continue;
    if (relPath === "src/App.tsx" || relPath === "src/main.tsx") continue;
    if (relPath.startsWith("src/components/forms/")) continue;
    if (relPath.startsWith("src/components/workspace/")) continue;
    if (relPath.startsWith("src/components/preview/")) continue;
    if (relPath === "src/components/sections/SectionManagementControls.tsx") continue;
    if (relPath.startsWith("src/components/customization/")) continue;
    if (relPath === "src/utils/websiteExport.ts") continue;
    if (relPath === "src/utils/portfolioConfig.ts") continue;
    if (relPath === "src/components/sections/index.ts") continue;
    zip.file(relPath, content);
  }

  /* 2. Generate data files */
  zip.file("src/data/engineering.ts", input.engineeringDataStr);
  zip.file("src/data/mba.ts", input.mbaDataStr);
  zip.file("src/data/index.ts", "export { engineeringData } from './engineering';\nexport { mbaData } from './mba';\n");

  /* 3. Generate context */
  zip.file("src/context/PortfolioContext.tsx", generateContext(input));

  /* 4. Generate pages */
  zip.file("src/pages/PortfolioView.tsx", generatePortfolioView());

  /* 4a. Generate clean barrel exports (excluding editing-only files) */
  zip.file("src/components/sections/index.ts", `export { HeroSection } from './HeroSection';
export { AboutSection } from './AboutSection';
export { SkillsSection } from './SkillsSection';
export { ExperienceSection } from './ExperienceSection';
export { FeaturedProjectsSection } from './FeaturedProjectsSection';
export { FeaturedCaseStudiesSection } from './FeaturedCaseStudiesSection';
export { ProofOfWorkSection } from './ProofOfWorkSection';
export { AchievementsSection } from './AchievementsSection';
export { ResumeSection } from './ResumeSection';
export { ContactSection } from './ContactSection';
`);

  /* 5. Generate App and main */
  zip.file("src/App.tsx", generateAppTsx());
  zip.file("src/main.tsx", generateMainTsx());

  /* 6. Config files */
  zip.file("package.json", generatePackageJson());
  zip.file("vite.config.ts", generateViteConfig());
  zip.file("tsconfig.json", generateTsconfig());
  zip.file("index.html", generateIndexHtml(input.domain));

  /* 6a. Type declarations for CSS imports */
  zip.file("src/vite-env.d.ts", `/// <reference types="vite/client" />\n`);

  /* 7. README */
  zip.file("README.md", generateReadme());

  /* 8. Uploaded assets */
  await addUploadedFiles(zip, input.uploadedFiles);

  /* 9. Download */
  const blob = await zip.generateAsync({ type: "blob" });
  downloadBlob(blob, "portfolio-website.zip");
}
