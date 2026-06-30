import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Code2, Briefcase, Menu, X, Sun, Moon, Eye, Edit3, Upload, Printer, GraduationCap, Sparkles, Download, Upload as UploadIcon, RotateCcw } from "lucide-react";
import type { Project, CaseStudy, EngineeringData, MBAData, SectionId, Domain } from "../types";
import { PortfolioProvider, usePortfolio } from "../context/PortfolioContext";
import { engineeringData as engStatic, mbaData as mbaStatic } from "../data";
import { DataSummary } from "../components/preview/DataSummary";
import { UploadWorkspace } from "../components/workspace/UploadWorkspace";
import { FormEditor } from "../components/forms/FormEditor";
import { SectionManagementControls } from "../components/sections/SectionManagementControls";
import { CustomizationPanel } from "../components/customization/CustomizationPanel";
import { exportWebsite } from "../utils/websiteExport";
import { buildExportConfig, downloadConfig, importConfig } from "../utils/portfolioConfig";
import { ConfirmDialog } from "../components/ui";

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
import { Container } from "../components/ui";

const themeIcons: Record<string, React.ElementType> = { dark: Moon, light: Sun, "high-contrast": Sun };

/* Welcome hint card for first-time users */
function WelcomeHint({ onDismiss }: { onDismiss: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className="max-w-lg mx-auto mb-8"
    >
      <div className="relative bg-surface border border-border rounded-xl p-5 shadow-lg">
        <button
          onClick={onDismiss}
          className="absolute top-3 right-3 p-1 text-muted/40 hover:text-muted transition-colors rounded"
          aria-label="Dismiss welcome"
        >
          <X size={12} />
        </button>
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary/[0.06] flex items-center justify-center flex-shrink-0">
            <Sparkles size={14} className="text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-on-surface mb-2">Welcome!</p>
            <p className="text-xs text-muted leading-relaxed mb-2">
              This is a reusable portfolio template.
            </p>
            <ol className="text-xs text-muted leading-relaxed list-decimal list-inside space-y-0.5">
              <li>Choose Engineering or MBA.</li>
              <li>Customize your information.</li>
              <li>Upload your work.</li>
              <li>Preview your portfolio website.</li>
            </ol>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function PortfolioInner() {
  const { domain, setDomain, theme, setTheme, viewMode, setViewMode, sectionConfigs, toggleSectionVisibility, toggleSectionCollapse, moveSectionUp, moveSectionDown, customization, studentMode, setStudentMode, getActiveData, hasCustomized, welcomeDismissed, dismissWelcome, formState, workspace, importState, resetTemplate } = usePortfolio();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedCaseStudy, setSelectedCaseStudy] = useState<CaseStudy | null>(null);

  /* Clear detail modals when domain switches */
  useEffect(() => {
    setSelectedProject(null);
    setSelectedCaseStudy(null);
  }, [domain]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  /* Apply customization CSS custom properties */
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--color-primary", customization.accentColor);
    root.style.setProperty("--color-primary-hover", customization.accentColor + "cc");
    root.style.setProperty("--color-primary-active", customization.accentColor + "99");
    root.style.setProperty("--color-primary-glow", customization.accentColor + "26");
    root.style.setProperty("--color-border-primary", customization.accentColor + "40");

    const radiusMap: Record<string, string> = { sm: "6px", md: "10px", lg: "14px" };
    root.style.setProperty("--radius-custom", radiusMap[customization.borderRadius]);

    root.style.setProperty("--card-padding", customization.cardDensity === "compact" ? "1rem" : "1.5rem");

    const spacing = customization.sectionSpacing === "spacious" ? "10rem" : "7rem";
    root.style.setProperty("--section-spacing", spacing);

    /* Inject a style rule to apply section spacing */
    let styleEl = document.getElementById("template-custom-styles") as HTMLStyleElement;
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = "template-custom-styles";
      document.head.appendChild(styleEl);
    }
    const radius = radiusMap[customization.borderRadius];
    styleEl.textContent = `
      .rounded-custom { border-radius: ${radius} !important; }
      section[id] { padding-top: ${spacing} !important; padding-bottom: ${spacing} !important; }
      .card-density-compact .card-padding { padding: 1rem !important; }
      .card-density-comfortable .card-padding { padding: 1.5rem !important; }
    `;
  }, [customization]);

  useEffect(() => {
    return () => {
      const el = document.getElementById("template-custom-styles");
      if (el) el.remove();
    };
  }, []);

  const isEngineering = domain === "engineering";
  const data = getActiveData();
  const vm = viewMode; /* avoid TS narrowing in JSX ternaries */

  const contactInfo = useMemo(() => ({
    linkedin: data.personalInfo.socialLinks.find((l) => l.platform === "LinkedIn")?.url || "#",
    github: data.personalInfo.socialLinks.find((l) => l.platform === "GitHub")?.url || "#",
    email: data.personalInfo.email,
    name: data.personalInfo.name,
  }), [data]);

  const [activeSection, setActiveSection] = useState("");
  const activeSectionRef = useRef("");
  const TOOLBAR_HEIGHT = 40;
  const NAVBAR_HEIGHT = 56 + (studentMode ? TOOLBAR_HEIGHT : 0);

  const ThemeIcon = themeIcons[theme] || Moon;

  /* Build nav items from section configs (only visible ones) */
  const navItems = useMemo(() => sectionConfigs
    .filter((s) => s.visible && s.id !== "hero" && s.id !== "contact")
    .map((s) => ({ id: s.id, label: s.label })), [sectionConfigs]);

  /* Track active section via IntersectionObserver */
  useEffect(() => {
    const sectionIds = navItems.map((item) => item.id);
    if (sectionIds.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        /* Pick the topmost intersecting section */
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          const id = visible[0].target.id;
          setActiveSection(id);
          activeSectionRef.current = id;
        }
      },
      {
        rootMargin: `-${NAVBAR_HEIGHT + 16}px 0px -55% 0px`,
        threshold: 0,
      }
    );

    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [navItems, studentMode]);

  const scrollTo = useCallback((id: string) => {
    setMobileNavOpen(false);
    const el = document.getElementById(id);
    if (!el) return;

    /* Don't scroll if this section is already active/visible */
    if (activeSectionRef.current === id) return;

    const height = 56 + (studentMode ? TOOLBAR_HEIGHT : 0);
    const top = el.getBoundingClientRect().top + window.scrollY - height;
    window.scrollTo({ top, behavior: "smooth" });
  }, [studentMode]);

  const [exporting, setExporting] = useState(false);

  const handleExport = useCallback(async () => {
    function mergeData(domain: Domain): string {
      const staticData = domain === "engineering" ? engStatic : mbaStatic;
      const base: Record<string, any> = {
        personalInfo: { ...staticData.personalInfo, ...formState.personalInfo },
        aboutMeta: { ...staticData.aboutMeta, ...formState.aboutMeta },
        profile: formState.profile || staticData.profile,
        careerObjective: formState.careerObjective || staticData.careerObjective,
        education: formState.education.length > 0 ? formState.education : staticData.education,
        skills: formState.skills.length > 0 ? formState.skills : staticData.skills,
        experience: formState.experience.length > 0 ? formState.experience : staticData.experience,
        proofOfWork: formState.proofOfWork.length > 0 ? formState.proofOfWork : staticData.proofOfWork,
        achievements: formState.achievements.length > 0 ? formState.achievements : staticData.achievements,
        resume: formState.resume.url ? formState.resume : staticData.resume,
        labels: staticData.labels,
      };
      if (domain === "engineering") {
        const d = { ...base, projects: formState.projects.length > 0 ? formState.projects : (staticData as EngineeringData).projects };
        return `import type { EngineeringData } from "../types";\n\nexport const engineeringData: EngineeringData = ${JSON.stringify(d, null, 2)};\n`;
      }
      const d = { ...base, caseStudies: formState.caseStudies.length > 0 ? formState.caseStudies : (staticData as MBAData).caseStudies };
      return `import type { MBAData } from "../types";\n\nexport const mbaData: MBAData = ${JSON.stringify(d, null, 2)};\n`;
    }

    try {
      setExporting(true);
      await exportWebsite({
        domain,
        sectionConfigs,
        customization,
        theme,
        uploadedFiles: workspace.files,
        engineeringDataStr: mergeData("engineering"),
        mbaDataStr: mergeData("mba"),
      });
    } finally {
      setExporting(false);
    }
  }, [domain, formState, sectionConfigs, customization, theme, workspace.files]);

  const handleExportData = useCallback(() => {
    const config = buildExportConfig(domain, theme, studentMode, customization, sectionConfigs, formState);
    downloadConfig(config);
  }, [domain, theme, studentMode, customization, sectionConfigs, formState]);

  const importInputRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const handleImportTrigger = useCallback(() => {
    importInputRef.current?.click();
  }, []);

  const handleImportFile = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = importConfig(text);
      if (!result.success) {
        setImportError(result.error ?? "Unknown error");
        return;
      }
      if (result.config) {
        importState(result.config);
      }
    } catch {
      setImportError("Failed to read file. Please try again.");
    } finally {
      if (importInputRef.current) importInputRef.current.value = "";
    }
  }, [importState]);

  const handleResetConfirm = useCallback(() => {
    resetTemplate();
    setResetConfirmOpen(false);
  }, [resetTemplate]);

  const handleResetCancel = useCallback(() => {
    setResetConfirmOpen(false);
  }, []);

  /* ── Render sections helper ── */
  const renderSections = () => {
    const sectionRenderers: Record<SectionId, () => React.ReactNode> = {
      hero: () => <HeroSection personalInfo={data.personalInfo} resume={data.resume} domain={domain} hasCustomized={hasCustomized} studentMode={studentMode} onEdit={() => setViewMode("edit")} labels={data.labels.hero} />,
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

    return sectionConfigs.map((config, idx) => {
      if (!config.visible) return null;
      const renderFn = sectionRenderers[config.id];
      if (!renderFn) return null;
      return (
        <div key={config.id} id={config.id === "hero" ? undefined : config.id} className="group/section relative">
          {/* Section management controls (shown in edit mode) */}
          {viewMode === "edit" && config.id !== "hero" && config.id !== "contact" && (
            <div className="absolute -left-12 top-8 flex flex-col items-center gap-1 z-10">
              <SectionManagementControls
                section={config}
                isFirst={idx === 0 || !sectionConfigs[idx - 1]?.visible}
                isLast={idx === sectionConfigs.length - 1 || !sectionConfigs[idx + 1]?.visible}
                onToggleVisibility={toggleSectionVisibility}
                onToggleCollapse={toggleSectionCollapse}
                onMoveUp={moveSectionUp}
                onMoveDown={moveSectionDown}
              />
            </div>
          )}
          {config.collapsed ? (
            <div className="py-4 border-b border-border">
              <div className="max-w-3xl mx-auto flex items-center justify-between">
                <span className="text-xs font-medium text-muted">{config.label} (collapsed)</span>
                <button onClick={() => toggleSectionCollapse(config.id)} className="text-[10px] text-primary hover:text-primary/70 transition-colors">Expand</button>
              </div>
            </div>
          ) : (
            renderFn()
          )}
        </div>
      );
    });
  };

  /* ── Workflow steps bar ── */
  const workflowSteps = [
    { id: "domain", label: studentMode ? "Choose Role" : "Choose Domain", done: true, active: false },
    { id: "upload", label: "Upload Your Work", done: viewMode === "upload" || viewMode === "edit", active: viewMode === "upload" },
    { id: "edit", label: "Edit Portfolio", done: viewMode === "edit", active: viewMode === "edit" },
    { id: "preview", label: "Portfolio Preview", done: false, active: false },
  ];

  /* ── Render: Upload Mode ── */
  if (viewMode === "upload") {
    return (
      <div className="min-h-screen bg-background text-on-background">
        <ModeNav />
        <WorkflowBar steps={workflowSteps} />
        <UploadWorkspace />
        <DataSummary />
      </div>
    );
  }

  /* ── Render: Edit ── */
  if (viewMode === "edit") {
    return (
      <div className="min-h-screen bg-background text-on-background">
        <ModeNav />
        <WorkflowBar steps={workflowSteps} />
        <FormEditor />
        <DataSummary />
      </div>
    );
  }

  /* ── Render: View Mode (default portfolio) ── */
  return (
    <div className="min-h-screen bg-background text-on-background">
      {/* Navigation */}
      <div className="fixed top-0 left-0 right-0 z-navbar bg-background/80 backdrop-blur-xl border-b border-white/[0.08]">
        <Container>
          <div className="flex items-center justify-between h-14">
            {/* LEFT: Logo */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="text-sm font-semibold tracking-tight cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
                Portfolio Template
              </span>
              {!hasCustomized && (
                <span className="text-[9px] text-muted/30 border border-border/50 rounded-full px-2 py-0.5 uppercase tracking-[0.12em] font-medium leading-none">
                  Sample
                </span>
              )}
            </div>

            {/* CENTER: Section nav links (xl screens) */}
            <nav className="hidden xl:flex items-center gap-0.5">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => scrollTo(item.id)}
                  className="relative px-2.5 py-1 text-[10px] uppercase tracking-[0.15em] font-medium transition-colors text-muted hover:text-on-surface"
                  aria-current={activeSection === item.id ? "true" : undefined}
                >
                  {item.label}
                  {activeSection === item.id && (
                    <span className="absolute bottom-[-1px] left-1/2 -translate-x-1/2 w-3 h-[2px] bg-primary rounded-full" />
                  )}
                </button>
              ))}
            </nav>

            {/* RIGHT: Primary controls */}
            <div className="flex items-center gap-2 flex-shrink-0">
              {/* Customize (primary action) */}
              <button
                onClick={() => { setStudentMode(!studentMode); if (!studentMode) setViewMode("view"); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] font-medium transition-all duration-200 ${
                  studentMode
                    ? "bg-primary/10 text-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                    : "text-muted hover:bg-white/[0.03] hover:text-on-surface"
                }`}
                aria-label={`Customize: ${studentMode ? "enabled" : "disabled"}`}
                aria-pressed={studentMode}
              >
                <GraduationCap size={12} /> {studentMode ? "Customize" : "Customize Portfolio"}
              </button>

              {/* Preview (secondary, only when student mode is on) */}
              {studentMode && (
                <button
                  onClick={() => setViewMode("view")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] font-medium transition-all duration-200 ${
                    vm === "view"
                      ? "bg-primary/10 text-primary"
                      : "text-muted hover:bg-white/[0.03] hover:text-on-surface"
                  }`}
                  aria-label="Portfolio preview"
                >
                  <Eye size={12} /> Preview
                </button>
              )}

              {/* Domain toggle */}
              <div className="flex items-center gap-0.5 p-0.5 rounded-md bg-white/[0.02]" role="group" aria-label="Domain">
                <button
                  onClick={() => setDomain("engineering")}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-medium transition-all duration-200 ${
                    isEngineering ? "bg-primary/10 text-primary" : "text-muted hover:text-on-surface"
                  }`}
                  aria-label="Engineering domain"
                >
                  <Code2 size={12} /> Engineering
                </button>
                <button
                  onClick={() => setDomain("mba")}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-medium transition-all duration-200 ${
                    !isEngineering ? "bg-primary/10 text-primary" : "text-muted hover:text-on-surface"
                  }`}
                  aria-label="MBA domain"
                >
                  <Briefcase size={12} /> MBA
                </button>
              </div>

              {/* Theme toggle (always last) */}
              <button
                onClick={() => setTheme(theme === "dark" ? "light" : theme === "light" ? "high-contrast" : "dark")}
                className="p-1.5 rounded-md text-muted hover:bg-white/[0.03] hover:text-on-surface transition-all"
                aria-label={`Theme: ${theme}`}
              >
                <ThemeIcon size={13} />
              </button>

              {/* Mobile hamburger */}
              <button
                onClick={() => setMobileNavOpen(!mobileNavOpen)}
                className="lg:hidden p-2 text-muted hover:text-on-surface"
                aria-label={mobileNavOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileNavOpen}
              >
                {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
          </div>
        </Container>

        {/* Toolbar (visible when student mode is on) */}
        <AnimatePresence>
          {studentMode && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="border-t border-white/[0.06] overflow-hidden"
            >
              <Container>
                <div className="flex items-center justify-between h-10">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setViewMode("edit")}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded text-[10px] font-medium transition-all ${
                        vm === "edit" ? "bg-primary/10 text-primary" : "text-muted hover:text-on-surface hover:bg-white/[0.03]"
                      }`}
                    >
                      <Edit3 size={10} /> Edit Portfolio
                    </button>
                    <button
                      onClick={() => setViewMode("upload")}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded text-[10px] font-medium transition-all ${
                        vm === "upload" ? "bg-primary/10 text-primary" : "text-muted hover:text-on-surface hover:bg-white/[0.03]"
                      }`}
                    >
                      <Upload size={10} /> Upload Your Work
                    </button>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={handleExport}
                      disabled={exporting}
                      className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-medium text-muted hover:text-on-surface hover:bg-white/[0.03] transition-all disabled:opacity-50"
                    >
                      <Download size={10} /> {exporting ? "Exporting..." : "Export Website"}
                    </button>
                    <button
                      onClick={handleExportData}
                      className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-medium text-muted hover:text-on-surface hover:bg-white/[0.03] transition-all"
                    >
                      <Download size={10} /> Export Data
                    </button>
                    <button
                      onClick={handleImportTrigger}
                      className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-medium text-muted hover:text-on-surface hover:bg-white/[0.03] transition-all"
                    >
                      <UploadIcon size={10} /> Import Data
                    </button>
                    <button
                      onClick={() => setResetConfirmOpen(true)}
                      className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-medium text-muted hover:text-error hover:bg-error/5 transition-all"
                    >
                      <RotateCcw size={10} /> Reset
                    </button>
                    <span className="w-px h-3 bg-white/[0.06]" />
                    <button
                      onClick={() => window.print()}
                      className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-medium text-muted hover:text-on-surface hover:bg-white/[0.03] transition-all"
                    >
                      <Printer size={10} /> Print
                    </button>
                  </div>
                </div>
              </Container>
              <input ref={importInputRef} type="file" accept=".json" onChange={handleImportFile} className="hidden" aria-hidden="true" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Nav Drawer */}
        <AnimatePresence>
          {mobileNavOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden border-t border-border bg-surface/95 backdrop-blur-xl"
            >
              <Container>
                <div className="flex flex-col py-4 gap-1">
                  {navItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => scrollTo(item.id)}
                      className={`text-sm transition-colors py-2 text-left ${
                        activeSection === item.id
                          ? "text-primary font-medium"
                          : "text-muted hover:text-on-surface"
                      }`}
                      aria-current={activeSection === item.id ? "true" : undefined}
                    >
                      {item.label}
                    </button>
                  ))}
                  <div className="border-t border-border my-3 pt-3 flex flex-col gap-2">
                    <button
                      onClick={() => { setStudentMode(!studentMode); setMobileNavOpen(false); }}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                        studentMode ? "bg-primary/10 text-primary" : "bg-white/[0.03] text-muted"
                      }`}
                    >
                      <GraduationCap size={12} /> {studentMode ? "Customize" : "Customize Portfolio"}
                    </button>
                    {studentMode && (
                      <div className="flex items-center gap-2">
                        <button onClick={() => setViewMode("view")} className="px-3 py-1.5 rounded-md text-xs font-medium bg-primary/10 text-primary">
                          <Eye size={12} /> Preview
                        </button>
                        <button onClick={() => setViewMode("edit")} className="px-3 py-1.5 rounded-md text-xs font-medium bg-white/[0.03] text-muted">
                          <Edit3 size={12} /> Edit
                        </button>
                        <button onClick={() => setViewMode("upload")} className="px-3 py-1.5 rounded-md text-xs font-medium bg-white/[0.03] text-muted">
                          <Upload size={12} /> Upload
                        </button>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <button onClick={() => { setDomain("engineering"); setMobileNavOpen(false); }} className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${isEngineering ? "bg-primary/10 text-primary" : "bg-white/[0.03] text-muted"}`}>
                        <Code2 size={13} /> Engineering
                      </button>
                      <button onClick={() => { setDomain("mba"); setMobileNavOpen(false); }} className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${!isEngineering ? "bg-primary/10 text-primary" : "bg-white/[0.03] text-muted"}`}>
                        <Briefcase size={13} /> MBA
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => setTheme(theme === "dark" ? "light" : theme === "light" ? "high-contrast" : "dark")} className="px-3 py-1.5 rounded-md text-xs bg-white/[0.03] text-muted">
                        <ThemeIcon size={12} /> {theme}
                      </button>
                      <button onClick={() => window.print()} className="px-3 py-1.5 rounded-md text-xs bg-white/[0.03] text-muted">
                        <Printer size={12} /> Print
                      </button>
                    </div>
                    {studentMode && (
                      <>
                        <button onClick={handleExport} disabled={exporting} className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 transition-all disabled:opacity-50 w-full">
                          <Download size={12} /> {exporting ? "Exporting..." : "Export Website"}
                        </button>
                        <div className="flex items-center gap-2">
                          <button onClick={handleExportData} className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs bg-white/[0.03] text-muted hover:text-on-surface transition-colors">
                            <Download size={12} /> Export Data
                          </button>
                          <button onClick={handleImportTrigger} className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs bg-white/[0.03] text-muted hover:text-on-surface transition-colors">
                            <UploadIcon size={12} /> Import Data
                          </button>
                          <button onClick={() => setResetConfirmOpen(true)} className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs bg-white/[0.03] text-muted hover:text-error hover:bg-error/5 transition-colors">
                            <RotateCcw size={12} /> Reset
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </Container>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Import error toast */}
      <AnimatePresence>
        {importError && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-[60] min-w-[320px] max-w-sm bg-error/10 border border-error/20 rounded-xl p-4 shadow-lg"
            role="alert"
          >
            <div className="flex items-start gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-error mb-1">Import Error</p>
                <p className="text-[11px] text-error/80 whitespace-pre-line">{importError}</p>
              </div>
              <button onClick={() => setImportError(null)} className="p-0.5 text-error/50 hover:text-error transition-colors flex-shrink-0" aria-label="Dismiss error">
                <X size={12} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reset confirmation dialog */}
      <ConfirmDialog
        isOpen={resetConfirmOpen}
        title="Reset Template"
        message="This will restore the original sample portfolio and clear all your changes. This action cannot be undone."
        confirmLabel="Reset"
        cancelLabel="Cancel"
        onConfirm={handleResetConfirm}
        onCancel={handleResetCancel}
        variant="danger"
      />


      {/* Main Content */}
      {!welcomeDismissed && (
        <div className="pt-20">
          <Container>
            <WelcomeHint onDismiss={dismissWelcome} />
          </Container>
        </div>
      )}
      <AnimatePresence mode="wait">
        <motion.div
          key={domain}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          style={{ paddingTop: studentMode && !welcomeDismissed ? 0 : 0 }}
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

      {/* Customization Panel */}
      <CustomizationPanel />
    </div>
  );
}

/* Workflow guidance bar */
function WorkflowBar({ steps }: { steps: { id: string; label: string; done: boolean; active: boolean }[] }) {
  return (
    <div className="pt-14">
      <div className="border-b border-border bg-white/[0.01]">
        <Container>
          <div className="flex items-center gap-0 py-2.5 overflow-x-auto" role="navigation" aria-label="Workflow progress">
            {steps.map((step, i) => (
              <div key={step.id} className="flex items-center gap-0">
                <div className={`flex items-center gap-1.5 px-2 py-1 rounded text-[10px] font-medium whitespace-nowrap transition-colors ${step.active ? "bg-primary/10 text-primary" : step.done ? "text-muted/70" : "text-muted/40"}`} aria-current={step.active ? "step" : undefined}>
                  <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[7px] font-bold ${step.active ? "bg-primary text-white" : step.done ? "bg-primary/20 text-primary" : "bg-white/[0.04] text-muted/40"}`}>
                    {step.done && !step.active ? "✓" : i + 1}
                  </span>
                  {step.label}
                </div>
                {i < steps.length - 1 && <span className="w-4 h-px bg-border mx-0.5" />}
              </div>
            ))}
          </div>
        </Container>
      </div>
    </div>
  );
}

/* ModeNav for upload/edit screens (simpler nav) */
function ModeNav() {
  const { domain, setDomain, theme, setTheme, viewMode, setViewMode, studentMode, setStudentMode, hasCustomized } = usePortfolio();
  const ThemeIcon = themeIcons[theme] || Moon;

  return (
    <div className="fixed top-0 left-0 right-0 z-navbar bg-background/80 backdrop-blur-xl border-b border-white/[0.08]">
      <Container>
        <div className="flex items-center justify-between h-14">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold tracking-tight">Portfolio Template</span>
            {!hasCustomized && (
              <span className="text-[9px] text-muted/30 border border-border/50 rounded-full px-2 py-0.5 uppercase tracking-[0.12em] font-medium leading-none">
                Sample
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => { setStudentMode(!studentMode); if (!studentMode) setViewMode("view"); }}
              className={`flex items-center gap-1 px-2 py-1 rounded text-[10px] font-medium transition-all ${studentMode ? "bg-primary/10 text-primary" : "text-muted hover:text-on-surface"}`}
              aria-label={`Customize: ${studentMode ? "enabled" : "disabled"}`}
              aria-pressed={studentMode}
            >
              <GraduationCap size={11} /> {studentMode ? "On" : "Customize Portfolio"}
            </button>
            <span className="w-px h-3 bg-border" />
            <div className="flex items-center gap-1 p-0.5 rounded-md bg-white/[0.02] border border-border" role="group" aria-label="View mode">
              <button onClick={() => { setViewMode("view"); }} className={`flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium transition-all ${viewMode === "view" ? "bg-primary/10 text-primary" : "text-muted hover:text-on-surface"}`} aria-label="Portfolio preview">
                <Eye size={12} /> Portfolio Preview
              </button>
              <button onClick={() => setViewMode("edit")} className={`flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium transition-all ${viewMode === "edit" ? "bg-primary/10 text-primary" : "text-muted hover:text-on-surface"}`} aria-label="Edit portfolio">
                <Edit3 size={12} /> Edit Portfolio
              </button>
              <button onClick={() => setViewMode("upload")} className={`flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium transition-all ${viewMode === "upload" ? "bg-primary/10 text-primary" : "text-muted hover:text-on-surface"}`} aria-label="Upload your work">
                <Upload size={12} /> Upload Your Work
              </button>
            </div>
            <span className="w-px h-3 bg-border" />
            <div className="flex items-center gap-1 p-0.5 rounded-md bg-white/[0.02] border border-border" role="group" aria-label="Domain">
              <button onClick={() => setDomain("engineering")} className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-medium transition-all ${domain === "engineering" ? "bg-primary/10 text-primary" : "text-muted hover:text-on-surface"}`} aria-label="Engineering domain">
                <Code2 size={12} /> Engineering
              </button>
              <button onClick={() => setDomain("mba")} className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-medium transition-all ${domain === "mba" ? "bg-primary/10 text-primary" : "text-muted hover:text-on-surface"}`} aria-label="MBA domain">
                <Briefcase size={12} /> MBA
              </button>
            </div>
            <button onClick={() => setTheme(theme === "dark" ? "light" : theme === "light" ? "high-contrast" : "dark")} className="p-1.5 rounded-md text-muted hover:text-on-surface hover:bg-white/[0.03] transition-all" aria-label={`Theme: ${theme}`}>
              <ThemeIcon size={13} />
            </button>
          </div>
        </div>
      </Container>
    </div>
  );
}

export function PortfolioTemplate() {
  return (
    <PortfolioProvider>
      <PortfolioInner />
    </PortfolioProvider>
  );
}
