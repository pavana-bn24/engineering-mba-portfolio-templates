import { motion } from "framer-motion";
import { SectionTitle, Container, Card, Text } from "../ui";
import { staggerContainer, staggerItem } from "../../animations";
import { useScrollReveal } from "../../hooks";
import type { Education, AboutMeta } from "../../types";

interface AboutSectionProps {
  profile: string;
  careerObjective: string;
  education: Education[];
  aboutMeta: AboutMeta;
  location: string;
  labels: { title: string; subtitle: string; introduction: string; objective: string; education: string; details: string; experience: string; role: string; focus: string; location: string; languages: string; availability: string };
}

export function AboutSection({ profile, careerObjective, education, aboutMeta, location, labels }: AboutSectionProps) {
  const { ref, isVisible } = useScrollReveal();

  return (
    <section className="py-28">
      <Container>
        <SectionTitle title={labels.title} subtitle={labels.subtitle} titleAs={2} />

        <motion.div
          ref={ref}
          variants={staggerContainer}
          initial="hidden"
          animate={isVisible ? "visible" : "hidden"}
          className="grid grid-cols-1 lg:grid-cols-3 gap-8"
        >
          {/* Left column — intro + education */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            {/* Professional introduction + career objective */}
            <motion.div variants={staggerItem}>
              <Card variant="surface" padding="md">
                <span className="block text-[11px] font-semibold text-muted uppercase tracking-widest mb-3">{labels.introduction}</span>
                <Text className="leading-relaxed">
                  {profile}
                </Text>

                {/* Career objective as an editorial pullquote */}
                <div className="relative mt-6 pt-6 border-t border-border">
                  <span className="block text-[10px] font-semibold text-muted uppercase tracking-widest mb-2">{labels.objective}</span>
                  <p className="text-sm text-secondary leading-relaxed italic">
                    &ldquo;{careerObjective}&rdquo;
                  </p>
                </div>
              </Card>
            </motion.div>

            {/* Education */}
            <motion.div variants={staggerItem}>
              <span className="block text-[11px] font-semibold text-muted uppercase tracking-widest mb-4">{labels.education}</span>
              <div className="flex flex-col gap-3">
                {education.map((edu) => (
                  <Card key={edu.id} variant="surface" padding="md" hover={false}>
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold">{edu.degree}</h3>
                        <p className="text-xs text-primary mt-0.5">{edu.institution}</p>
                        <p className="text-xs text-muted mt-0.5">{edu.field}</p>
                        {edu.achievements && edu.achievements.length > 0 && (
                          <p className="text-xs text-muted mt-2 leading-relaxed">
                            {edu.achievements.join(" · ")}
                          </p>
                        )}
                      </div>
                      <div className="text-xs text-muted flex-shrink-0 text-right">
                        <span>{edu.startDate} — {edu.endDate}</span>
                        {edu.gpa && (
                          <span className="block mt-0.5 text-[10px] text-primary/70 font-medium">GPA: {edu.gpa}</span>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Right column — meta info panel */}
          <motion.div variants={staggerItem} className="lg:col-span-1 lg:self-start">
            <div className="lg:sticky lg:top-20 flex flex-col gap-3">
              <Card variant="surface" padding="md" hover={false}>
                <span className="block text-[11px] font-semibold text-muted uppercase tracking-widest mb-4">{labels.details}</span>
                <div className="flex flex-col gap-0">
                  {/* Group 1: Experience + Role */}
                  <div className="py-3 border-b border-border">
                    {aboutMeta.yearsOfExperience && (
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs text-muted">{labels.experience}</span>
                        <span className="text-xs font-semibold text-on-surface">{aboutMeta.yearsOfExperience}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted">{labels.role}</span>
                      <span className="text-xs font-semibold text-on-surface text-right">{aboutMeta.currentRole}</span>
                    </div>
                  </div>

                  {/* Group 2: Focus + Location */}
                  <div className="py-3 border-b border-border">
                    {aboutMeta.specialization && (
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs text-muted">{labels.focus}</span>
                        <span className="text-xs font-semibold text-on-surface text-right">{aboutMeta.specialization}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted">{labels.location}</span>
                      <span className="text-xs font-semibold text-on-surface text-right">{location}</span>
                    </div>
                  </div>

                  {/* Group 3: Languages + Availability */}
                  <div className="py-3">
                    <div className="flex items-start justify-between mb-2">
                      <span className="text-xs text-muted">{labels.languages}</span>
                      <span className="text-xs font-semibold text-on-surface text-right max-w-[160px]">{aboutMeta.languages.join(", ")}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted">{labels.availability}</span>
                      <span className="text-xs font-semibold text-primary">{aboutMeta.availability}</span>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </motion.div>
        </motion.div>
      </Container>
    </section>
  );
}
