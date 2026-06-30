import { useState } from "react";
import { Plus, Trash2, GripVertical, AlertCircle } from "lucide-react";
import { Container, Card, Text, Heading } from "../ui";
import { FormSection } from "./FormSection";
import { usePortfolio } from "../../context/PortfolioContext";
import type { Skill, Experience, Project, CaseStudy, Education, Achievement, ProofOfWorkItem } from "../../types";

/* ── Validation helpers ── */

type Errors = Record<string, string>;

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateEmail(value: string): string | null {
  if (!value.trim()) return "Email is required";
  return emailRe.test(value) ? null : "Enter a valid email address";
}

function Input({ label, value, onChange, onBlur, multiline, placeholder, type, error }: {
  label: string; value: string; onChange: (v: string) => void; onBlur?: () => void; multiline?: boolean; placeholder?: string; type?: string; error?: string | null;
}) {
  const id = label.toLowerCase().replace(/\s+/g, "-");
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-muted mb-1.5">{label}</label>
      {multiline ? (
        <textarea id={id} value={value} onChange={(e) => onChange(e.target.value)} onBlur={onBlur} placeholder={placeholder} className={`w-full bg-white/[0.04] border rounded-lg px-3 py-2 text-sm text-on-surface placeholder:text-muted/50 focus:outline-none resize-y min-h-[80px] ${error ? "border-error/50 focus:border-error" : "border-border focus:border-border-primary"}`} />
      ) : (
        <input id={id} type={type || "text"} value={value} onChange={(e) => onChange(e.target.value)} onBlur={onBlur} placeholder={placeholder} className={`w-full bg-white/[0.04] border rounded-lg px-3 py-2 text-sm text-on-surface placeholder:text-muted/50 focus:outline-none ${error ? "border-error/50 focus:border-error" : "border-border focus:border-border-primary"}`} />
      )}
      {error && <p className="mt-1 text-[10px] text-error flex items-center gap-1"><AlertCircle size={10} />{error}</p>}
    </div>
  );
}

function ArrayInput({ label, values, onChange }: { label: string; values: string[]; onChange: (v: string[]) => void }) {
  const add = () => onChange([...values, ""]);
  const update = (i: number, v: string) => {
    const next = [...values]; next[i] = v; onChange(next);
  };
  const remove = (i: number) => onChange(values.filter((_, idx) => idx !== i));
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs font-medium text-muted">{label}</span>
        <button onClick={add} className="text-[10px] text-primary hover:text-primary/70 transition-colors inline-flex items-center gap-1">
          <Plus size={10} /> Add
        </button>
      </div>
      <div className="space-y-1.5">
        {values.map((v, i) => (
          <div key={i} className="flex gap-1.5">
            <input value={v} onChange={(e) => update(i, e.target.value)} className="flex-1 bg-white/[0.04] border border-border rounded-lg px-2.5 py-1.5 text-xs text-on-surface placeholder:text-muted/50 focus:outline-none focus:border-border-primary" />
            <button onClick={() => remove(i)} className="text-muted hover:text-error transition-colors p-1">
              <Trash2 size={11} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Personal Info ── */
function PersonalInfoForm() {
  const { formState, updateFormState } = usePortfolio();
  const pi = formState.personalInfo;
  const set = (field: string, value: any) => updateFormState({ personalInfo: { ...pi, [field]: value } });
  const [errors, setErrors] = useState<Errors>({});
  const handleBlur = (field: string) => {
    if (field === "email") setErrors((prev) => { const e = { ...prev }; const r = validateEmail(pi.email); if (r) e.email = r; else delete e.email; return e; });
  };
  return (
    <FormSection title="Personal Information" description="Your name, title, and contact details">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input label="Full Name" value={pi.name} onChange={(v) => { set("name", v); if (errors.name) setErrors((prev) => { const e = { ...prev }; delete e.name; return e; }); }} error={errors.name} />
        <Input label="Title" value={pi.title} onChange={(v) => { set("title", v); if (errors.title) setErrors((prev) => { const e = { ...prev }; delete e.title; return e; }); }} error={errors.title} placeholder="e.g. Software Engineer" />
      </div>
      <Input label="Tagline" value={pi.tagline} onChange={(v) => set("tagline", v)} placeholder="Short description under your name" />
      <Input label="Bio" value={pi.bio} onChange={(v) => set("bio", v)} multiline placeholder="A paragraph about yourself" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input label="Email" value={pi.email} onChange={(v) => { set("email", v); setErrors((prev) => { const e = { ...prev }; delete e.email; return e; }); }} onBlur={() => handleBlur("email")} type="email" error={errors.email} />
        <Input label="Phone" value={pi.phone} onChange={(v) => set("phone", v)} type="tel" />
        <Input label="Location" value={pi.location} onChange={(v) => set("location", v)} />
      </div>
      {Object.keys(errors).length > 0 && (
        <div className="mt-3 flex items-center gap-2 text-[10px] text-error"><AlertCircle size={10} /> Some required fields are missing</div>
      )}
    </FormSection>
  );
}

/* ── Education ── */
function EducationForm() {
  const { formState, updateFormState } = usePortfolio();
  const items = formState.education;
  const setItems = (v: Education[]) => updateFormState({ education: v });
  const [errors, setErrors] = useState<Record<number, Errors>>({});
  const add = () => setItems([...items, { id: `edu_${Date.now()}`, degree: "", institution: "", field: "", startDate: "", endDate: "" }]);
  const update = (i: number, field: string, value: string) => {
    const next = [...items]; (next[i] as any)[field] = value; setItems(next);
    if (errors[i]?.[field]) setErrors((prev) => { const e = { ...prev }; if (e[i]) { const ei = { ...e[i] }; delete ei[field]; e[i] = ei; } return e; });
  };
  const remove = (i: number) => setItems(items.filter((_, idx) => idx !== i));
  return (
    <FormSection title="Education" description="Your academic background">
      {items.map((edu, i) => (
        <Card key={edu.id} variant="outlined" padding="sm" className="mb-3">
          <div className="flex justify-between items-start mb-3">
            <Text variant="small" className="font-medium">Entry {i + 1}</Text>
            <button onClick={() => remove(i)} className="text-muted hover:text-error transition-colors"><Trash2 size={12} /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input label="Degree" value={edu.degree} onChange={(v) => update(i, "degree", v)} error={errors[i]?.degree} />
            <Input label="Institution" value={edu.institution} onChange={(v) => update(i, "institution", v)} error={errors[i]?.institution} />
            <Input label="Field" value={edu.field} onChange={(v) => update(i, "field", v)} />
            <div className="grid grid-cols-2 gap-2">
              <Input label="Start" value={edu.startDate} onChange={(v) => update(i, "startDate", v)} placeholder="2020" />
              <Input label="End" value={edu.endDate} onChange={(v) => update(i, "endDate", v)} placeholder="2024" />
            </div>
          </div>
        </Card>
      ))}
      <button onClick={add} className="inline-flex items-center gap-1.5 text-xs text-primary hover:text-primary/70 transition-colors">
        <Plus size={12} /> Add Education
      </button>
    </FormSection>
  );
}

/* ── Skills ── */
function SkillsForm() {
  const { formState, updateFormState } = usePortfolio();
  const items = formState.skills;
  const setItems = (v: Skill[]) => updateFormState({ skills: v });
  const [errors, setErrors] = useState<Record<number, Errors>>({});
  const add = () => setItems([...items, { name: "", level: 50, category: "" }]);
  const update = (i: number, field: string, value: any) => {
    const next = [...items]; (next[i] as any)[field] = value; setItems(next);
    if (errors[i]?.[field]) setErrors((prev) => { const e = { ...prev }; if (e[i]) { const ei = { ...e[i] }; delete ei[field]; e[i] = ei; } return e; });
  };
  const remove = (i: number) => setItems(items.filter((_, idx) => idx !== i));
  return (
    <FormSection title="Skills" description="Your technical or professional skills">
      {items.map((sk, i) => (
        <div key={i} className="flex items-center gap-2">
          <GripVertical size={12} className="text-muted/40 flex-shrink-0" />
          <div className="flex-1">
            <input value={sk.name} onChange={(e) => update(i, "name", e.target.value)} placeholder="Skill name" className={`w-full bg-white/[0.04] border rounded-lg px-2.5 py-1.5 text-xs text-on-surface placeholder:text-muted/50 focus:outline-none ${errors[i]?.name ? "border-error/50 focus:border-error" : "border-border focus:border-border-primary"}`} />
            {errors[i]?.name && <p className="mt-0.5 text-[10px] text-error flex items-center gap-1"><AlertCircle size={8} />{errors[i].name}</p>}
          </div>
          <input value={sk.category || ""} onChange={(e) => update(i, "category", e.target.value)} placeholder="Category" className="w-28 bg-white/[0.04] border border-border rounded-lg px-2.5 py-1.5 text-xs text-on-surface placeholder:text-muted/50 focus:outline-none focus:border-border-primary" />
          <input value={sk.level} onChange={(e) => update(i, "level", Number(e.target.value))} type="number" min={0} max={100} className="w-14 bg-white/[0.04] border border-border rounded-lg px-2 py-1.5 text-xs text-on-surface text-center focus:outline-none focus:border-border-primary" />
          <button onClick={() => remove(i)} className="text-muted hover:text-error transition-colors p-1"><Trash2 size={11} /></button>
        </div>
      ))}
      <button onClick={add} className="inline-flex items-center gap-1.5 text-xs text-primary hover:text-primary/70 transition-colors">
        <Plus size={12} /> Add Skill
      </button>
    </FormSection>
  );
}

/* ── Experience ── */
function ExperienceForm() {
  const { formState, updateFormState } = usePortfolio();
  const items = formState.experience;
  const setItems = (v: Experience[]) => updateFormState({ experience: v });
  const [errors, setErrors] = useState<Record<number, Errors>>({});
  const add = () => setItems([...items, { id: `exp_${Date.now()}`, company: "", role: "", duration: "", description: "" }]);
  const update = (i: number, field: string, value: any) => {
    const next = [...items]; (next[i] as any)[field] = value; setItems(next);
    if (errors[i]?.[field]) setErrors((prev) => { const e = { ...prev }; if (e[i]) { const ei = { ...e[i] }; delete ei[field]; e[i] = ei; } return e; });
  };
  const remove = (i: number) => setItems(items.filter((_, idx) => idx !== i));
  return (
    <FormSection title="Experience" description="Your professional and academic experience">
      {items.map((exp, i) => (
        <Card key={exp.id} variant="outlined" padding="sm" className="mb-3">
          <div className="flex justify-between items-start mb-3">
            <Text variant="small" className="font-medium">Entry {i + 1}</Text>
            <button onClick={() => remove(i)} className="text-muted hover:text-error transition-colors"><Trash2 size={12} /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input label="Company" value={exp.company} onChange={(v) => update(i, "company", v)} error={errors[i]?.company} />
            <Input label="Role" value={exp.role} onChange={(v) => update(i, "role", v)} error={errors[i]?.role} />
            <Input label="Duration" value={exp.duration} onChange={(v) => update(i, "duration", v)} placeholder="Jan 2023 — Present" />
            <div>
              <label className="block text-xs font-medium text-muted mb-1.5">Type</label>
              <select value={exp.type || "work"} onChange={(e) => update(i, "type", e.target.value)} className="w-full bg-white/[0.04] border border-border rounded-lg px-2.5 py-2 text-xs text-on-surface focus:outline-none focus:border-border-primary">
                <option value="work">Work</option>
                <option value="internship">Internship</option>
                <option value="training">Training</option>
                <option value="research">Research</option>
                <option value="volunteer">Volunteer</option>
              </select>
            </div>
          </div>
          <div className="mt-3">
            <Input label="Description" value={exp.description} onChange={(v) => update(i, "description", v)} multiline placeholder="Describe your role and achievements" />
          </div>
        </Card>
      ))}
      <button onClick={add} className="inline-flex items-center gap-1.5 text-xs text-primary hover:text-primary/70 transition-colors">
        <Plus size={12} /> Add Experience
      </button>
    </FormSection>
  );
}

/* ── Projects (Engineering) ── */
function ProjectsForm() {
  const { formState, updateFormState } = usePortfolio();
  const items = formState.projects;
  const setItems = (v: Project[]) => updateFormState({ projects: v });
  const [errors, setErrors] = useState<Record<number, Errors>>({});
  const add = () => setItems([...items, {
    id: `proj_${Date.now()}`, title: "", shortDescription: "", overview: "", problemStatement: "", objectives: [],
    features: [], technologies: [], challenges: [], screenshots: [], futureEnhancements: [], keyLearnings: [],
    timeline: "", status: "completed", teamSize: 1, role: "", duration: "",
  }]);
  const update = (i: number, field: string, value: any) => {
    const next = [...items]; (next[i] as any)[field] = value; setItems(next);
    if (errors[i]?.[field]) setErrors((prev) => { const e = { ...prev }; if (e[i]) { const ei = { ...e[i] }; delete ei[field]; e[i] = ei; } return e; });
  };
  const remove = (i: number) => setItems(items.filter((_, idx) => idx !== i));
  return (
    <FormSection title="Projects" description="Showcase your engineering projects">
      {items.map((proj, i) => (
        <Card key={proj.id} variant="outlined" padding="sm" className="mb-3">
          <div className="flex justify-between items-start mb-3">
            <Text variant="small" className="font-medium">Project {i + 1}</Text>
            <button onClick={() => remove(i)} className="text-muted hover:text-error transition-colors"><Trash2 size={12} /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input label="Title" value={proj.title} onChange={(v) => update(i, "title", v)} error={errors[i]?.title} />
            <Input label="Role" value={proj.role} onChange={(v) => update(i, "role", v)} />
            <Input label="Duration" value={proj.duration} onChange={(v) => update(i, "duration", v)} />
            <Input label="Timeline" value={proj.timeline} onChange={(v) => update(i, "timeline", v)} placeholder="3 months" />
          </div>
          <div className="mt-3 space-y-3">
            <Input label="Short Description" value={proj.shortDescription} onChange={(v) => update(i, "shortDescription", v)} multiline />
            <Input label="Overview" value={proj.overview} onChange={(v) => update(i, "overview", v)} multiline />
            <Input label="Problem Statement" value={proj.problemStatement} onChange={(v) => update(i, "problemStatement", v)} multiline />
            <ArrayInput label="Objectives" values={proj.objectives} onChange={(v) => update(i, "objectives", v)} />
            <ArrayInput label="Features" values={proj.features} onChange={(v) => update(i, "features", v)} />
            <ArrayInput label="Technologies" values={proj.technologies} onChange={(v) => update(i, "technologies", v)} />
            <Input label="GitHub URL" value={proj.githubUrl || ""} onChange={(v) => update(i, "githubUrl", v)} error={errors[i]?.githubUrl} />
            <Input label="Live URL" value={proj.liveUrl || ""} onChange={(v) => update(i, "liveUrl", v)} error={errors[i]?.liveUrl} />
          </div>
        </Card>
      ))}
      <button onClick={add} className="inline-flex items-center gap-1.5 text-xs text-primary hover:text-primary/70 transition-colors">
        <Plus size={12} /> Add Project
      </button>
    </FormSection>
  );
}

/* ── Case Studies (MBA) ── */
function CaseStudiesForm() {
  const { formState, updateFormState } = usePortfolio();
  const items = formState.caseStudies;
  const setItems = (v: CaseStudy[]) => updateFormState({ caseStudies: v });
  const [errors, setErrors] = useState<Record<number, Errors>>({});
  const add = () => setItems([...items, {
    id: `cs_${Date.now()}`, title: "", company: "", industry: "", duration: "", executiveSummary: "",
    businessProblem: "", objectives: [], frameworkUsed: "", swotAnalysis: "", pestleAnalysis: "",
    portersFiveForces: "", competitorAnalysis: "", marketResearch: "", financialAnalysis: "", riskAssessment: "",
    recommendations: [], outcome: "", timeline: "", keyLearnings: [],
  }]);
  const update = (i: number, field: string, value: any) => {
    const next = [...items]; (next[i] as any)[field] = value; setItems(next);
    if (errors[i]?.[field]) setErrors((prev) => { const e = { ...prev }; if (e[i]) { const ei = { ...e[i] }; delete ei[field]; e[i] = ei; } return e; });
  };
  const remove = (i: number) => setItems(items.filter((_, idx) => idx !== i));
  return (
    <FormSection title="Case Studies" description="Showcase your business analysis work">
      {items.map((cs, i) => (
        <Card key={cs.id} variant="outlined" padding="sm" className="mb-3">
          <div className="flex justify-between items-start mb-3">
            <Text variant="small" className="font-medium">Case Study {i + 1}</Text>
            <button onClick={() => remove(i)} className="text-muted hover:text-error transition-colors"><Trash2 size={12} /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input label="Title" value={cs.title} onChange={(v) => update(i, "title", v)} error={errors[i]?.title} />
            <Input label="Company" value={cs.company} onChange={(v) => update(i, "company", v)} error={errors[i]?.company} />
            <Input label="Industry" value={cs.industry} onChange={(v) => update(i, "industry", v)} />
            <Input label="Duration" value={cs.duration} onChange={(v) => update(i, "duration", v)} />
          </div>
          <div className="mt-3 space-y-3">
            <Input label="Executive Summary" value={cs.executiveSummary} onChange={(v) => update(i, "executiveSummary", v)} multiline />
            <Input label="Business Problem" value={cs.businessProblem} onChange={(v) => update(i, "businessProblem", v)} multiline />
            <ArrayInput label="Objectives" values={cs.objectives} onChange={(v) => update(i, "objectives", v)} />
            <Input label="Framework Used" value={cs.frameworkUsed} onChange={(v) => update(i, "frameworkUsed", v)} />
            <Input label="Outcome" value={cs.outcome} onChange={(v) => update(i, "outcome", v)} multiline />
          </div>
        </Card>
      ))}
      <button onClick={add} className="inline-flex items-center gap-1.5 text-xs text-primary hover:text-primary/70 transition-colors">
        <Plus size={12} /> Add Case Study
      </button>
    </FormSection>
  );
}

/* ── Proof of Work ── */
function ProofOfWorkForm() {
  const { formState, updateFormState } = usePortfolio();
  const items = formState.proofOfWork;
  const setItems = (v: ProofOfWorkItem[]) => updateFormState({ proofOfWork: v });
  const add = () => setItems([...items, { id: `pow_${Date.now()}`, title: "", description: "", type: "github", thumbnail: "", content: "" }]);
  const update = (i: number, field: string, value: any) => {
    const next = [...items]; (next[i] as any)[field] = value; setItems(next);
  };
  const remove = (i: number) => setItems(items.filter((_, idx) => idx !== i));
  return (
    <FormSection title="Work Showcase" description="Projects, contributions, and work samples">
      {items.map((item, i) => (
        <Card key={item.id} variant="outlined" padding="sm" className="mb-3">
          <div className="flex justify-between items-start mb-3">
            <Text variant="small" className="font-medium">Item {i + 1}</Text>
            <button onClick={() => remove(i)} className="text-muted hover:text-error transition-colors"><Trash2 size={12} /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input label="Title" value={item.title} onChange={(v) => update(i, "title", v)} />
            <div>
              <label className="block text-xs font-medium text-muted mb-1.5">Type</label>
              <select value={item.type} onChange={(e) => update(i, "type", e.target.value)} className="w-full bg-white/[0.04] border border-border rounded-lg px-2.5 py-2 text-xs text-on-surface focus:outline-none focus:border-border-primary">
                <option value="github">GitHub</option>
                <option value="certificate">Certification</option>
                <option value="research">Research</option>
                <option value="hackathon">Hackathon</option>
                <option value="opensource">Open Source</option>
                <option value="blog">Blog</option>
                <option value="coding">Coding</option>
                <option value="framework">Framework</option>
                <option value="casestudy">Case Study</option>
                <option value="presentation">Presentation</option>
                <option value="report">Report</option>
                <option value="financial">Financial</option>
                <option value="strategy">Strategy</option>
                <option value="leadership">Leadership</option>
                <option value="competition">Competition</option>
                <option value="architecture">Architecture</option>
                <option value="demo">Demo Video</option>
                <option value="documentation">Documentation</option>
                <option value="image">Image</option>
                <option value="design">Design</option>
                <option value="security">Security</option>
              </select>
            </div>
            <Input label="Description" value={item.description} onChange={(v) => update(i, "description", v)} multiline />
          </div>
        </Card>
      ))}
      <button onClick={add} className="inline-flex items-center gap-1.5 text-xs text-primary hover:text-primary/70 transition-colors">
        <Plus size={12} /> Add Item
      </button>
    </FormSection>
  );
}

/* ── Resume URL ── */
function ResumeForm() {
  const { formState, updateFormState } = usePortfolio();
  const res = formState.resume;
  return (
    <FormSection title="Resume / CV" description="Link to your resume file or Google Drive URL">
      <Input label="Resume URL" value={res.url} onChange={(v) => updateFormState({ resume: { ...res, url: v } })} placeholder="https://drive.google.com/..." />
    </FormSection>
  );
}

/* ── Achievements ── */
function AchievementsForm() {
  const { formState, updateFormState } = usePortfolio();
  const items = formState.achievements;
  const setItems = (v: Achievement[]) => updateFormState({ achievements: v });
  const [errors, setErrors] = useState<Record<number, Errors>>({});
  const add = () => setItems([...items, { id: `ach_${Date.now()}`, title: "", description: "", date: "", type: "other" }]);
  const update = (i: number, field: string, value: any) => {
    const next = [...items]; (next[i] as any)[field] = value; setItems(next);
    if (errors[i]?.[field]) setErrors((prev) => { const e = { ...prev }; if (e[i]) { const ei = { ...e[i] }; delete ei[field]; e[i] = ei; } return e; });
  };
  const remove = (i: number) => setItems(items.filter((_, idx) => idx !== i));
  return (
    <FormSection title="Achievements" description="Awards, certifications, and recognition">
      {items.map((ach, i) => (
        <div key={ach.id} className="flex items-start gap-2 mb-2">
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div>
              <input value={ach.title} onChange={(e) => update(i, "title", e.target.value)} placeholder="Title" className={`w-full bg-white/[0.04] border rounded-lg px-2.5 py-1.5 text-xs text-on-surface placeholder:text-muted/50 focus:outline-none ${errors[i]?.title ? "border-error/50 focus:border-error" : "border-border focus:border-border-primary"}`} />
              {errors[i]?.title && <p className="mt-0.5 text-[10px] text-error flex items-center gap-1"><AlertCircle size={8} />{errors[i].title}</p>}
            </div>
            <input value={ach.description} onChange={(e) => update(i, "description", e.target.value)} placeholder="Description" className="bg-white/[0.04] border border-border rounded-lg px-2.5 py-1.5 text-xs text-on-surface placeholder:text-muted/50 focus:outline-none focus:border-border-primary" />
            <input value={ach.date} onChange={(e) => update(i, "date", e.target.value)} placeholder="Date" className="bg-white/[0.04] border border-border rounded-lg px-2.5 py-1.5 text-xs text-on-surface placeholder:text-muted/50 focus:outline-none focus:border-border-primary" />
          </div>
          <button onClick={() => remove(i)} className="text-muted hover:text-error transition-colors p-1 mt-1"><Trash2 size={11} /></button>
        </div>
      ))}
      <button onClick={add} className="inline-flex items-center gap-1.5 text-xs text-primary hover:text-primary/70 transition-colors">
        <Plus size={12} /> Add Achievement
      </button>
    </FormSection>
  );
}

/* ── Main Editor ── */
export function FormEditor() {
  const { domain } = usePortfolio();
  const isEngineering = domain === "engineering";

  return (
    <section className="py-16">
      <Container>
        <div className="max-w-3xl mx-auto">
          <Heading as={2} className="mb-2">Edit Portfolio</Heading>
          <p className="text-xs text-muted mb-8">Fill in your information below. The portfolio preview updates automatically.</p>

          <PersonalInfoForm />
          <EducationForm />
          <SkillsForm />
          <ExperienceForm />

          {isEngineering ? <ProjectsForm /> : <CaseStudiesForm />}

          <ProofOfWorkForm />
          <ResumeForm />
          <AchievementsForm />
        </div>
      </Container>
    </section>
  );
}
