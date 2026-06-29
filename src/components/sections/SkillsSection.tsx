import { motion } from "framer-motion";
import { SectionTitle, Container, Card } from "../ui";
import { staggerContainer, staggerItem } from "../../animations";
import { useScrollReveal } from "../../hooks";
import type { Skill } from "../../types";

interface SkillsSectionProps {
  skills: Skill[];
  title: string;
  subtitle: string;
}

export function SkillsSection({ skills, title, subtitle }: SkillsSectionProps) {
  if (skills.length === 0) return null;
  const { ref, isVisible } = useScrollReveal();

  const grouped = skills.reduce<Record<string, Skill[]>>((acc, skill) => {
    const cat = skill.category || "General";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(skill);
    return acc;
  }, {});

  return (
    <section id="skills" className="py-28 bg-white/[0.015]">
      <Container>
        <SectionTitle title={title} subtitle={subtitle} />

        <motion.div
          ref={ref}
          variants={staggerContainer}
          initial="hidden"
          animate={isVisible ? "visible" : "hidden"}
          className="grid grid-cols-1 md:grid-cols-2 gap-5"
        >
          {Object.entries(grouped).map(([category, categorySkills]) => (
            <motion.div key={category} variants={staggerItem}>
              <Card variant="surface" padding="md" hover={false} className="h-full">
                <span className="block text-[11px] font-semibold text-muted uppercase tracking-widest mb-4">
                  {category}
                </span>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                  {categorySkills.map((skill) => (
                    <span
                      key={skill.name}
                      className="flex items-center gap-2 text-xs font-medium text-on-surface/80"
                    >
                      <span className="w-1 h-1 rounded-full bg-primary/40 flex-shrink-0" />
                      {skill.name}
                    </span>
                  ))}
                </div>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </Container>
    </section>
  );
}
