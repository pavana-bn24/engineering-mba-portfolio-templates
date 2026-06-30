import { motion } from "framer-motion";
import { Trophy, Award, Medal, Star, Sparkles, GraduationCap, Plus } from "lucide-react";
import { SectionTitle, Container, Card, Badge, Text } from "../ui";
import { staggerContainer, staggerItem } from "../../animations";
import { useScrollReveal } from "../../hooks";
import { usePortfolio } from "../../context/PortfolioContext";
import type { Achievement } from "../../types";

interface AchievementsSectionProps {
  achievements: Achievement[];
  labels: { title: string; subtitle: string };
}

const typeIcons: Record<string, React.ElementType> = {
  award: Trophy,
  honor: GraduationCap,
  competition: Medal,
  scholarship: Sparkles,
  certification: Award,
  other: Star,
};

const typeLabels: Record<string, string> = {
  award: "Award",
  honor: "Honor",
  competition: "Competition",
  scholarship: "Scholarship",
  certification: "Certification",
  other: "Achievement",
};

export function AchievementsSection({ achievements, labels }: AchievementsSectionProps) {
  const { setViewMode } = usePortfolio();
  const { ref, isVisible } = useScrollReveal();

  if (achievements.length === 0) {
    return (
      <section className="py-28">
        <Container>
          <SectionTitle title={labels.title} subtitle={labels.subtitle} />
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-12 h-12 rounded-full bg-primary/[0.06] flex items-center justify-center mb-4">
              <Trophy size={20} className="text-primary/40" />
            </div>
            <p className="text-sm text-muted mb-3">No achievements yet</p>
            <button onClick={() => setViewMode("edit")} className="inline-flex items-center gap-1.5 text-xs text-primary hover:text-primary/70 transition-colors">
              <Plus size={12} /> Add achievements in Edit mode
            </button>
          </div>
        </Container>
      </section>
    );
  }

  return (
    <section className="py-28">
      <Container>
        <SectionTitle title={labels.title} subtitle={labels.subtitle} />

        <motion.div
          ref={ref}
          variants={staggerContainer}
          initial="hidden"
          animate={isVisible ? "visible" : "hidden"}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {achievements.map((ach) => {
            const Icon = typeIcons[ach.type] || Star;
            const label = typeLabels[ach.type] || "Achievement";

            return (
              <motion.div key={ach.id} variants={staggerItem}>
                <Card variant="surface" padding="md">
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-lg bg-primary/[0.06] flex items-center justify-center flex-shrink-0">
                      <Icon className="w-3.5 h-3.5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-medium">{ach.title}</h3>
                        <Badge variant="ghost" size="sm" className="flex-shrink-0">{label}</Badge>
                      </div>
                      <Text variant="small" muted className="mt-1 leading-relaxed">{ach.description}</Text>
                      <div className="flex items-center gap-1.5 mt-2">
                        <Text variant="caption" muted>{ach.date}</Text>
                        {ach.issuer && (
                          <>
                            <span className="w-1 h-1 rounded-full bg-muted/50" />
                            <Text variant="caption" muted>{ach.issuer}</Text>
                          </>
                        )}
                      </div>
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
