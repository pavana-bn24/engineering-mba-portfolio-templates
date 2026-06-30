import { motion } from "framer-motion";
import { Code2, Plus } from "lucide-react";
import { SectionTitle, Container, Card } from "../ui";
import { staggerContainer, staggerItem } from "../../animations";
import { useScrollReveal } from "../../hooks";
import { usePortfolio } from "../../context/PortfolioContext";
import type { Skill } from "../../types";

interface SkillsSectionProps {
  skills: Skill[];
  title: string;
  subtitle: string;
}

export function SkillsSection({ skills, title, subtitle }: SkillsSectionProps) {
  const { setViewMode } = usePortfolio();
  const { ref, isVisible } = useScrollReveal();

  if (skills.length === 0) {
    return (
      <section className="py-28 bg-white/[0.015]">
        <Container>
          <SectionTitle title={title} subtitle={subtitle} />
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-12 h-12 rounded-full bg-primary/[0.06] flex items-center justify-center mb-4">
              <Code2 size={20} className="text-primary/40" />
            </div>
            <p className="text-sm text-muted mb-3">No skills added yet</p>
            <button onClick={() => setViewMode("edit")} className="inline-flex items-center gap-1.5 text-xs text-primary hover:text-primary/70 transition-colors">
              <Plus size={12} /> Add skills in Edit mode
            </button>
          </div>
        </Container>
      </section>
    );
  }

  const grouped = skills.reduce<Record<string, Skill[]>>((acc, skill) => {
    const cat = skill.category || "General";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(skill);
    return acc;
  }, {});

  return (
    <section className="py-28 bg-white/[0.015]">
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
