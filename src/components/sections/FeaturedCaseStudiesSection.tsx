import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, BookOpen, Search, X, Plus } from "lucide-react";
import { SectionTitle, Container, Card } from "../ui";
import { staggerContainer, staggerItem } from "../../animations";
import { useScrollReveal } from "../../hooks";
import { usePortfolio } from "../../context/PortfolioContext";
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
  const { setViewMode } = usePortfolio();
  const { ref, isVisible } = useScrollReveal();
  const [search, setSearch] = useState("");
  const [frameworkFilter, setFrameworkFilter] = useState("");

  if (caseStudies.length === 0) {
    return (
      <section className="py-28">
        <Container>
          <SectionTitle title={labels.title} subtitle={labels.subtitle} />
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-12 h-12 rounded-full bg-primary/[0.06] flex items-center justify-center mb-4">
              <BookOpen size={20} className="text-primary/40" />
            </div>
            <p className="text-sm text-muted mb-3">No case studies yet</p>
            <button onClick={() => setViewMode("edit")} className="inline-flex items-center gap-1.5 text-xs text-primary hover:text-primary/70 transition-colors">
              <Plus size={12} /> Add case studies in Edit mode
            </button>
          </div>
        </Container>
      </section>
    );
  }
  const allFrameworks = useMemo(() => {
    const fws = new Set<string>();
    caseStudies.forEach((cs) => {
      const extracted = extractFrameworks(cs.frameworkUsed);
      extracted.forEach((f) => fws.add(f));
    });
    return Array.from(fws).sort();
  }, [caseStudies]);

  const filtered = useMemo(() => {
    let result = caseStudies;
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((cs) =>
        cs.title.toLowerCase().includes(q) ||
        cs.company.toLowerCase().includes(q) ||
        cs.industry.toLowerCase().includes(q) ||
        cs.executiveSummary.toLowerCase().includes(q)
      );
    }
    if (frameworkFilter) {
      result = result.filter((cs) => {
        const fws = extractFrameworks(cs.frameworkUsed);
        return fws.includes(frameworkFilter);
      });
    }
    return result;
  }, [caseStudies, search, frameworkFilter]);

  return (
    <section className="py-28">
      <Container>
        <SectionTitle title={labels.title} subtitle={labels.subtitle} />

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-8" role="search" aria-label="Filter case studies">
          <div className="relative flex-1 max-w-xs">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted/50" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search case studies..."
              aria-label="Search case studies"
              className="w-full pl-9 pr-8 py-2 bg-white/[0.04] border border-border rounded-lg text-xs text-on-surface placeholder:text-muted/50 focus:outline-none focus:border-border-primary"
            />
            {search && (
              <button onClick={() => setSearch("")} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted/40 hover:text-muted transition-colors" aria-label="Clear search">
                <X size={12} />
              </button>
            )}
          </div>
          <select
            value={frameworkFilter}
            onChange={(e) => setFrameworkFilter(e.target.value)}
            aria-label="Filter by framework"
            className="px-3 py-2 bg-white/[0.04] border border-border rounded-lg text-xs text-on-surface focus:outline-none focus:border-border-primary"
          >
            <option value="">All Frameworks</option>
            {allFrameworks.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
          <span className="text-[10px] text-muted/60">{filtered.length} of {caseStudies.length} case studies</span>
        </div>

        <motion.div
          ref={ref}
          variants={staggerContainer}
          initial="hidden"
          animate={isVisible ? "visible" : "hidden"}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {filtered.map((cs) => {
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

                    {cs.businessImpact && (
                      <div className="text-[10px] text-muted font-medium leading-relaxed pt-1">
                        <span className="text-muted/60">Impact: </span>
                        {cs.businessImpact}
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
