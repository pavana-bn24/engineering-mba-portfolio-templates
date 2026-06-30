import { motion } from "framer-motion";
import { ArrowDown, Download, GitBranch, ExternalLink, Paintbrush, Eye } from "lucide-react";
import { Container, Glow, Badge, Button, Text } from "../ui";
import { staggerContainer, staggerItem } from "../../animations";
import { useScrollReveal } from "../../hooks";
import type { PersonalInfo, ResumeInfo } from "../../types";

interface HeroSectionProps {
  personalInfo: PersonalInfo;
  resume: ResumeInfo;
  domain: string;
  hasCustomized: boolean;
  studentMode: boolean;
  onEdit?: () => void;
  labels: { badge: string; templateSubtitle?: string; downloadResume: string; github: string; linkedin: string; portfolio: string };
}

export function HeroSection({ personalInfo, resume, domain, hasCustomized, studentMode, onEdit, labels }: HeroSectionProps) {
  const { ref, isVisible } = useScrollReveal();
  const isEngineering = domain === "engineering";
  const githubLink = personalInfo.socialLinks.find(l => l.platform === "GitHub");
  const linkedinLink = personalInfo.socialLinks.find(l => l.platform === "LinkedIn");
  const portfolioLink = personalInfo.socialLinks.find(l => l.platform === "Portfolio");

  return (
    <section className="relative min-h-[90vh] flex items-center py-28 overflow-hidden">
      <Glow color="primary" size="lg" className="top-1/3 -left-1/3" blur="lg" />
      <Glow color="white" size="md" className="bottom-1/3 -right-1/3" blur="lg" />

      <Container>
        <motion.div
          ref={ref}
          variants={staggerContainer}
          initial="hidden"
          animate={isVisible ? "visible" : "hidden"}
          className="flex flex-col items-center text-center gap-8 max-w-3xl mx-auto"
        >
          <motion.div variants={staggerItem} className="flex flex-col items-center gap-2">
            {labels.templateSubtitle && !hasCustomized && (
              <span className="text-[10px] text-muted/50 uppercase tracking-[0.15em] font-medium">
                {labels.templateSubtitle}
              </span>
            )}
            {!hasCustomized && (
              <span className="text-[9px] text-muted/30 border border-border/50 rounded-full px-2.5 py-0.5 uppercase tracking-[0.12em] font-medium">
                Sample Portfolio
              </span>
            )}
            <Badge variant="primary" size="md">
              {labels.badge}
            </Badge>
          </motion.div>

          <motion.div variants={staggerItem} className="flex flex-col gap-4">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.15]">
              <span className="text-gradient">{personalInfo.name}</span>
            </h1>
            <Text variant="lead" muted className="max-w-2xl mx-auto">
              {personalInfo.tagline}
            </Text>
          </motion.div>

          <motion.div variants={staggerItem}>
            <Text variant="small" muted className="max-w-lg mx-auto leading-relaxed">
              {personalInfo.bio}
            </Text>
          </motion.div>

          <motion.div
            variants={staggerItem}
            className="flex flex-wrap items-center justify-center gap-3"
          >
            {!hasCustomized && studentMode ? (
              <>
                <Button
                  size="sm"
                  variant="primary"
                  icon={<Paintbrush size={13} />}
                  onClick={onEdit}
                >
                  Customize Portfolio
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  icon={<Eye size={13} />}
                  onClick={() => {
                    const el = document.getElementById("about");
                    if (el) {
                      const offset = studentMode ? 96 : 56;
                      const top = el.getBoundingClientRect().top + window.scrollY - offset;
                      window.scrollTo({ top, behavior: "smooth" });
                    }
                  }}
                >
                  Preview Website
                </Button>
              </>
            ) : (
              <>
                {resume.url && (
                  <Button
                    size="sm"
                    variant="primary"
                    icon={<Download size={13} />}
                    onClick={() => window.open(resume.url, "_blank")}
                  >
                    {labels.downloadResume}
                  </Button>
                )}
                {isEngineering && githubLink && (
                  <Button
                    size="sm"
                    variant="secondary"
                    icon={<GitBranch size={13} />}
                    onClick={() => window.open(githubLink.url, "_blank")}
                  >
                    {labels.github}
                  </Button>
                )}
                {linkedinLink && (
                  <Button
                    size="sm"
                    variant="secondary"
                    icon={<ExternalLink size={13} />}
                    onClick={() => window.open(linkedinLink.url, "_blank")}
                  >
                    {labels.linkedin}
                  </Button>
                )}
                {!isEngineering && portfolioLink && (
                  <Button
                    size="sm"
                    variant="secondary"
                    icon={<ExternalLink size={13} />}
                    onClick={() => window.open(portfolioLink.url, "_blank")}
                  >
                    {labels.portfolio}
                  </Button>
                )}
              </>
            )}
          </motion.div>

          <motion.div
            variants={staggerItem}
            className="flex items-center gap-6 pt-4"
          >
            {personalInfo.socialLinks.map((link) => (
              <a
                key={link.platform}
                href={link.url}
                className="text-[11px] text-muted hover:text-on-surface focus-visible:text-on-surface transition-colors uppercase tracking-widest font-medium focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 rounded"
              >
                {link.platform}
              </a>
            ))}
            <span className="text-muted/20">|</span>
            <span className="text-[11px] text-muted uppercase tracking-widest">
              {personalInfo.location}
            </span>
          </motion.div>

          <motion.div variants={staggerItem} className="pt-4">
            <a href="#about" className="animate-float inline-block text-muted/50 hover:text-muted transition-colors">
              <ArrowDown size={14} />
            </a>
          </motion.div>
        </motion.div>
      </Container>
    </section>
  );
}
