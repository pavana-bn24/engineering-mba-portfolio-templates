import { motion } from "framer-motion";
import { GitBranch, Award, FileText, Code2, BookOpen, Trophy, BarChart3, Presentation, Briefcase, Calculator, Target, Users, Zap, Image, Play, Shield, Layers, Plus, Puzzle, Pin } from "lucide-react";
import { SectionTitle, Container, Card, Badge, Text } from "../ui";
import { staggerContainer, staggerItem } from "../../animations";
import { useScrollReveal } from "../../hooks";
import { usePortfolio } from "../../context/PortfolioContext";
import type { ProofOfWorkItem } from "../../types";

interface ProofOfWorkSectionProps {
  items: ProofOfWorkItem[];
  labels: { title: string; subtitle: string };
}

function sortItems(items: ProofOfWorkItem[]): ProofOfWorkItem[] {
  return [...items].sort((a, b) => {
    if (a.featured && !b.featured) return -1;
    if (!a.featured && b.featured) return 1;
    const aOrder = a.order ?? 999;
    const bOrder = b.order ?? 999;
    return aOrder - bOrder;
  });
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
  architecture: Layers,
  demo: Play,
  documentation: FileText,
  image: Image,
  design: Layers,
  security: Shield,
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
  architecture: "Architecture",
  demo: "Demo Video",
  documentation: "Documentation",
  image: "Image",
  design: "Design",
  security: "Security",
};

export function ProofOfWorkSection({ items, labels }: ProofOfWorkSectionProps) {
  const { setViewMode } = usePortfolio();
  const { ref, isVisible } = useScrollReveal();

  if (items.length === 0) {
    return (
      <section className="py-28 bg-white/[0.015]">
        <Container>
          <SectionTitle title={labels.title} subtitle={labels.subtitle} />
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-12 h-12 rounded-full bg-primary/[0.06] flex items-center justify-center mb-4">
              <Puzzle size={20} className="text-primary/40" />
            </div>
            <p className="text-sm text-muted mb-3">No proof of work items yet</p>
            <button onClick={() => setViewMode("edit")} className="inline-flex items-center gap-1.5 text-xs text-primary hover:text-primary/70 transition-colors">
              <Plus size={12} /> Add items in Edit mode
            </button>
          </div>
        </Container>
      </section>
    );
  }

  const sorted = sortItems(items);

  return (
    <section className="py-28 bg-white/[0.015]">
      <Container>
        <SectionTitle title={labels.title} subtitle={labels.subtitle} />

        <motion.div
          ref={ref}
          variants={staggerContainer}
          initial="hidden"
          animate={isVisible ? "visible" : "hidden"}
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
        >
          {sorted.map((item) => {
            const Icon = typeIcons[item.type] || FileText;
            const label = typeLabels[item.type] || item.type;

            return (
              <motion.div key={item.id} variants={staggerItem}>
                <Card variant="surface" padding="md" className="h-full group relative">
                  {item.featured && (
                    <div className="absolute top-3 right-3 flex items-center gap-1 text-[9px] font-medium text-primary bg-primary/[0.08] px-1.5 py-0.5 rounded-full">
                      <Pin size={8} />
                      Featured
                    </div>
                  )}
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
