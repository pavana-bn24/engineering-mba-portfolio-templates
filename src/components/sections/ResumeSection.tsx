import { motion } from "framer-motion";
import { FileText, Download, Eye } from "lucide-react";
import { SectionTitle, Container, Card, Button, Text } from "../ui";
import { staggerContainer, staggerItem } from "../../animations";
import { useScrollReveal } from "../../hooks";
import type { ResumeInfo } from "../../types";

interface ResumeSectionProps {
  resume: ResumeInfo;
  labels: { title: string; subtitle: string; heading: string; description: string; download: string; viewOnline: string };
}

export function ResumeSection({ resume, labels }: ResumeSectionProps) {
  const { ref, isVisible } = useScrollReveal();

  return (
    <section className="py-28 bg-white/[0.015]">
      <Container>
        <SectionTitle title={labels.title} subtitle={labels.subtitle} align="center" />

        <motion.div
          ref={ref}
          variants={staggerContainer}
          initial="hidden"
          animate={isVisible ? "visible" : "hidden"}
          className="max-w-lg mx-auto"
        >
          <motion.div variants={staggerItem}>
            <Card variant="surface" padding="md" className="text-center">
              <div className="flex flex-col items-center gap-5">
                <div className="w-12 h-12 rounded-lg bg-primary/[0.06] flex items-center justify-center">
                  <FileText className="w-5 h-5 text-primary" />
                </div>

                <div>
                  <Text variant="lead" className="font-semibold">{labels.heading}</Text>
                  <Text variant="small" muted className="mt-1 leading-relaxed">
                    {labels.description}
                  </Text>
                </div>

                {resume.preview && (
                  <div className="w-full aspect-[8.5/11] rounded-lg border border-border bg-white/[0.01] overflow-hidden">
                    <iframe
                      src={resume.preview}
                      title="Resume preview"
                      className="w-full h-full"
                      loading="lazy"
                      sandbox="allow-scripts allow-same-origin"
                    />
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-center gap-3">
                  <Button
                    variant="primary"
                    size="sm"
                    icon={<Download size={13} />}
                    onClick={() => window.open(resume.url, "_blank", "noopener,noreferrer")}
                  >
                    {labels.download}
                  </Button>
                  {resume.preview && (
                    <Button
                      variant="secondary"
                      size="sm"
                      icon={<Eye size={13} />}
                      onClick={() => window.open(resume.url, "_blank", "noopener,noreferrer")}
                    >
                      {labels.viewOnline}
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          </motion.div>
        </motion.div>
      </Container>
    </section>
  );
}
