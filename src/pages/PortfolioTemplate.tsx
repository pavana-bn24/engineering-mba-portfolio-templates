import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Code2, Briefcase, Menu, X } from "lucide-react";
import type { Domain, Project, CaseStudy } from "../types";
import { engineeringData, mbaData } from "../data";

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

const navItems = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "featured-work", label: "Featured Work" },
  { id: "proof-of-work", label: "Proof of Work" },
  { id: "achievements", label: "Achievements" },
  { id: "resume", label: "Resume" },
  { id: "contact", label: "Contact" },
];

export function PortfolioTemplate() {
  const [domain, setDomain] = useState<Domain>("engineering");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedCaseStudy, setSelectedCaseStudy] = useState<CaseStudy | null>(null);

  const isEngineering = domain === "engineering";
  const data = isEngineering ? engineeringData : mbaData;

  const contactInfo = {
    linkedin: data.personalInfo.socialLinks.find((l) => l.platform === "LinkedIn")?.url || "#",
    github: data.personalInfo.socialLinks.find((l) => l.platform === "GitHub")?.url || "#",
    email: data.personalInfo.email,
    name: data.personalInfo.name,
  };

  const scrollTo = (id: string) => {
    setMobileNavOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-background text-on-background">
      {/* Navigation */}
      <div className="fixed top-0 left-0 right-0 z-navbar bg-background/80 backdrop-blur-xl border-b border-white/[0.08]">
        <Container>
          <div className="flex items-center justify-between h-14">
            <span className="text-sm font-semibold tracking-tight cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
              Portfolio
            </span>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-5">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => scrollTo(item.id)}
                  className="text-[11px] text-muted hover:text-on-surface transition-colors uppercase tracking-widest font-medium"
                >
                  {item.label}
                </button>
              ))}
              <div className="w-px h-3 bg-border mx-1" />
              <div className="flex items-center gap-1 p-0.5 rounded-md bg-white/[0.02] border border-border">
                <button
                  onClick={() => setDomain("engineering")}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-medium transition-all duration-300 ${
                    isEngineering ? "bg-primary/10 text-primary" : "text-muted hover:text-on-surface"
                  }`}
                >
                  <Code2 size={12} />
                  Eng
                </button>
                <button
                  onClick={() => setDomain("mba")}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-medium transition-all duration-300 ${
                    !isEngineering ? "bg-primary/10 text-primary" : "text-muted hover:text-on-surface"
                  }`}
                >
                  <Briefcase size={12} />
                  MBA
                </button>
              </div>
            </nav>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileNavOpen(!mobileNavOpen)}
              className="md:hidden p-2 text-muted hover:text-on-surface"
            >
              {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </Container>

        {/* Mobile Nav */}
        <AnimatePresence>
          {mobileNavOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-border bg-surface/95 backdrop-blur-xl"
            >
              <Container>
                <div className="flex flex-col py-4 gap-1">
                  {navItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => scrollTo(item.id)}
                      className="text-sm text-muted hover:text-on-surface transition-colors py-2 text-left"
                    >
                      {item.label}
                    </button>
                  ))}
                  <div className="border-t border-border my-3 pt-3 flex items-center gap-2">
                    <button
                      onClick={() => { setDomain("engineering"); setMobileNavOpen(false); }}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-300 ${
                        isEngineering ? "bg-primary/10 text-primary" : "bg-white/[0.03] text-muted"
                      }`}
                    >
                      <Code2 size={13} /> Engineering
                    </button>
                    <button
                      onClick={() => { setDomain("mba"); setMobileNavOpen(false); }}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-300 ${
                        !isEngineering ? "bg-primary/10 text-primary" : "bg-white/[0.03] text-muted"
                      }`}
                    >
                      <Briefcase size={13} /> MBA
                    </button>
                  </div>
                </div>
              </Container>
            </motion.div>
          )}
        </AnimatePresence>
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
          <HeroSection personalInfo={data.personalInfo} resume={data.resume} domain={domain} labels={data.labels.hero} />
          <AboutSection profile={data.profile} careerObjective={data.careerObjective} education={data.education} aboutMeta={data.aboutMeta} location={data.personalInfo.location} labels={data.labels.about} />

          <SkillsSection
            skills={data.skills}
            title={data.labels.skills.title}
            subtitle={data.labels.skills.subtitle}
          />

          <ExperienceSection experience={data.experience} labels={data.labels.experience} />

          {isEngineering && (
            <FeaturedProjectsSection
              projects={(data as typeof engineeringData).projects}
              onProjectClick={setSelectedProject}
              labels={data.labels.featuredProjects}
            />
          )}
          {!isEngineering && (
            <FeaturedCaseStudiesSection
              caseStudies={(data as typeof mbaData).caseStudies}
              onCaseStudyClick={setSelectedCaseStudy}
              labels={data.labels.featuredCaseStudies}
            />
          )}

          <ProofOfWorkSection items={data.proofOfWork} labels={data.labels.proofOfWork} />
          <AchievementsSection achievements={data.achievements} labels={data.labels.achievements} />
          <ResumeSection resume={data.resume} labels={data.labels.resume} />
          <ContactSection personalInfo={data.personalInfo} labels={data.labels.contact} />
        </motion.div>
      </AnimatePresence>

      {/* Footer */}
      <footer className="border-t border-border">
        <Container>
          <div className="flex flex-col md:flex-row items-center justify-between py-10 gap-4">
            <p className="text-sm text-muted">
              &copy; {new Date().getFullYear()} {data.personalInfo.name}
            </p>
            <div className="flex items-center gap-5">
              <button onClick={() => scrollTo("about")} className="text-xs text-muted hover:text-on-surface transition-colors">
                About
              </button>
              <button onClick={() => scrollTo("contact")} className="text-xs text-muted hover:text-on-surface transition-colors">
                Contact
              </button>
              <button onClick={() => scrollTo("resume")} className="text-xs text-muted hover:text-on-surface transition-colors">
                Resume
              </button>
            </div>
          </div>
        </Container>
      </footer>

      {/* Detail Modals */}
      <ProjectDetail
        project={selectedProject}
        isOpen={!!selectedProject}
        onClose={() => setSelectedProject(null)}
        contact={contactInfo}
        labels={data.labels.projectDetail}
      />
      <CaseStudyDetail
        caseStudy={selectedCaseStudy}
        isOpen={!!selectedCaseStudy}
        onClose={() => setSelectedCaseStudy(null)}
        contact={contactInfo}
        labels={data.labels.caseStudyDetail}
      />
    </div>
  );
}
