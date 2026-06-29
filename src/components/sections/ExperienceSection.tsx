import { motion } from "framer-motion";
import { Building2, GraduationCap, FlaskConical, HeartHandshake } from "lucide-react";
import { SectionTitle, Container, Card, Badge, Text } from "../ui";
import { staggerContainer, staggerItem } from "../../animations";
import { useScrollReveal } from "../../hooks";
import type { Experience } from "../../types";

interface ExperienceSectionProps {
  experience: Experience[];
  labels: { title: string; subtitle: string; stack: string };
}

const typeIcons: Record<string, React.ElementType> = {
  internship: Building2,
  training: GraduationCap,
  research: FlaskConical,
  volunteer: HeartHandshake,
  work: Building2,
};

const typeLabels: Record<string, string> = {
  internship: "Internship",
  training: "Training",
  research: "Research",
  volunteer: "Volunteer",
};

function formatTechList(techs: string[]): string {
  if (techs.length === 0) return "";
  const shown = techs.slice(0, 5);
  const extra = techs.length - 5;
  const list = shown.join(" · ");
  return extra > 0 ? `${list} · +${extra}` : list;
}

export function ExperienceSection({ experience, labels }: ExperienceSectionProps) {
  if (experience.length === 0) return null;
  const { ref, isVisible } = useScrollReveal();

  return (
    <section id="experience" className="py-28 bg-white/[0.015]">
      <Container>
        <SectionTitle title={labels.title} subtitle={labels.subtitle} />

        <motion.div
          ref={ref}
          variants={staggerContainer}
          initial="hidden"
          animate={isVisible ? "visible" : "hidden"}
          className="flex flex-col gap-5 max-w-3xl mx-auto"
        >
          {experience.map((exp) => {
            const Icon = typeIcons[exp.type || "work"] || Building2;
            const typeLabel = typeLabels[exp.type || "work"] || null;

            return (
              <motion.div key={exp.id} variants={staggerItem}>
                <Card variant="surface" padding="md">
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-lg bg-primary/[0.06] flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Icon className="w-3.5 h-3.5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-1 sm:gap-4">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-sm font-semibold">{exp.role}</h3>
                            {typeLabel && (
                              <Badge variant="secondary" size="sm">{typeLabel}</Badge>
                            )}
                          </div>
                          <Text variant="small" className="text-primary font-medium mt-0.5">{exp.company}</Text>
                        </div>
                        <span className="text-xs text-muted flex-shrink-0">{exp.duration}</span>
                      </div>
                      <Text variant="small" muted className="mt-2 leading-relaxed">{exp.description}</Text>
                      {exp.technologies && exp.technologies.length > 0 && (
                        <div className="text-[11px] text-muted font-medium leading-relaxed mt-3">
                          <span className="text-muted/60">{labels.stack}</span>
                          {formatTechList(exp.technologies)}
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>
      </Container>
    </section>
  );
}
