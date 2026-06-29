import { motion } from "framer-motion";
import { ArrowUpRight, BookOpen } from "lucide-react";
import { SectionTitle, Container, Card } from "../ui";
import { staggerContainer, staggerItem } from "../../animations";
import { useScrollReveal } from "../../hooks";
import type { CaseStudy } from "../../types";

function formatIndustry(industry: string): string {
  const short = industry.replace(/\s*\/\s*.*$/, "").trim();
  return short.length > 20 ? short.slice(0, 18) + "…" : short;
}

function extractFrameworks(text: string): string[] {
  const cleaned = text.replace(/\sframework.*$/i, "").replace(/\scombined.*$/i, "");
  const parts = cleaned
    .split(/,|\sand\s/)
    .map((s) => s.replace(/\s+Analysis\s*$/i, "").trim())
    .filter(Boolean);
  return parts.slice(0, 3);
}

interface FeaturedCaseStudiesSectionProps {
  caseStudies: CaseStudy[];
  onCaseStudyClick: (cs: CaseStudy) => void;
  labels: { title: string; subtitle: string; frameworksLabel: string; viewDetails: string };
}

export function FeaturedCaseStudiesSection({ caseStudies, onCaseStudyClick, labels }: FeaturedCaseStudiesSectionProps) {
  if (caseStudies.length === 0) return null;
  const { ref, isVisible } = useScrollReveal();

  return (
    <section id="featured-work" className="py-28">
      <Container>
        <SectionTitle title={labels.title} subtitle={labels.subtitle} />

        <motion.div
          ref={ref}
          variants={staggerContainer}
          initial="hidden"
          animate={isVisible ? "visible" : "hidden"}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {caseStudies.map((cs) => {
            const frameworks = extractFrameworks(cs.frameworkUsed);
            return (
              <motion.div key={cs.id} variants={staggerItem}>
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => onCaseStudyClick(cs)}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onCaseStudyClick(cs); } }}
                  className="group cursor-pointer focus-visible:outline-none"
                >
                <Card
                  variant="surface"
                  padding="none"
                  className="h-full flex flex-col overflow-hidden transition-[border-color,box-shadow] duration-500 hover:border-primary/20 hover:shadow-md focus-visible:ring-2 focus-visible:ring-primary/30"
                >
                  {/* Thumbnail */}
                  <div className="relative aspect-video bg-gradient-to-br from-primary/[0.03] to-surface border-b border-border overflow-hidden">
                    {cs.coverImage ? (
                      <img
                        src={cs.coverImage}
                        alt={cs.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <BookOpen className="w-8 h-8 text-primary/[0.1]" />
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-surface/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-400" />
                  </div>

                  {/* Content */}
                  <div className="flex flex-col gap-3 p-6 flex-1">

                    {/* Category — industry */}
                    <span className="text-[10px] font-semibold text-muted uppercase tracking-[0.12em]">
                      {formatIndustry(cs.industry)}
                    </span>

                    {/* Title */}
                    <h3 className="text-sm font-semibold leading-snug group-hover:text-primary transition-colors">
                      {cs.title}
                    </h3>

                    {/* Company + one-line summary */}
                    <p className="text-xs text-secondary leading-relaxed line-clamp-2">
                      <span className="font-medium text-on-surface/70">{cs.company}</span>
                      {" — "}
                      {cs.executiveSummary}
                    </p>

                    {/* Frameworks */}
                    {frameworks.length > 0 && (
                      <div className="text-[10px] text-muted font-medium leading-relaxed pt-1">
                        <span className="text-muted/60">{labels.frameworksLabel}</span>
                        {frameworks.join(" · ")}
                      </div>
                    )}

                    {/* Metadata + View Details */}
                    <div className="flex items-center justify-between pt-3 mt-auto border-t border-border">
                      <span className="text-[10px] text-muted">{cs.duration}</span>
                      <button
                        onClick={(e) => { e.stopPropagation(); onCaseStudyClick(cs); }}
                        className="flex items-center gap-1 text-[10px] font-medium text-primary/70 hover:text-primary transition-colors"
                      >
                        {labels.viewDetails}
                        <ArrowUpRight size={10} />
                      </button>
                    </div>
                  </div>
                  </Card>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </Container>
    </section>
  );
}
