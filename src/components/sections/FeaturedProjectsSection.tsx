import { motion } from "framer-motion";
import { ExternalLink, GitBranch, ArrowUpRight } from "lucide-react";
import { SectionTitle, Container, Card } from "../ui";
import { staggerContainer, staggerItem } from "../../animations";
import { useScrollReveal } from "../../hooks";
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

function formatTechList(techs: string[]): string {
  if (techs.length === 0) return "";
  const shown = techs.slice(0, 4);
  const extra = techs.length - 4;
  const list = shown.join(" · ");
  return extra > 0 ? `${list} · +${extra}` : list;
}

interface FeaturedProjectsSectionProps {
  projects: Project[];
  onProjectClick: (project: Project) => void;
  labels: { title: string; subtitle: string; techLabel: string; viewDetails: string };
}

export function FeaturedProjectsSection({ projects, onProjectClick, labels }: FeaturedProjectsSectionProps) {
  if (projects.length === 0) return null;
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
          {projects.map((project) => (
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
                    {formatTechList(project.technologies)}
                  </div>

                  {/* Metadata + View Details */}
                  <div className="flex items-center justify-between pt-3 mt-auto border-t border-border">
                    <span className="text-[10px] text-muted">{project.role} · {project.duration}</span>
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
