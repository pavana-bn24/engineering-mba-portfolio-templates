import { Eye, EyeOff, ChevronUp, ChevronDown, ChevronRight, ChevronDown as ChevronDownIcon } from "lucide-react";
import type { SectionConfig, SectionId } from "../../types";

interface SectionManagementControlsProps {
  section: SectionConfig;
  isFirst: boolean;
  isLast: boolean;
  onToggleVisibility: (id: SectionId) => void;
  onToggleCollapse: (id: SectionId) => void;
  onMoveUp: (id: SectionId) => void;
  onMoveDown: (id: SectionId) => void;
}

export function SectionManagementControls({
  section,
  isFirst,
  isLast,
  onToggleVisibility,
  onToggleCollapse,
  onMoveUp,
  onMoveDown,
}: SectionManagementControlsProps) {
  return (
    <div className="flex items-center gap-0.5 opacity-0 group-hover/section:opacity-100 transition-opacity duration-200" role="group" aria-label={`${section.label} controls`}>
      <button
        onClick={() => onToggleCollapse(section.id)}
        className="p-1 rounded text-muted/40 hover:text-muted hover:bg-white/[0.03] transition-colors"
        aria-label={section.collapsed ? `Expand ${section.label}` : `Collapse ${section.label}`}
        title={section.collapsed ? "Expand" : "Collapse"}
      >
        {section.collapsed ? <ChevronRight size={12} /> : <ChevronDownIcon size={12} />}
      </button>
      <button
        onClick={() => onToggleVisibility(section.id)}
        className="p-1 rounded text-muted/40 hover:text-muted hover:bg-white/[0.03] transition-colors"
        aria-label={section.visible ? `Hide ${section.label}` : `Show ${section.label}`}
        title={section.visible ? "Visible" : "Hidden"}
      >
        {section.visible ? <Eye size={12} /> : <EyeOff size={12} />}
      </button>
      <button
        onClick={() => onMoveUp(section.id)}
        disabled={isFirst}
        className="p-1 rounded text-muted/40 hover:text-muted hover:bg-white/[0.03] transition-colors disabled:opacity-20 disabled:cursor-not-allowed"
        aria-label={`Move ${section.label} up`}
        title="Move up"
      >
        <ChevronUp size={12} />
      </button>
      <button
        onClick={() => onMoveDown(section.id)}
        disabled={isLast}
        className="p-1 rounded text-muted/40 hover:text-muted hover:bg-white/[0.03] transition-colors disabled:opacity-20 disabled:cursor-not-allowed"
        aria-label={`Move ${section.label} down`}
        title="Move down"
      >
        <ChevronDown size={12} />
      </button>
    </div>
  );
}
