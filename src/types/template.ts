export type Domain = "engineering" | "mba";

export interface SocialLink {
  platform: string;
  url: string;
}

export interface PersonalInfo {
  name: string;
  title: string;
  tagline: string;
  email: string;
  phone: string;
  location: string;
  avatar: string;
  bio: string;
  socialLinks: SocialLink[];
}

export interface ContactLinks {
  linkedin?: string;
  github?: string;
  email?: string;
  portfolio?: string;
}

export interface Education {
  id: string;
  degree: string;
  institution: string;
  field: string;
  startDate: string;
  endDate: string;
  gpa?: string;
  achievements?: string[];
}

export interface Skill {
  name: string;
  level: number;
  category?: string;
  items?: string[];
}

export interface Experience {
  id: string;
  company: string;
  role: string;
  duration: string;
  description: string;
  technologies?: string[];
  type?: "internship" | "training" | "research" | "volunteer" | "work";
}

export interface Challenge {
  title: string;
  description: string;
}

export interface Project {
  id: string;
  title: string;
  shortDescription: string;
  overview: string;
  problemStatement: string;
  objectives: string[];
  architectureDiagram?: string;
  workflowDiagram?: string;
  features: string[];
  technologies: string[];
  folderStructure?: string;
  challenges: Challenge[];
  screenshots: string[];
  githubUrl?: string;
  liveUrl?: string;
  demoVideo?: string;
  futureEnhancements: string[];
  keyLearnings: string[];
  timeline: string;
  status: "completed" | "in-progress" | "maintained";
  teamSize?: number;
  role: string;
  duration: string;
  difficulty?: "beginner" | "intermediate" | "advanced" | "expert";
  documentation?: string;
  references?: string[];
  contactLinks?: ContactLinks;
}

export interface CaseStudy {
  id: string;
  title: string;
  company: string;
  industry: string;
  duration: string;
  coverImage?: string;
  executiveSummary: string;
  businessProblem: string;
  objectives: string[];
  frameworkUsed: string;
  swotAnalysis: string;
  pestleAnalysis: string;
  portersFiveForces: string;
  competitorAnalysis: string;
  marketResearch: string;
  financialAnalysis: string;
  riskAssessment: string;
  recommendations: string[];
  outcome: string;
  businessImpact?: string;
  presentationLink?: string;
  pdfLink?: string;
  supportingDocs?: string[];
  timeline: string;
  keyLearnings: string[];
  references?: string[];
  contactLinks?: ContactLinks;
}

export interface ProofOfWorkItem {
  id: string;
  title: string;
  description: string;
  type: string;
  thumbnail: string;
  content: string;
  pinned?: boolean;
  featured?: boolean;
  order?: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  date: string;
  type: "award" | "honor" | "competition" | "scholarship" | "certification" | "other";
  issuer?: string;
}

export interface ResumeInfo {
  url: string;
  preview?: string;
}

export interface AboutMeta {
  yearsOfExperience?: string;
  currentRole: string;
  languages: string[];
  availability: string;
  specialization?: string;
}

export interface EngineeringData {
  personalInfo: PersonalInfo;
  aboutMeta: AboutMeta;
  profile: string;
  careerObjective: string;
  education: Education[];
  skills: Skill[];
  experience: Experience[];
  projects: Project[];
  proofOfWork: ProofOfWorkItem[];
  achievements: Achievement[];
  resume: ResumeInfo;
  labels: Labels;
}

export interface MBAData {
  personalInfo: PersonalInfo;
  aboutMeta: AboutMeta;
  profile: string;
  careerObjective: string;
  education: Education[];
  skills: Skill[];
  experience: Experience[];
  caseStudies: CaseStudy[];
  proofOfWork: ProofOfWorkItem[];
  achievements: Achievement[];
  resume: ResumeInfo;
  labels: Labels;
}

/* ── Template Labels (all user-facing text lives here) ── */

export interface Labels {
  nav: { brand: string; items: { id: string; label: string }[]; engineering: string; mba: string; engineeringShort: string; mbaShort: string };
  footer: { about: string; contact: string; resume: string };
  hero: { badge: string; templateSubtitle?: string; downloadResume: string; github: string; linkedin: string; portfolio: string };
  about: { title: string; subtitle: string; introduction: string; objective: string; education: string; details: string; experience: string; role: string; focus: string; location: string; languages: string; availability: string };
  experience: { title: string; subtitle: string; stack: string };
  featuredProjects: { title: string; subtitle: string; techLabel: string; viewDetails: string };
  featuredCaseStudies: { title: string; subtitle: string; frameworksLabel: string; viewDetails: string };
  proofOfWork: { title: string; subtitle: string };
  skills: { title: string; subtitle: string };
  achievements: { title: string; subtitle: string };
  resume: { title: string; subtitle: string; heading: string; description: string; download: string; viewOnline: string };
  contact: { title: string; subtitle: string; linkedin: string; github: string; email: string; location: string; closing: string };
  projectDetail: { overview: string; problemStatement: string; objectives: string; architecture: string; workflow: string; features: string; technologies: string; folderStructure: string; challenges: string; screenshots: string; futureEnhancements: string; keyLearnings: string; timeline: string; teamSize: string; references: string; viewCode: string; liveDemo: string; gitHubRepo: string; demoVideo: string; viewOnGitHub: string; openDemo: string; watchVideo: string; gitHub: string; linkedIn: string; emailMe: string; contactHeading: string; contactText: string; members: string; home: string; featuredWork: string; back: string };
  caseStudyDetail: { executiveSummary: string; businessProblem: string; objectives: string; frameworkUsed: string; swotAnalysis: string; pestleAnalysis: string; portersFiveForces: string; competitorAnalysis: string; marketResearch: string; financialAnalysis: string; riskAssessment: string; recommendations: string; outcome: string; supportingDocs: string; timeline: string; keyLearnings: string; references: string; presentation: string; pdfReport: string; linkedIn: string; emailMe: string; contactHeading: string; contactText: string; document: string; home: string; featuredWork: string; back: string };
}

export type PortfolioData = EngineeringData | MBAData;

/* ── Version 2 types ── */

export type ThemeMode = "dark" | "light" | "high-contrast";

export type ViewMode = "view" | "edit" | "upload";

export type TemplateVariant = "modern" | "minimal" | "corporate" | "creative";

export interface UploadedFile {
  id: string;
  name: string;
  type: "resume" | "certificate" | "project-doc" | "report" | "presentation" | "image" | "other";
  file: File;
  uploadedAt: number;
}

export interface ConnectedUrl {
  id: string;
  label: string;
  url: string;
  type: "github" | "linkedin" | "portfolio" | "other";
}

export interface WorkspaceState {
  files: UploadedFile[];
  urls: ConnectedUrl[];
}

/* ── Version 3 types ── */

export type SectionId = "hero" | "about" | "skills" | "experience" | "featured-work" | "proof-of-work" | "achievements" | "resume" | "contact";

export interface SectionConfig {
  id: SectionId;
  label: string;
  visible: boolean;
  collapsed: boolean;
}

export type BorderRadius = "sm" | "md" | "lg";
export type CardDensity = "comfortable" | "compact";
export type SectionSpacing = "normal" | "spacious";

export interface TemplateCustomization {
  accentColor: string;
  borderRadius: BorderRadius;
  cardDensity: CardDensity;
  sectionSpacing: SectionSpacing;
}

export const DEFAULT_CUSTOMIZATION: TemplateCustomization = {
  accentColor: "#22b865",
  borderRadius: "md",
  cardDensity: "comfortable",
  sectionSpacing: "normal",
};

export const SECTION_LABELS: Record<SectionId, string> = {
  hero: "Hero",
  about: "About",
  skills: "Skills",
  experience: "Experience",
  "featured-work": "Featured Work",
  "proof-of-work": "Work Showcase",
  achievements: "Achievements",
  resume: "Resume",
  contact: "Contact",
};

export function defaultSectionConfigs(domain: Domain): SectionConfig[] {
  const isEng = domain === "engineering";
  return [
    { id: "hero", label: "Hero", visible: true, collapsed: false },
    { id: "about", label: "About", visible: true, collapsed: false },
    { id: "skills", label: "Skills", visible: true, collapsed: false },
    { id: "experience", label: "Experience", visible: true, collapsed: false },
    { id: "featured-work", label: isEng ? "Projects" : "Case Studies", visible: true, collapsed: false },
    { id: "proof-of-work", label: "Work Showcase", visible: true, collapsed: false },
    { id: "achievements", label: "Achievements", visible: true, collapsed: false },
    { id: "resume", label: "Resume", visible: true, collapsed: false },
    { id: "contact", label: "Contact", visible: true, collapsed: false },
  ];
}
