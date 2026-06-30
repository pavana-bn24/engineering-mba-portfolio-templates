import { useState } from "react";
import { Palette, SlidersHorizontal, X } from "lucide-react";
import { usePortfolio } from "../../context/PortfolioContext";
import type { BorderRadius, CardDensity, SectionSpacing } from "../../types";

const radiusOptions: { value: BorderRadius; label: string }[] = [
  { value: "sm", label: "Small" },
  { value: "md", label: "Medium" },
  { value: "lg", label: "Large" },
];

const densityOptions: { value: CardDensity; label: string }[] = [
  { value: "comfortable", label: "Comfortable" },
  { value: "compact", label: "Compact" },
];

const spacingOptions: { value: SectionSpacing; label: string }[] = [
  { value: "normal", label: "Normal" },
  { value: "spacious", label: "Spacious" },
];

const presetColors = [
  "#22b865", "#3b82f6", "#8b5cf6", "#ec4899", "#f59e0b", "#ef4444", "#06b6d4", "#84cc16",
];

export function CustomizationPanel() {
  const { customization, updateCustomization } = usePortfolio();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 z-modal w-10 h-10 rounded-full bg-surface border border-border shadow-lg flex items-center justify-center text-muted hover:text-on-surface hover:border-border-hover transition-all"
        aria-label="Customize template"
        title="Customize"
      >
        <Palette size={16} />
      </button>

      {open && (
        <div className="fixed bottom-20 right-6 z-modal w-72 bg-surface border border-border rounded-xl shadow-xl p-5 max-h-[70vh] overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <SlidersHorizontal size={13} className="text-muted" />
              <span className="text-xs font-semibold text-on-surface">Customize</span>
            </div>
            <button onClick={() => setOpen(false)} className="p-1 rounded text-muted/40 hover:text-muted transition-colors" aria-label="Close customization panel">
              <X size={13} />
            </button>
          </div>

          {/* Accent Color */}
          <div className="mb-4">
            <label className="block text-[10px] font-medium text-muted uppercase tracking-wider mb-2">Accent Color</label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {presetColors.map((c) => (
                <button
                  key={c}
                  onClick={() => updateCustomization({ accentColor: c })}
                  className={`w-6 h-6 rounded-full border-2 transition-all ${customization.accentColor === c ? "border-on-surface scale-110" : "border-transparent"}`}
                  style={{ backgroundColor: c }}
                  aria-label={`Set accent color ${c}`}
                  aria-pressed={customization.accentColor === c}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={customization.accentColor}
                onChange={(e) => updateCustomization({ accentColor: e.target.value })}
                className="w-8 h-8 rounded cursor-pointer border border-border bg-transparent"
                aria-label="Custom accent color"
              />
              <span className="text-[10px] text-muted font-mono">{customization.accentColor}</span>
            </div>
          </div>

          {/* Border Radius */}
          <div className="mb-4">
            <label className="block text-[10px] font-medium text-muted uppercase tracking-wider mb-2">Border Radius</label>
            <div className="flex gap-1">
              {radiusOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => updateCustomization({ borderRadius: opt.value })}
                  className={`flex-1 px-2 py-1.5 rounded text-[10px] font-medium transition-all ${customization.borderRadius === opt.value ? "bg-primary/10 text-primary border border-primary/20" : "bg-white/[0.03] text-muted border border-border hover:border-border-hover"}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Card Density */}
          <div className="mb-4">
            <label className="block text-[10px] font-medium text-muted uppercase tracking-wider mb-2">Card Density</label>
            <div className="flex gap-1">
              {densityOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => updateCustomization({ cardDensity: opt.value })}
                  className={`flex-1 px-2 py-1.5 rounded text-[10px] font-medium transition-all ${customization.cardDensity === opt.value ? "bg-primary/10 text-primary border border-primary/20" : "bg-white/[0.03] text-muted border border-border hover:border-border-hover"}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Section Spacing */}
          <div>
            <label className="block text-[10px] font-medium text-muted uppercase tracking-wider mb-2">Section Spacing</label>
            <div className="flex gap-1">
              {spacingOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => updateCustomization({ sectionSpacing: opt.value })}
                  className={`flex-1 px-2 py-1.5 rounded text-[10px] font-medium transition-all ${customization.sectionSpacing === opt.value ? "bg-primary/10 text-primary border border-primary/20" : "bg-white/[0.03] text-muted border border-border hover:border-border-hover"}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
