import { createContext, useContext, useState, useCallback, useEffect, useMemo, useRef, type ReactNode } from "react";
import type { Domain, ThemeMode, ViewMode, UploadedFile, ConnectedUrl, PersonalInfo, Education, Skill, Experience, Project, CaseStudy, Achievement, ProofOfWorkItem, ResumeInfo, AboutMeta, SectionConfig, TemplateCustomization, SectionId, EngineeringData, MBAData } from "../types";
import { defaultSectionConfigs, DEFAULT_CUSTOMIZATION } from "../types";
import { engineeringData, mbaData } from "../data";
import type { PortfolioConfig } from "../utils/portfolioConfig";

interface FormState {
  personalInfo: PersonalInfo;
  aboutMeta: AboutMeta;
  profile: string;
  careerObjective: string;
  education: Education[];
  skills: Skill[];
  experience: Experience[];
  projects: Project[];
  caseStudies: CaseStudy[];
  proofOfWork: ProofOfWorkItem[];
  achievements: Achievement[];
  resume: ResumeInfo;
}

const defaultPersonalInfo: PersonalInfo = {
  name: "", title: "", tagline: "", email: "", phone: "", location: "", avatar: "", bio: "",
  socialLinks: [],
};

const defaultAboutMeta: AboutMeta = {
  currentRole: "", languages: [], availability: "",
};

const defaultFormState: FormState = {
  personalInfo: { ...defaultPersonalInfo },
  aboutMeta: { ...defaultAboutMeta },
  profile: "",
  careerObjective: "",
  education: [],
  skills: [],
  experience: [],
  projects: [],
  caseStudies: [],
  proofOfWork: [],
  achievements: [],
  resume: { url: "" },
};

interface PortfolioContextValue {
  domain: Domain;
  setDomain: (d: Domain) => void;
  theme: ThemeMode;
  setTheme: (t: ThemeMode) => void;
  viewMode: ViewMode;
  setViewMode: (m: ViewMode) => void;
  templateVariant: string;
  setTemplateVariant: (v: string) => void;
  workspace: { files: UploadedFile[]; urls: ConnectedUrl[] };
  addFile: (file: UploadedFile) => void;
  removeFile: (id: string) => void;
  addUrl: (url: ConnectedUrl) => void;
  removeUrl: (id: string) => void;
  formState: FormState;
  updateFormState: (partial: Partial<FormState>) => void;
  resetForm: () => void;
  resetWorkspace: () => void;
  /* V3 - Section Management */
  sectionConfigs: SectionConfig[];
  toggleSectionVisibility: (id: SectionId) => void;
  toggleSectionCollapse: (id: SectionId) => void;
  moveSectionUp: (id: SectionId) => void;
  moveSectionDown: (id: SectionId) => void;
  /* V3 - Customization */
  customization: TemplateCustomization;
  updateCustomization: (partial: Partial<TemplateCustomization>) => void;
  /* Customize mode */
  studentMode: boolean;
  setStudentMode: (v: boolean) => void;
  hasCustomized: boolean;
  getActiveData: () => EngineeringData | MBAData;
  welcomeDismissed: boolean;
  dismissWelcome: () => void;
  importState: (config: PortfolioConfig) => void;
  resetTemplate: () => void;
}

interface PersistedState {
  domain: Domain;
  theme: ThemeMode;
  viewMode: ViewMode;
  formState: FormState;
  files: Omit<UploadedFile, "file">[];
  urls: ConnectedUrl[];
  sectionConfigs?: Record<string, SectionConfig[]>;
  customization?: TemplateCustomization;
  studentMode?: boolean;
  welcomeDismissed?: boolean;
}

const STORAGE_KEY = "portfolio_state";

function loadState(): PersistedState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PersistedState;
  } catch {
    return null;
  }
}

function saveState(state: PersistedState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* storage full or unavailable */
  }
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

let fileIdCounter = 0;
function nextFileId() { return `file_${++fileIdCounter}_${Date.now()}`; }

let urlIdCounter = 0;
function nextUrlId() { return `url_${++urlIdCounter}_${Date.now()}`; }

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const saved = loadState();

  const [domain, setDomain] = useState<Domain>(saved?.domain ?? "engineering");
  const [theme, setTheme] = useState<ThemeMode>(saved?.theme ?? "dark");
  const [viewMode, setViewMode] = useState<ViewMode>(saved?.viewMode ?? "view");
  const [templateVariant, setTemplateVariant] = useState("modern");
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [urls, setUrls] = useState<ConnectedUrl[]>(saved?.urls ?? []);
  const [formState, setFormState] = useState<FormState>(
    saved?.formState ?? { ...defaultFormState, personalInfo: { ...defaultPersonalInfo }, aboutMeta: { ...defaultAboutMeta } }
  );
  const [sectionConfigs, setSectionConfigs] = useState<SectionConfig[]>(() => {
    const savedDomain = saved?.domain ?? "engineering";
    const savedConfigs = saved?.sectionConfigs?.[savedDomain];
    if (savedConfigs) return savedConfigs;
    return defaultSectionConfigs(savedDomain);
  });
  const [customization, setCustomization] = useState<TemplateCustomization>(
    saved?.customization ?? { ...DEFAULT_CUSTOMIZATION }
  );
  const [studentMode, setStudentMode] = useState<boolean>(saved?.studentMode ?? false);
  const [welcomeDismissed, setWelcomeDismissed] = useState<boolean>(saved?.welcomeDismissed ?? false);
  const initializedRef = useRef(false);

  /* Check if form has any meaningful user data */
  const hasCustomized = useMemo(() => {
    const fs = formState;
    if (fs.personalInfo.name) return true;
    if (fs.personalInfo.email) return true;
    if (fs.profile) return true;
    if (fs.careerObjective) return true;
    if (fs.education.length > 0) return true;
    if (fs.skills.length > 0) return true;
    if (fs.experience.length > 0) return true;
    if (fs.projects.length > 0) return true;
    if (fs.caseStudies.length > 0) return true;
    if (fs.proofOfWork.length > 0) return true;
    if (fs.achievements.length > 0) return true;
    if (fs.resume.url) return true;
    return false;
  }, [formState]);

  /* Pre-populate form from static data on first edit/customize entry */
  const initializeForm = useCallback(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    const staticData = domain === "engineering" ? engineeringData : mbaData;
    setFormState({
      personalInfo: { ...staticData.personalInfo },
      aboutMeta: { ...staticData.aboutMeta },
      profile: staticData.profile,
      careerObjective: staticData.careerObjective,
      education: staticData.education.map((e) => ({ ...e })),
      skills: staticData.skills.map((s) => ({ ...s })),
      experience: staticData.experience.map((e) => ({ ...e })),
      projects: "projects" in staticData ? (staticData as EngineeringData).projects.map((p) => ({ ...p })) : [],
      caseStudies: "caseStudies" in staticData ? (staticData as MBAData).caseStudies.map((cs) => ({ ...cs })) : [],
      proofOfWork: staticData.proofOfWork.map((p) => ({ ...p })),
      achievements: staticData.achievements.map((a) => ({ ...a })),
      resume: { ...staticData.resume },
    });
  }, [domain]);

  /* Merge formState with static data — prefers formState when non-empty */
  const getActiveData = useCallback((): EngineeringData | MBAData => {
    const staticData = domain === "engineering" ? engineeringData : mbaData;
    if (!hasCustomized) return staticData;

    const base = {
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
      return {
        ...base,
        projects: formState.projects.length > 0 ? formState.projects : (staticData as EngineeringData).projects,
      } as EngineeringData;
    }
    return {
      ...base,
      caseStudies: formState.caseStudies.length > 0 ? formState.caseStudies : (staticData as MBAData).caseStudies,
    } as MBAData;
  }, [domain, formState, hasCustomized]);

  /* Auto-initialize when entering edit mode or enabling customize mode */
  useEffect(() => {
    if ((viewMode === "edit" || studentMode) && !hasCustomized && !initializedRef.current) {
      initializeForm();
    }
  }, [viewMode, studentMode, hasCustomized, initializeForm]);

  /* Keep section configs in sync and re-initialize form data when domain changes */
  useEffect(() => {
    setSectionConfigs((prev) => {
      const defaults = defaultSectionConfigs(domain);
      return defaults.map((d) => {
        const existing = prev.find((p) => p.id === d.id);
        if (!existing) return d;
        /* Preserve user preferences but use the new domain's label */
        return { ...d, visible: existing.visible, collapsed: existing.collapsed };
      });
    });
    initializedRef.current = false;
    /* Always re-populate form when domain switches */
    const staticData = domain === "engineering" ? engineeringData : mbaData;
    setFormState({
      personalInfo: { ...staticData.personalInfo },
      aboutMeta: { ...staticData.aboutMeta },
      profile: staticData.profile,
      careerObjective: staticData.careerObjective,
      education: staticData.education.map((e) => ({ ...e })),
      skills: staticData.skills.map((s) => ({ ...s })),
      experience: staticData.experience.map((e) => ({ ...e })),
      projects: "projects" in staticData ? (staticData as EngineeringData).projects.map((p) => ({ ...p })) : [],
      caseStudies: "caseStudies" in staticData ? (staticData as MBAData).caseStudies.map((cs) => ({ ...cs })) : [],
      proofOfWork: staticData.proofOfWork.map((p) => ({ ...p })),
      achievements: staticData.achievements.map((a) => ({ ...a })),
      resume: { ...staticData.resume },
    });
  }, [domain]);

  /* Persist state changes to localStorage */
  useEffect(() => {
    const persisted: PersistedState = {
      domain,
      theme,
      viewMode,
      formState,
      files: files.map((f) => ({ id: f.id, name: f.name, type: f.type, uploadedAt: f.uploadedAt })),
      urls,
      sectionConfigs: { [domain]: sectionConfigs },
      customization,
      studentMode,
      welcomeDismissed,
    };
    saveState(persisted);
  }, [domain, theme, viewMode, formState, files, urls, sectionConfigs, customization, studentMode, welcomeDismissed]);

  const addFile = useCallback((file: UploadedFile) => {
    setFiles((prev) => [...prev, { ...file, id: file.id || nextFileId() }]);
  }, []);

  const removeFile = useCallback((id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  }, []);

  const addUrl = useCallback((url: ConnectedUrl) => {
    setUrls((prev) => [...prev, { ...url, id: url.id || nextUrlId() }]);
  }, []);

  const removeUrl = useCallback((id: string) => {
    setUrls((prev) => prev.filter((u) => u.id !== id));
  }, []);

  const updateFormState = useCallback((partial: Partial<FormState>) => {
    setFormState((prev) => ({ ...prev, ...partial }));
  }, []);

  const resetForm = useCallback(() => {
    const fresh = { ...defaultFormState, personalInfo: { ...defaultPersonalInfo }, aboutMeta: { ...defaultAboutMeta } };
    setFormState(fresh);
  }, []);

  const resetWorkspace = useCallback(() => {
    setFiles([]);
    setUrls([]);
    setFormState({ ...defaultFormState, personalInfo: { ...defaultPersonalInfo }, aboutMeta: { ...defaultAboutMeta } });
  }, []);

  /* V3 - Section Management */
  const toggleSectionVisibility = useCallback((id: SectionId) => {
    setSectionConfigs((prev) => prev.map((s) => s.id === id ? { ...s, visible: !s.visible } : s));
  }, []);

  const toggleSectionCollapse = useCallback((id: SectionId) => {
    setSectionConfigs((prev) => prev.map((s) => s.id === id ? { ...s, collapsed: !s.collapsed } : s));
  }, []);

  const moveSectionUp = useCallback((id: SectionId) => {
    setSectionConfigs((prev) => {
      const idx = prev.findIndex((s) => s.id === id);
      if (idx <= 0) return prev;
      const next = [...prev];
      [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
      return next;
    });
  }, []);

  const moveSectionDown = useCallback((id: SectionId) => {
    setSectionConfigs((prev) => {
      const idx = prev.findIndex((s) => s.id === id);
      if (idx < 0 || idx >= prev.length - 1) return prev;
      const next = [...prev];
      [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
      return next;
    });
  }, []);

  /* V3 - Customization */
  const updateCustomization = useCallback((partial: Partial<TemplateCustomization>) => {
    setCustomization((prev) => ({ ...prev, ...partial }));
  }, []);

  const dismissWelcome = useCallback(() => {
    setWelcomeDismissed(true);
  }, []);

  const importState = useCallback((config: PortfolioConfig) => {
    setDomain(config.domain);
    setTheme(config.theme);
    setStudentMode(config.studentMode ?? false);
    setCustomization(config.customization);
    setSectionConfigs(config.sectionConfigs);
    setFormState(config.formState);
    setFiles([]);
    setUrls([]);
    setWelcomeDismissed(false);
    setViewMode("view");
    initializedRef.current = false;
  }, []);

  const resetTemplate = useCallback(() => {
    setTheme("dark");
    setStudentMode(false);
    setCustomization({ ...DEFAULT_CUSTOMIZATION });
    setSectionConfigs(defaultSectionConfigs(domain));
    setFiles([]);
    setUrls([]);
    setWelcomeDismissed(false);
    setViewMode("view");
    initializedRef.current = false;
    const staticData = domain === "engineering" ? engineeringData : mbaData;
    setFormState({
      personalInfo: { ...staticData.personalInfo },
      aboutMeta: { ...staticData.aboutMeta },
      profile: staticData.profile,
      careerObjective: staticData.careerObjective,
      education: staticData.education.map((e) => ({ ...e })),
      skills: staticData.skills.map((s) => ({ ...s })),
      experience: staticData.experience.map((e) => ({ ...e })),
      projects: "projects" in staticData ? (staticData as EngineeringData).projects.map((p) => ({ ...p })) : [],
      caseStudies: "caseStudies" in staticData ? (staticData as MBAData).caseStudies.map((cs) => ({ ...cs })) : [],
      proofOfWork: staticData.proofOfWork.map((p) => ({ ...p })),
      achievements: staticData.achievements.map((a) => ({ ...a })),
      resume: { ...staticData.resume },
    });
  }, [domain]);

  return (
    <PortfolioContext.Provider value={{
      domain, setDomain,
      theme, setTheme,
      viewMode, setViewMode,
      templateVariant, setTemplateVariant,
      workspace: { files, urls },
      addFile, removeFile, addUrl, removeUrl,
      formState, updateFormState, resetForm, resetWorkspace,
      sectionConfigs, toggleSectionVisibility, toggleSectionCollapse, moveSectionUp, moveSectionDown,
      customization, updateCustomization,
      studentMode, setStudentMode, hasCustomized, getActiveData,
      welcomeDismissed, dismissWelcome,
      importState, resetTemplate,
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
