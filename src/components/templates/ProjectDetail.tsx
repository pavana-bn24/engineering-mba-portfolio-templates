import { motion, AnimatePresence } from "framer-motion";
import { X, ExternalLink, GitBranch, Play, Wrench, Clock, Users, Globe, Mail } from "lucide-react";
import { Container, Badge, Button, Text, Heading } from "../ui";
import type { Project } from "../../types";

interface ProjectDetailProps {
  project: Project | null;
  isOpen: boolean;
  onClose: () => void;
  contact: {
    linkedin?: string;
    github?: string;
    email?: string;
    name: string;
  };
  labels: { overview: string; problemStatement: string; objectives: string; architecture: string; workflow: string; features: string; technologies: string; folderStructure: string; challenges: string; screenshots: string; futureEnhancements: string; keyLearnings: string; timeline: string; teamSize: string; references: string; viewCode: string; liveDemo: string; gitHubRepo: string; demoVideo: string; viewOnGitHub: string; openDemo: string; watchVideo: string; gitHub: string; linkedIn: string; emailMe: string; contactHeading: string; contactText: string; members: string; home: string; featuredWork: string; back: string };
}

export function ProjectDetail({ project, isOpen, onClose, contact, labels }: ProjectDetailProps) {
  if (!project) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-modal overflow-y-auto bg-background/95 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Project details: ${project?.title || ""}`}
          onClick={onClose}
          onKeyDown={(e) => { if (e.key === "Escape") onClose(); }}
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="min-h-screen py-16"
            onClick={(e) => e.stopPropagation()}
          >
            <Container size="lg">
              <button
                onClick={onClose}
                autoFocus
                className="fixed top-4 right-4 p-2 rounded-full bg-surface border border-border text-muted hover:text-on-surface hover:border-border-hover transition-all z-50"
              >
                <X size={18} />
              </button>

              <nav className="flex items-center gap-2 text-xs text-muted/50 mb-2">
                <button onClick={onClose} className="hover:text-on-surface transition-colors">{labels.home}</button>
                <span className="text-muted/20">/</span>
                <span className="text-muted/40">{labels.featuredWork}</span>
                <span className="text-muted/20">/</span>
                <span className="text-on-surface/50">{project.title}</span>
              </nav>

              <div className="flex flex-col gap-14">

                {/* Banner */}
                <div className="w-full aspect-video rounded-xl bg-gradient-to-br from-primary/10 via-surface to-primary/5 border border-border flex items-center justify-center overflow-hidden">
                  {project.screenshots[0] ? (
                    <img src={project.screenshots[0]} alt={project.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-center p-12">
                      <Wrench className="w-14 h-14 text-primary/30 mx-auto mb-4" />
                      <Heading as={3}>{project.title}</Heading>
                    </div>
                  )}
                </div>

                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
                  <div className="max-w-2xl">
                    <Heading as={1} className="text-2xl md:text-3xl lg:text-4xl font-medium leading-[1.25]">{project.title}</Heading>
                    <div className="flex flex-wrap gap-x-2 gap-y-1 mt-3 text-[11px] text-muted/60">
                      <span>{project.role}</span>
                      <span className="text-muted/20">/</span>
                      <span className="flex items-center gap-1"><Clock className="w-2.5 h-2.5" />{project.duration}</span>
                      <span className="text-muted/20">/</span>
                      <span className="flex items-center gap-1"><Users className="w-2.5 h-2.5" />{project.teamSize}{labels.members}</span>
                      <Badge variant={project.status === "completed" ? "success" : "primary"} size="sm">{project.status}</Badge>
                    </div>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    {project.githubUrl && (
                      <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="sm" className="px-3 py-1 text-[10px]" icon={<GitBranch size={11} />}>{labels.viewCode}</Button>
                      </a>
                    )}
                    {project.liveUrl && (
                      <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                        <Button variant="primary" size="sm" className="px-3 py-1 text-[10px]" icon={<ExternalLink size={11} />}>{labels.liveDemo}</Button>
                      </a>
                    )}
                  </div>
                </div>

                {/* Overview · Problem · Objectives */}
                <div className="max-w-[720px]">
                  <div className="mb-7">
                    <Heading as={4} className="mb-3 text-sm font-medium text-muted/70 uppercase tracking-wider">{labels.overview}</Heading>
                    <Text variant="lead">{project.overview}</Text>
                  </div>
                  <div className="h-px bg-border/30 my-7" />
                  <div className="mb-7">
                    <Heading as={4} className="mb-3 text-sm font-medium text-muted/70 uppercase tracking-wider">{labels.problemStatement}</Heading>
                    <Text>{project.problemStatement}</Text>
                  </div>
                  <div className="h-px bg-border/30 my-7" />
                  <div>
                    <Heading as={4} className="mb-3 text-sm font-medium text-muted/70 uppercase tracking-wider">{labels.objectives}</Heading>
                    <ol className="space-y-2">
                      {project.objectives.map((obj, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-[10px] font-medium flex items-center justify-center flex-shrink-0 mt-0.5">{i + 1}</span>
                          <Text variant="small">{obj}</Text>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>

                {/* Architecture + Workflow + Folder Structure */}
                {(project.architectureDiagram || project.workflowDiagram || project.folderStructure) && (
                  <div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {project.architectureDiagram && (
                        <div>
                          <Heading as={5} className="mb-3 text-xs font-medium text-muted/70 uppercase tracking-wider">{labels.architecture}</Heading>
                          <Text variant="small" className="font-mono text-xs leading-relaxed whitespace-pre-line text-muted/80">{project.architectureDiagram}</Text>
                        </div>
                      )}
                      {project.workflowDiagram && (
                        <div>
                          <Heading as={5} className="mb-3 text-xs font-medium text-muted/70 uppercase tracking-wider">{labels.workflow}</Heading>
                          <Text variant="small" className="font-mono text-xs leading-relaxed whitespace-pre-line text-muted/80">{project.workflowDiagram}</Text>
                        </div>
                      )}
                    </div>
                    {project.folderStructure && (
                      <div className="mt-6">
                        <Heading as={5} className="mb-3 text-xs font-medium text-muted/70 uppercase tracking-wider">{labels.folderStructure}</Heading>
                        <Text variant="small" className="font-mono text-xs leading-relaxed whitespace-pre-line text-muted/80">{project.folderStructure}</Text>
                      </div>
                    )}
                  </div>
                )}

                {/* Challenges & Key Learnings */}
                <div className="max-w-[720px]">
                  <Heading as={3} className="mb-5 text-sm font-medium text-muted/70 uppercase tracking-wider">{labels.challenges}</Heading>
                  <div className="space-y-4">
                    {project.challenges.map((challenge, i) => (
                      <div key={i} className="flex gap-3">
                        <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-[10px] font-medium flex items-center justify-center flex-shrink-0 mt-0.5">{i + 1}</span>
                        <div>
                          <Text variant="small" className="font-medium">{challenge.title}</Text>
                          <Text variant="small" muted className="mt-0.5">{challenge.description}</Text>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="h-px bg-border/30 my-7" />
                  <Heading as={3} className="mb-5 text-sm font-medium text-muted/70 uppercase tracking-wider">{labels.keyLearnings}</Heading>
                  <ol className="space-y-2">
                    {project.keyLearnings.map((learning, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <span className="text-primary font-medium text-xs flex-shrink-0 mt-0.5">{i + 1}.</span>
                        <Text variant="small">{learning}</Text>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Features & Technologies */}
                <div className="max-w-[720px]">
                  <Heading as={3} className="mb-5 text-sm font-medium text-muted/70 uppercase tracking-wider">{labels.features}</Heading>
                  <ul className="space-y-1.5 mb-7">
                    {project.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="w-1 h-1 rounded-full bg-primary/50 mt-2 flex-shrink-0" />
                        <Text variant="small">{feature}</Text>
                      </li>
                    ))}
                  </ul>
                  <Heading as={5} className="mb-3 text-xs font-medium text-muted/70 uppercase tracking-wider">{labels.technologies}</Heading>
                  <div className="flex flex-wrap gap-1.5">
                    {project.technologies.map((tech) => (
                      <Badge key={tech} variant="primary" size="sm">{tech}</Badge>
                    ))}
                  </div>
                </div>

                {/* Screenshots */}
                {project.screenshots.length > 0 && (
                  <div>
                    <Heading as={3} className="mb-4 text-sm font-medium text-muted/70 uppercase tracking-wider">{labels.screenshots}</Heading>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {project.screenshots.map((img, i) => (
                        <div key={i} className="rounded-xl overflow-hidden border border-border">
                          <img src={img} alt={`${project.title} screenshot ${i + 1}`} className="w-full h-auto" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Future Enhancements */}
                {project.futureEnhancements.length > 0 && (
                  <div className="max-w-[720px]">
                    <Heading as={4} className="mb-3 text-sm font-medium text-muted/70 uppercase tracking-wider">{labels.futureEnhancements}</Heading>
                    <div className="flex flex-wrap gap-1.5">
                      {project.futureEnhancements.map((enh, i) => (
                        <Badge key={i} variant="secondary" size="sm" dot>{enh}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Resources: GitHub · Demo · Video · Timeline */}
                <div className="max-w-[720px] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted">
                  {project.githubUrl && (
                    <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-primary hover:text-primary/70 transition-colors">
                      <GitBranch size={11} />{labels.gitHubRepo}
                    </a>
                  )}
                  {project.liveUrl && (
                    <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-primary hover:text-primary/70 transition-colors">
                      <ExternalLink size={11} />{labels.liveDemo}
                    </a>
                  )}
                  {project.demoVideo && (
                    <a href={project.demoVideo} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-primary hover:text-primary/70 transition-colors">
                      <Play size={11} />{labels.demoVideo}
                    </a>
                  )}
                  <span className="inline-flex items-center gap-1.5">
                    <Clock size={11} />{project.timeline}
                  </span>
                </div>

                {/* References */}
                {project.references && project.references.length > 0 && (
                  <div className="max-w-[720px]">
                    <Heading as={5} className="mb-3 text-xs font-medium text-muted/70 uppercase tracking-wider">{labels.references}</Heading>
                    <div className="flex flex-wrap gap-1.5">
                      {project.references.map((ref, i) => (
                        <Badge key={i} variant="secondary" size="sm">{ref}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Back */}
                <div className="max-w-[720px]">
                  <button onClick={onClose} className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-on-surface transition-colors">
                    <span aria-hidden="true">&larr;</span> {labels.back}
                  </button>
                </div>

                {/* Contact */}
                <div className="max-w-[720px] border-t border-border/40 pt-6">
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div>
                      <Heading as={5}>{labels.contactHeading}</Heading>
                      <Text variant="small" muted className="mt-1">
                        {labels.contactText.replace("{name}", contact.name)}
                      </Text>
                    </div>
                    <div className="flex gap-1.5">
                      {contact.github && (
                        <a href={contact.github} target="_blank" rel="noopener noreferrer">
                          <Button variant="outline" size="sm" className="px-3 py-1 text-[10px]" icon={<GitBranch size={11} />}>{labels.gitHub}</Button>
                        </a>
                      )}
                      {contact.linkedin && (
                        <a href={contact.linkedin} target="_blank" rel="noopener noreferrer">
                          <Button variant="outline" size="sm" className="px-3 py-1 text-[10px]" icon={<Globe size={11} />}>{labels.linkedIn}</Button>
                        </a>
                      )}
                      {contact.email && (
                        <a href={`mailto:${contact.email}`}>
                          <Button variant="primary" size="sm" className="px-3 py-1 text-[10px]" icon={<Mail size={11} />}>{labels.emailMe}</Button>
                        </a>
                      )}
                    </div>
                  </div>
                </div>

              </div>
            </Container>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
