import { motion, AnimatePresence } from "framer-motion";
import { X, ExternalLink, FileText, BookOpen, Clock, Globe, Mail } from "lucide-react";
import { Container, Badge, Button, Text, Heading } from "../ui";
import type { CaseStudy } from "../../types";

interface CaseStudyDetailProps {
  caseStudy: CaseStudy | null;
  isOpen: boolean;
  onClose: () => void;
  contact: {
    linkedin?: string;
    email?: string;
    name: string;
  };
  labels: { executiveSummary: string; businessProblem: string; objectives: string; frameworkUsed: string; swotAnalysis: string; pestleAnalysis: string; portersFiveForces: string; competitorAnalysis: string; marketResearch: string; financialAnalysis: string; riskAssessment: string; recommendations: string; outcome: string; supportingDocs: string; timeline: string; keyLearnings: string; references: string; presentation: string; pdfReport: string; linkedIn: string; emailMe: string; contactHeading: string; contactText: string; document: string; home: string; featuredWork: string; back: string };
}

export function CaseStudyDetail({ caseStudy, isOpen, onClose, contact, labels }: CaseStudyDetailProps) {
  if (!caseStudy) return null;

  const analysisItems = [
    { label: labels.swotAnalysis, value: caseStudy.swotAnalysis },
    { label: labels.pestleAnalysis, value: caseStudy.pestleAnalysis },
    { label: labels.portersFiveForces, value: caseStudy.portersFiveForces },
    { label: labels.competitorAnalysis, value: caseStudy.competitorAnalysis },
    { label: labels.marketResearch, value: caseStudy.marketResearch },
    { label: labels.financialAnalysis, value: caseStudy.financialAnalysis },
    { label: labels.riskAssessment, value: caseStudy.riskAssessment },
  ].filter((a) => a.value);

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
          aria-label={`Case study details: ${caseStudy?.title || ""}`}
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
                <span className="text-on-surface/50">{caseStudy.title}</span>
              </nav>

              <div className="flex flex-col gap-14">

                {/* Cover Banner */}
                <div className="w-full aspect-video rounded-xl bg-gradient-to-br from-primary/10 via-surface to-primary/5 border border-border flex items-center justify-center overflow-hidden">
                  {caseStudy.coverImage ? (
                    <img src={caseStudy.coverImage} alt={caseStudy.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-center p-12">
                      <BookOpen className="w-14 h-14 text-primary/30 mx-auto mb-4" />
                      <Heading as={3}>{caseStudy.title}</Heading>
                    </div>
                  )}
                </div>

                {/* Title + Meta + Actions */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <div className="max-w-2xl">
                    <Heading as={1} className="text-2xl md:text-3xl lg:text-4xl font-medium leading-[1.25]">{caseStudy.title}</Heading>
                    <div className="flex flex-wrap gap-x-2 gap-y-1 mt-3 text-[11px] text-muted/60">
                      <span className="text-primary/70 font-medium">{caseStudy.company}</span>
                      <span className="text-muted/20">/</span>
                      <span>{caseStudy.industry}</span>
                      <span className="text-muted/20">/</span>
                      <span className="flex items-center gap-1"><Clock className="w-2.5 h-2.5" />{caseStudy.duration}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    {caseStudy.presentationLink && (
                      <a href={caseStudy.presentationLink} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="sm" className="px-3 py-1 text-[10px]" icon={<ExternalLink size={11} />}>{labels.presentation}</Button>
                      </a>
                    )}
                    {caseStudy.pdfLink && (
                      <a href={caseStudy.pdfLink} target="_blank" rel="noopener noreferrer">
                        <Button variant="primary" size="sm" className="px-3 py-1 text-[10px]" icon={<FileText size={11} />}>{labels.pdfReport}</Button>
                      </a>
                    )}
                  </div>
                </div>

                {/* Executive Summary · Business Problem · Objectives */}
                <div className="max-w-[720px]">
                  <div className="mb-7">
                    <Heading as={4} className="mb-3 text-sm font-medium text-muted/70 uppercase tracking-wider">{labels.executiveSummary}</Heading>
                    <Text variant="lead">{caseStudy.executiveSummary}</Text>
                  </div>
                  <div className="h-px bg-border/30 my-7" />
                  <div className="mb-7">
                    <Heading as={4} className="mb-3 text-sm font-medium text-muted/70 uppercase tracking-wider">{labels.businessProblem}</Heading>
                    <Text>{caseStudy.businessProblem}</Text>
                  </div>
                  <div className="h-px bg-border/30 my-7" />
                  <div>
                    <Heading as={4} className="mb-3 text-sm font-medium text-muted/70 uppercase tracking-wider">{labels.objectives}</Heading>
                    <div className="space-y-2">
                      {caseStudy.objectives.map((obj, i) => (
                        <div key={i} className="flex items-start gap-2.5 pl-3 border-l border-primary/15 py-0.5">
                          <span className="w-1 h-1 rounded-full bg-primary/30 mt-2 flex-shrink-0" />
                          <Text variant="small">{obj}</Text>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Framework Used */}
                {caseStudy.frameworkUsed && (
                  <div className="max-w-[720px]">
                    <Heading as={4} className="mb-3 text-sm font-medium text-muted/70 uppercase tracking-wider">{labels.frameworkUsed}</Heading>
                    <Text variant="small">{caseStudy.frameworkUsed}</Text>
                  </div>
                )}

                {/* Analysis */}
                {analysisItems.length > 0 && (
                  <div className="max-w-[720px] space-y-6">
                    <Heading as={3} className="mb-4 text-sm font-medium text-muted/70 uppercase tracking-wider">Analysis</Heading>
                    {analysisItems.map((item) => (
                      <div key={item.label}>
                        <Heading as={5} className="mb-2 text-xs font-medium text-muted/60 uppercase tracking-wider">{item.label}</Heading>
                        <Text variant="small">{item.value}</Text>
                      </div>
                    ))}
                  </div>
                )}

                {/* Recommendations & Outcome */}
                <div className="max-w-[720px]">
                  <Heading as={3} className="mb-5 text-sm font-medium text-muted/70 uppercase tracking-wider">{labels.recommendations}</Heading>
                  <ol className="space-y-3 mb-7">
                    {caseStudy.recommendations.map((rec, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-[10px] font-medium flex items-center justify-center flex-shrink-0 mt-0.5">{i + 1}</span>
                        <Text variant="small">{rec}</Text>
                      </li>
                    ))}
                  </ol>
                  <div className="h-px bg-border/30 my-7" />
                  <Heading as={3} className="mb-4 text-sm font-medium text-muted/70 uppercase tracking-wider">{labels.outcome}</Heading>
                  <Text>{caseStudy.outcome}</Text>
                </div>

                {/* Supporting Documents */}
                {caseStudy.supportingDocs && caseStudy.supportingDocs.length > 0 && (
                  <div className="max-w-[720px]">
                    <Heading as={4} className="mb-3 text-sm font-medium text-muted/70 uppercase tracking-wider">{labels.supportingDocs}</Heading>
                    <div className="flex flex-wrap gap-2">
                      {caseStudy.supportingDocs.map((doc, i) => (
                        <a key={i} href={doc} target="_blank" rel="noopener noreferrer">
                          <Button variant="secondary" size="sm" className="px-3 py-1 text-[10px]" icon={<FileText size={11} />}>{labels.document} {i + 1}</Button>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Timeline & Key Learnings */}
                <div className="max-w-[720px]">
                  <Heading as={4} className="mb-3 text-sm font-medium text-muted/70 uppercase tracking-wider">{labels.timeline}</Heading>
                  <Text variant="small" className="mb-7">{caseStudy.timeline}</Text>
                  <div className="h-px bg-border/30 my-7" />
                  <Heading as={3} className="mb-5 text-sm font-medium text-muted/70 uppercase tracking-wider">{labels.keyLearnings}</Heading>
                  <ol className="space-y-2">
                    {caseStudy.keyLearnings.map((learning, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <span className="text-primary font-medium text-xs flex-shrink-0 mt-0.5">{i + 1}.</span>
                        <Text variant="small">{learning}</Text>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* References */}
                {caseStudy.references && caseStudy.references.length > 0 && (
                  <div className="max-w-[720px]">
                    <Heading as={5} className="mb-3 text-xs font-medium text-muted/70 uppercase tracking-wider">{labels.references}</Heading>
                    <div className="flex flex-wrap gap-1.5">
                      {caseStudy.references.map((ref, i) => (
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
