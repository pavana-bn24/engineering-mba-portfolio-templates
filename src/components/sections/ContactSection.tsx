import { motion } from "framer-motion";
import { ExternalLink, GitBranch, Mail, MapPin } from "lucide-react";
import { SectionTitle, Container, Card, Text } from "../ui";
import { staggerContainer, staggerItem } from "../../animations";
import { useScrollReveal } from "../../hooks";
import type { PersonalInfo } from "../../types";

interface ContactSectionProps {
  personalInfo: PersonalInfo;
  labels: { title: string; subtitle: string; linkedin: string; github: string; email: string; location: string; closing: string };
}

export function ContactSection({ personalInfo, labels }: ContactSectionProps) {
  const { ref, isVisible } = useScrollReveal();
  const contactEmail = personalInfo.email;
  const linkedinUrl = personalInfo.socialLinks.find(l => l.platform === "LinkedIn")?.url;
  const githubUrl = personalInfo.socialLinks.find(l => l.platform === "GitHub")?.url;

  const contactItems = [
    { icon: ExternalLink, label: labels.linkedin, value: linkedinUrl ? linkedinUrl.replace(/^https?:\/\//, "") : "Not set", href: linkedinUrl, isExternal: true },
    { icon: GitBranch, label: labels.github, value: githubUrl ? githubUrl.replace(/^https?:\/\//, "") : "Not set", href: githubUrl, isExternal: true },
    { icon: Mail, label: labels.email, value: contactEmail, href: `mailto:${contactEmail}`, isExternal: false },
    { icon: MapPin, label: labels.location, value: personalInfo.location, href: null, isExternal: false },
  ];

  return (
    <section id="contact" className="py-28">
      <Container>
        <SectionTitle title={labels.title} subtitle={labels.subtitle} align="center" />

        <motion.div
          ref={ref}
          variants={staggerContainer}
          initial="hidden"
          animate={isVisible ? "visible" : "hidden"}
          className="max-w-lg mx-auto"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {contactItems.map((item) => {
              const Icon = item.icon;
              const isClickable = !!item.href;

              const content = (
                <Card variant="surface" padding="md" hover={isClickable} className={`group h-full ${!isClickable ? "cursor-default" : ""}`}>
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-lg bg-primary/[0.06] flex items-center justify-center group-hover:bg-primary/[0.1] transition-colors">
                      <Icon className="w-3.5 h-3.5 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <Text variant="caption" muted>{item.label}</Text>
                      <Text variant="small" className="font-medium truncate">{item.value}</Text>
                    </div>
                  </div>
                </Card>
              );

              if (isClickable) {
                return (
                  <motion.div key={item.label} variants={staggerItem}>
                    <a href={item.href} target={item.isExternal ? "_blank" : undefined} rel={item.isExternal ? "noopener noreferrer" : undefined} className="block focus-visible:outline-none">
                      <div className="focus-visible:ring-2 focus-visible:ring-primary/30 rounded-xl">
                        {content}
                      </div>
                    </a>
                  </motion.div>
                );
              }

              return (
                <motion.div key={item.label} variants={staggerItem}>
                  {content}
                </motion.div>
              );
            })}
          </div>

          <motion.div variants={staggerItem} className="text-center mt-8">
            <Text variant="small" muted>
              {labels.closing}
            </Text>
          </motion.div>
        </motion.div>
      </Container>
    </section>
  );
}
