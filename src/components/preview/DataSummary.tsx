import { useState, useCallback } from "react";
import { FileText, ScrollText, FileSpreadsheet, BarChart3, Presentation, Image, Link2, RotateCcw, Check } from "lucide-react";
import { Container, Card, Text, Heading, Button, ConfirmDialog } from "../ui";
import { usePortfolio } from "../../context/PortfolioContext";

const uploadIcons: Record<string, React.ElementType> = {
  resume: FileText,
  certificate: ScrollText,
  "project-doc": FileSpreadsheet,
  report: BarChart3,
  presentation: Presentation,
  image: Image,
};

export function DataSummary() {
  const { workspace, formState, resetWorkspace } = usePortfolio();
  const [showReset, setShowReset] = useState(false);

  const handleReset = useCallback(() => {
    resetWorkspace();
    setShowReset(false);
  }, [resetWorkspace]);

  const sections = [
    { label: "Personal Info", count: formState.personalInfo.name ? 1 : 0 },
    { label: "Education", count: formState.education.length },
    { label: "Skills", count: formState.skills.length },
    { label: "Experience", count: formState.experience.length },
    { label: "Projects / Case Studies", count: formState.projects.length + formState.caseStudies.length },
    { label: "Work Showcase", count: formState.proofOfWork.length },
    { label: "Achievements", count: formState.achievements.length },
  ];

  const uploads = [
    { label: "Resume", count: workspace.files.filter((f) => f.type === "resume").length, iconKey: "resume" },
    { label: "Certificates", count: workspace.files.filter((f) => f.type === "certificate").length, iconKey: "certificate" },
    { label: "Project Docs", count: workspace.files.filter((f) => f.type === "project-doc").length, iconKey: "project-doc" },
    { label: "Reports", count: workspace.files.filter((f) => f.type === "report").length, iconKey: "report" },
    { label: "Presentations", count: workspace.files.filter((f) => f.type === "presentation").length, iconKey: "presentation" },
    { label: "Images", count: workspace.files.filter((f) => f.type === "image").length, iconKey: "image" },
  ];

  const hasData = sections.some((s) => s.count > 0) || workspace.files.length > 0 || workspace.urls.length > 0;

  return (
    <section className="py-16">
      <Container>
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between mb-2">
            <Heading as={2}>Portfolio Preview</Heading>
            {hasData && (
              <Button variant="ghost" size="sm" icon={<RotateCcw size={12} />} onClick={() => setShowReset(true)} aria-label="Reset workspace">
                Reset
              </Button>
            )}
          </div>
          <Text variant="small" muted className="mb-8">Summary of your configured data and uploaded files.</Text>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            {sections.map((s) => (
              <Card key={s.label} variant="surface" padding="sm" className="flex items-center justify-between">
                <Text variant="small" className="font-medium">{s.label}</Text>
                <span className={`text-xs font-medium ${s.count > 0 ? "text-primary" : "text-muted/50"}`}>
                  {s.count > 0 ? `${s.count} configured` : "Empty"}
                </span>
              </Card>
            ))}
          </div>

          <Heading as={5} className="mb-3 text-xs font-medium text-muted/70 uppercase tracking-wider">Uploads</Heading>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {uploads.map((u) => {
              const Icon = uploadIcons[u.iconKey] || FileText;
              return (
                <Card key={u.label} variant="outlined" padding="sm" className="flex items-center gap-2">
                  <Icon size={12} className="text-muted/60" />
                  <Text variant="caption" muted>{u.label}</Text>
                  <span className={`ml-auto text-[10px] font-medium ${u.count > 0 ? "text-primary" : "text-muted/40"}`}>
                    {u.count > 0 ? `${u.count} ✓` : "—"}
                  </span>
                </Card>
              );
            })}
          </div>

          {workspace.urls.length > 0 && (
            <div className="mt-4">
              <Heading as={5} className="mb-2 text-xs font-medium text-muted/70 uppercase tracking-wider">Connected</Heading>
              <div className="flex flex-wrap gap-2">
                {workspace.urls.map((u) => (
                  <Card key={u.id} variant="outlined" padding="sm" className="flex items-center gap-2">
                    <Link2 size={10} className="text-primary" />
                    <Text variant="caption" muted>{u.label}</Text>
                    <Check size={10} className="text-primary" />
                  </Card>
                ))}
              </div>
            </div>
          )}

          <ConfirmDialog
            isOpen={showReset}
            title="Reset Workspace"
            message="This will clear all uploaded files, connected URLs, and form data. This action cannot be undone."
            confirmLabel="Reset Everything"
            cancelLabel="Cancel"
            variant="danger"
            onConfirm={handleReset}
            onCancel={() => setShowReset(false)}
          />
        </div>
      </Container>
    </section>
  );
}
