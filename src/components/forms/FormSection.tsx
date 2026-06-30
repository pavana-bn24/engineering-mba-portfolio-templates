import type { ReactNode } from "react";
import { Card, Heading } from "../ui";

interface FormSectionProps {
  title: string;
  description?: string;
  children: ReactNode;
}

export function FormSection({ title, description, children }: FormSectionProps) {
  return (
    <Card variant="surface" padding="md" className="mb-6">
      <Heading as={5} className="mb-1 text-sm font-medium">{title}</Heading>
      {description && <p className="text-xs text-muted mb-4">{description}</p>}
      {!description && <div className="h-2" />}
      <div className="space-y-4">
        {children}
      </div>
    </Card>
  );
}
