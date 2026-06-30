import type { Domain, ThemeMode, PersonalInfo, Education, Skill, Experience, Project, CaseStudy, Achievement, ProofOfWorkItem, ResumeInfo, AboutMeta, SectionConfig, TemplateCustomization } from "../types";

export interface FormState {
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

export interface PortfolioConfig {
  version: number;
  exportedAt: string;
  domain: Domain;
  theme: ThemeMode;
  studentMode: boolean;
  customization: TemplateCustomization;
  sectionConfigs: SectionConfig[];
  formState: FormState;
}

const CURRENT_VERSION = 1;

const VALID_DOMAINS: Domain[] = ["engineering", "mba"];
const VALID_THEMES: ThemeMode[] = ["dark", "light", "high-contrast"];

interface ValidationError {
  field: string;
  message: string;
}

function validateString(value: unknown, field: string, label: string): ValidationError | null {
  if (typeof value !== "string") return { field, message: `${label} must be a string` };
  return null;
}

function validateArray(value: unknown, field: string, label: string): ValidationError | null {
  if (!Array.isArray(value)) return { field, message: `${label} must be an array` };
  return null;
}

function validateObject(value: unknown, field: string, label: string): ValidationError | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return { field, message: `${label} must be an object` };
  return null;
}

function validateSectionConfigs(configs: unknown): ValidationError[] {
  const errors: ValidationError[] = [];
  const arrErr = validateArray(configs, "sectionConfigs", "Section configs");
  if (arrErr) { errors.push(arrErr); return errors; }

  const arr = configs as any[];
  const validIds = ["hero", "about", "skills", "experience", "featured-work", "proof-of-work", "achievements", "resume", "contact"];

  for (let i = 0; i < arr.length; i++) {
    const s = arr[i];
    if (!s || typeof s !== "object") {
      errors.push({ field: `sectionConfigs[${i}]`, message: "Invalid section config" });
      continue;
    }
    if (!validIds.includes(s.id)) errors.push({ field: `sectionConfigs[${i}].id`, message: `Unknown section id: ${s.id}` });
    if (typeof s.visible !== "boolean") errors.push({ field: `sectionConfigs[${i}].visible`, message: "Must be a boolean" });
  }
  return errors;
}

function validateFormState(state: unknown): ValidationError[] {
  const errors: ValidationError[] = [];
  const objErr = validateObject(state, "formState", "Form state");
  if (objErr) { errors.push(objErr); return errors; }

  const s = state as any;
  const strFields: [string, string][] = [
    ["profile", "Profile"], ["careerObjective", "Career objective"],
  ];
  for (const [field, label] of strFields) {
    const err = validateString(s[field], `formState.${field}`, label);
    if (err) errors.push(err);
  }

  const arrFields: [string, string][] = [
    ["education", "Education"], ["skills", "Skills"], ["experience", "Experience"],
    ["projects", "Projects"], ["caseStudies", "Case studies"],
    ["proofOfWork", "Proof of work"], ["achievements", "Achievements"],
  ];
  for (const [field, label] of arrFields) {
    const err = validateArray(s[field], `formState.${field}`, label);
    if (err) errors.push(err);
  }

  const objFields: [string, string][] = [
    ["personalInfo", "Personal info"], ["aboutMeta", "About meta"], ["resume", "Resume"],
  ];
  for (const [field, label] of objFields) {
    const err = validateObject(s[field], `formState.${field}`, label);
    if (err) errors.push(err);
  }

  return errors;
}

export function validateConfig(data: unknown): { valid: boolean; errors: ValidationError[] } {
  const errors: ValidationError[] = [];

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return { valid: false, errors: [{ field: "root", message: "Invalid configuration: must be a JSON object" }] };
  }

  const config = data as Record<string, unknown>;

  if (typeof config.version !== "number") {
    errors.push({ field: "version", message: "Missing or invalid version" });
  }
  if (typeof config.exportedAt !== "string") {
    errors.push({ field: "exportedAt", message: "Missing or invalid export date" });
  }
  if (!VALID_DOMAINS.includes(config.domain as Domain)) {
    errors.push({ field: "domain", message: `Domain must be one of: ${VALID_DOMAINS.join(", ")}` });
  }
  if (!VALID_THEMES.includes(config.theme as ThemeMode)) {
    errors.push({ field: "theme", message: `Theme must be one of: ${VALID_THEMES.join(", ")}` });
  }
  if (typeof config.studentMode !== "boolean") {
    errors.push({ field: "studentMode", message: "Must be a boolean" });
  }

  const custErr = validateObject(config.customization, "customization", "Customization");
  if (custErr) {
    errors.push(custErr);
  } else {
    const c = config.customization as any;
    if (typeof c.accentColor !== "string") errors.push({ field: "customization.accentColor", message: "Must be a string" });
    if (!["sm", "md", "lg"].includes(c.borderRadius)) errors.push({ field: "customization.borderRadius", message: "Must be sm, md, or lg" });
    if (!["comfortable", "compact"].includes(c.cardDensity)) errors.push({ field: "customization.cardDensity", message: "Must be comfortable or compact" });
    if (!["normal", "spacious"].includes(c.sectionSpacing)) errors.push({ field: "customization.sectionSpacing", message: "Must be normal or spacious" });
  }

  errors.push(...validateSectionConfigs(config.sectionConfigs));
  errors.push(...validateFormState(config.formState));

  return { valid: errors.length === 0, errors };
}

export function buildExportConfig(
  domain: Domain,
  theme: ThemeMode,
  studentMode: boolean,
  customization: TemplateCustomization,
  sectionConfigs: SectionConfig[],
  formState: FormState,
): PortfolioConfig {
  return {
    version: CURRENT_VERSION,
    exportedAt: new Date().toISOString(),
    domain,
    theme,
    studentMode,
    customization: { ...customization },
    sectionConfigs: sectionConfigs.map((s) => ({ ...s })),
    formState: {
      personalInfo: { ...formState.personalInfo, socialLinks: formState.personalInfo.socialLinks.map((l) => ({ ...l })) },
      aboutMeta: { ...formState.aboutMeta },
      profile: formState.profile,
      careerObjective: formState.careerObjective,
      education: formState.education.map((e) => ({ ...e })),
      skills: formState.skills.map((s) => ({ ...s })),
      experience: formState.experience.map((e) => ({ ...e })),
      projects: formState.projects.map((p) => ({ ...p })),
      caseStudies: formState.caseStudies.map((cs) => ({ ...cs })),
      proofOfWork: formState.proofOfWork.map((p) => ({ ...p })),
      achievements: formState.achievements.map((a) => ({ ...a })),
      resume: { ...formState.resume },
    },
  };
}

export function importConfig(jsonStr: string): { success: boolean; config?: PortfolioConfig; error?: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonStr);
  } catch {
    return { success: false, error: "Invalid JSON file. Please upload a valid portfolio configuration file." };
  }

  const { valid, errors } = validateConfig(parsed);
  if (!valid) {
    const details = errors.map((e) => `  - ${e.field}: ${e.message}`).join("\n");
    return {
      success: false,
      error: `Invalid portfolio configuration:\n${details}`,
    };
  }

  return { success: true, config: parsed as PortfolioConfig };
}

export function downloadConfig(config: PortfolioConfig) {
  const json = JSON.stringify(config, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `portfolio-config-${config.domain}-${new Date().toISOString().split("T")[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
