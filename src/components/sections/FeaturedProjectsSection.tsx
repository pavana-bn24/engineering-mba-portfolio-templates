import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { ExternalLink, GitBranch, ArrowUpRight, Search, X, Plus, Code2 } from "lucide-react";
import { SectionTitle, Container, Card } from "../ui";
import { staggerContainer, staggerItem } from "../../animations";
import { useScrollReveal } from "../../hooks";
import { formatTechList } from "../../utils";
import { usePortfolio } from "../../context/PortfolioContext";
import type { Project } from "../../types";

function deriveCategory(project: Project): string {
  const role = project.role.toLowerCase();
  if (role.includes("backend")) return "Backend";
  if (role.includes("full-stack") || role.includes("full stack")) return "Full-Stack";
  if (role.includes("frontend") || role.includes("front-end")) return "Frontend";
  if (role.includes("ml") || role.includes("machine learning") || role.includes("data")) return "ML / Data";
  if (role.includes("devops") || role.includes("infra")) return "DevOps";
  if (role.includes("mobile")) return "Mobile";
  return "Engineering";
}

interface FeaturedProjectsSectionProps {
  projects: Project[];
  onProjectClick: (project: Project) => void;
  labels: { title: string; subtitle: string; techLabel: string; viewDetails: string };
}

export function FeaturedProjectsSection({ projects, onProjectClick, labels }: FeaturedProjectsSectionProps) {
  const { setViewMode } = usePortfolio();
  const { ref, isVisible } = useScrollReveal();
  const [search, setSearch] = useState("");
  const [techFilter, setTechFilter] = useState("");

  if (projects.length === 0) {
    return (
      <section className="py-28">
        <Container>
          <SectionTitle title={labels.title} subtitle={labels.subtitle} />
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-12 h-12 rounded-full bg-primary/[0.06] flex items-center justify-center mb-4">
              <Code2 size={20} className="text-primary/40" />
            </div>
            <p className="text-sm text-muted mb-3">No projects yet</p>
            <button onClick={() => setViewMode("edit")} className="inline-flex items-center gap-1.5 text-xs text-primary hover:text-primary/70 transition-colors">
              <Plus size={12} /> Add projects in Edit mode
            </button>
          </div>
        </Container>
      </section>
    );
  }
  const allTechnologies = useMemo(() => {
    const techs = new Set<string>();
    projects.forEach((p) => p.technologies.forEach((t) => techs.add(t)));
    return Array.from(techs).sort();
  }, [projects]);

  const filtered = useMemo(() => {
    let result = projects;
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((p) =>
        p.title.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.technologies.some((t) => t.toLowerCase().includes(q))
      );
    }
    if (techFilter) {
      result = result.filter((p) => p.technologies.includes(techFilter));
    }
    return result;
  }, [projects, search, techFilter]);

  return (
    <section className="py-28">
      <Container>
        <SectionTitle title={labels.title} subtitle={labels.subtitle} />

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-8" role="search" aria-label="Filter projects">
          <div className="relative flex-1 max-w-xs">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted/50" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects..."
              aria-label="Search projects"
              className="w-full pl-9 pr-8 py-2 bg-white/[0.04] border border-border rounded-lg text-xs text-on-surface placeholder:text-muted/50 focus:outline-none focus:border-border-primary"
            />
            {search && (
              <button onClick={() => setSearch("")} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted/40 hover:text-muted transition-colors" aria-label="Clear search">
                <X size={12} />
              </button>
            )}
          </div>
          <select
            value={techFilter}
            onChange={(e) => setTechFilter(e.target.value)}
            aria-label="Filter by technology"
            className="px-3 py-2 bg-white/[0.04] border border-border rounded-lg text-xs text-on-surface focus:outline-none focus:border-border-primary"
          >
            <option value="">All Technologies</option>
            {allTechnologies.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <span className="text-[10px] text-muted/60">{filtered.length} of {projects.length} projects</span>
        </div>

        <motion.div
          ref={ref}
          variants={staggerContainer}
          initial="hidden"
          animate={isVisible ? "visible" : "hidden"}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {filtered.map((project) => (
            <motion.div key={project.id} variants={staggerItem}>
              <div
                  role="button"
                  tabIndex={0}
                  onClick={() => onProjectClick(project)}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onProjectClick(project); } }}
                  className="group cursor-pointer focus-visible:outline-none"
                >
                <Card
                  variant="surface"
                  padding="none"
                  className="h-full flex flex-col overflow-hidden transition-[border-color,box-shadow] duration-500 hover:border-primary/20 hover:shadow-md focus-visible:ring-2 focus-visible:ring-primary/30"
                >
                {/* Thumbnail */}
                <div className="relative aspect-video bg-gradient-to-br from-primary/[0.03] to-surface border-b border-border overflow-hidden">
                  {project.screenshots[0] ? (
                    <img
                      src={project.screenshots[0]}
                      alt={project.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="text-3xl font-bold text-primary/[0.1] tracking-tight">
                        {project.title.charAt(0)}
                      </span>
                    </div>
                  )}

                  {/* Hover overlay gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-surface/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-400" />

                  {/* External links */}
                  <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        onClick={(e) => e.stopPropagation()}
                        className="p-2 rounded-md bg-surface/80 backdrop-blur-sm border border-border text-muted hover:text-primary hover:border-primary/30 transition-colors"
                      >
                        <GitBranch size={13} />
                      </a>
                    )}
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        onClick={(e) => e.stopPropagation()}
                        className="p-2 rounded-md bg-surface/80 backdrop-blur-sm border border-border text-muted hover:text-primary hover:border-primary/30 transition-colors"
                      >
                        <ExternalLink size={13} />
                      </a>
                    )}
                  </div>
                </div>

                {/* Content */}
                <div className="flex flex-col gap-3 p-6 flex-1">

                  {/* Category */}
                  <span className="text-[10px] font-semibold text-muted uppercase tracking-[0.12em]">
                    {deriveCategory(project)}
                  </span>

                  {/* Title */}
                  <h3 className="text-sm font-semibold leading-snug group-hover:text-primary transition-colors">
                    {project.title}
                  </h3>

                  {/* Summary */}
                  <p className="text-xs text-secondary leading-relaxed line-clamp-2">
                    {project.shortDescription}
                  </p>

                  {/* Tech stack */}
                  <div className="text-[10px] text-muted font-medium leading-relaxed pt-1">
                    <span className="text-muted/60">{labels.techLabel}</span>
                    {formatTechList(project.technologies, 4)}
                  </div>

                  {/* Metadata + View Details */}
                  <div className="flex items-center justify-between pt-3 mt-auto border-t border-border">
                    <span className="text-[10px] text-muted">{[project.role, project.duration, project.teamSize ? `Team: ${project.teamSize}` : "", project.difficulty ? project.difficulty.charAt(0).toUpperCase() + project.difficulty.slice(1) : ""].filter(Boolean).join(" · ")}</span>
                    <button
                      onClick={(e) => { e.stopPropagation(); onProjectClick(project); }}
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
          ))}
        </motion.div>
      </Container>
    </section>
  );
}
