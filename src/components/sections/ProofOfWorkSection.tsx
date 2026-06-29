import { motion } from "framer-motion";
import { GitBranch, Award, FileText, Code2, BookOpen, Trophy, BarChart3, Presentation, Briefcase, Calculator, Target, Users, Zap } from "lucide-react";
import { SectionTitle, Container, Card, Badge, Text } from "../ui";
import { staggerContainer, staggerItem } from "../../animations";
import { useScrollReveal } from "../../hooks";
import type { ProofOfWorkItem } from "../../types";

interface ProofOfWorkSectionProps {
  items: ProofOfWorkItem[];
  labels: { title: string; subtitle: string };
}

const typeIcons: Record<string, React.ElementType> = {
  github: GitBranch,
  certificate: Award,
  research: BookOpen,
  hackathon: Zap,
  opensource: Code2,
  blog: FileText,
  coding: Trophy,
  framework: BarChart3,
  casestudy: Briefcase,
  presentation: Presentation,
  report: FileText,
  financial: Calculator,
  strategy: Target,
  leadership: Users,
  competition: Trophy,
};

const typeLabels: Record<string, string> = {
  github: "GitHub",
  certificate: "Certification",
  research: "Research",
  hackathon: "Hackathon",
  opensource: "Open Source",
  blog: "Blog",
  coding: "Coding",
  framework: "Framework",
  casestudy: "Case Study",
  presentation: "Presentation",
  report: "Report",
  financial: "Financial",
  strategy: "Strategy",
  leadership: "Leadership",
  competition: "Competition",
};

export function ProofOfWorkSection({ items, labels }: ProofOfWorkSectionProps) {
  if (items.length === 0) return null;
  const { ref, isVisible } = useScrollReveal();

  return (
    <section id="proof-of-work" className="py-28 bg-white/[0.015]">
      <Container>
        <SectionTitle title={labels.title} subtitle={labels.subtitle} />

        <motion.div
          ref={ref}
          variants={staggerContainer}
          initial="hidden"
          animate={isVisible ? "visible" : "hidden"}
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
        >
          {items.map((item) => {
            const Icon = typeIcons[item.type] || FileText;
            const label = typeLabels[item.type] || item.type;

            return (
              <motion.div key={item.id} variants={staggerItem}>
                <Card variant="surface" padding="md" className="h-full group">
                  <div className="flex flex-col gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary/[0.06] flex items-center justify-center group-hover:bg-primary/[0.1] transition-colors">
                      <Icon className="w-3.5 h-3.5 text-primary" />
                    </div>
                    <Text variant="small" className="font-medium leading-snug">{item.title}</Text>
                    <Text variant="caption" muted className="line-clamp-2 leading-relaxed">{item.description}</Text>
                    <Badge variant="ghost" size="sm" className="w-fit">{label}</Badge>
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
