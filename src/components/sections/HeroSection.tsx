import { motion } from "framer-motion";
import { ArrowDown, Download, GitBranch, ExternalLink } from "lucide-react";
import { Container, Glow, Badge, Button, Text } from "../ui";
import { staggerContainer, staggerItem } from "../../animations";
import { useScrollReveal } from "../../hooks";
import type { PersonalInfo, ResumeInfo } from "../../types";

interface HeroSectionProps {
  personalInfo: PersonalInfo;
  resume: ResumeInfo;
  domain: string;
  labels: { badge: string; downloadResume: string; github: string; linkedin: string; portfolio: string };
}

export function HeroSection({ personalInfo, resume, domain, labels }: HeroSectionProps) {
  const { ref, isVisible } = useScrollReveal();
  const isEngineering = domain === "engineering";

  return (
    <section className="relative min-h-[90vh] flex items-center pt-20 pb-20 overflow-hidden">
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
          <motion.div variants={staggerItem}>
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
            {isEngineering && personalInfo.socialLinks.find(l => l.platform === "GitHub") && (
              <Button
                size="sm"
                variant="secondary"
                icon={<GitBranch size={13} />}
                onClick={() => window.open(personalInfo.socialLinks.find(l => l.platform === "GitHub")?.url, "_blank")}
              >
                {labels.github}
              </Button>
            )}
            {personalInfo.socialLinks.find(l => l.platform === "LinkedIn") && (
              <Button
                size="sm"
                variant="secondary"
                icon={<ExternalLink size={13} />}
                onClick={() => window.open(personalInfo.socialLinks.find(l => l.platform === "LinkedIn")?.url, "_blank")}
              >
                {labels.linkedin}
              </Button>
            )}
            {!isEngineering && personalInfo.socialLinks.find(l => l.platform === "Portfolio") && (
              <Button
                size="sm"
                variant="secondary"
                icon={<ExternalLink size={13} />}
                onClick={() => window.open(personalInfo.socialLinks.find(l => l.platform === "Portfolio")?.url, "_blank")}
              >
                {labels.portfolio}
              </Button>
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
                className="text-[11px] text-muted hover:text-on-surface transition-colors uppercase tracking-widest font-medium"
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
