import { useRef, useState, useCallback, type ChangeEvent, type DragEvent } from "react";
import { Upload, Link2, X, FileText, GitBranch, ExternalLink, AlertCircle, UploadCloud } from "lucide-react";
import { Container, Card, Button, Text, Heading } from "../ui";
import { usePortfolio } from "../../context/PortfolioContext";

const MAX_FILE_SIZE_MB = 10;

const fileTypes = [
  { key: "resume", label: "Resume (PDF/DOCX)", accept: ".pdf,.docx,.doc", maxSize: MAX_FILE_SIZE_MB, icon: FileText },
  { key: "certificate", label: "Certificates", accept: ".pdf,.png,.jpg,.jpeg", maxSize: MAX_FILE_SIZE_MB, icon: FileText },
  { key: "project-doc", label: "Project Documents", accept: ".pdf,.docx,.md,.txt", maxSize: MAX_FILE_SIZE_MB, icon: FileText },
  { key: "report", label: "Reports", accept: ".pdf,.docx", maxSize: MAX_FILE_SIZE_MB, icon: FileText },
  { key: "presentation", label: "Presentations", accept: ".pdf,.pptx", maxSize: MAX_FILE_SIZE_MB, icon: FileText },
  { key: "image", label: "Images", accept: "image/*", maxSize: MAX_FILE_SIZE_MB, icon: FileText },
] as const;

function getAcceptedExtensionsString(): string {
  return fileTypes.flatMap((ft) => ft.accept.split(",")).join(",");
}

interface UploadError {
  type: "size" | "extension" | "generic";
  fileName: string;
  message: string;
}

export function UploadWorkspace() {
  const { workspace, addFile, removeFile, addUrl, removeUrl } = usePortfolio();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [errors, setErrors] = useState<UploadError[]>([]);
  const [urlInput, setUrlInput] = useState<{ type: "github" | "linkedin"; value: string } | null>(null);
  const [urlError, setUrlError] = useState<string | null>(null);
  const [activeDropZone, setActiveDropZone] = useState<string | null>(null);

  const addError = useCallback((err: UploadError) => {
    setErrors((prev) => [...prev, err]);
    setTimeout(() => setErrors((prev) => prev.filter((e) => e !== err)), 5000);
  }, []);

  const validateAndAddFile = useCallback((file: File, typeKey: string) => {
    const fileType = fileTypes.find((ft) => ft.key === typeKey);
    if (!fileType) return;

    const ext = "." + file.name.split(".").pop()?.toLowerCase();
    const acceptedExts = fileType.accept.split(",").map((a) => a.trim().toLowerCase());

    const isAllowedExtension = acceptedExts.some((a) => {
      if (a === "image/*") return file.type.startsWith("image/");
      return a === ext;
    });

    if (!isAllowedExtension) {
      addError({ type: "extension", fileName: file.name, message: `"${file.name}" has an unsupported format. Accepted: ${fileType.accept}` });
      return;
    }

    if (file.size > fileType.maxSize * 1024 * 1024) {
      addError({ type: "size", fileName: file.name, message: `"${file.name}" exceeds ${fileType.maxSize}MB (${(file.size / 1024 / 1024).toFixed(1)}MB)` });
      return;
    }

    addFile({ id: "", name: file.name, type: typeKey as any, file, uploadedAt: Date.now() });
  }, [addFile, addError]);

  const handleFileSelect = (type: string) => {
    setActiveDropZone(type);
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !activeDropZone) return;
    Array.from(files).forEach((file) => validateAndAddFile(file, activeDropZone));
    e.target.value = "";
    setActiveDropZone(null);
  };

  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
  }, []);

  const handleDrop = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);

    const files = Array.from(e.dataTransfer.files);
    if (files.length === 0) return;

    /* If no specific type is targeted, try to auto-detect by extension */
    if (!activeDropZone) {
      for (const file of files) {
        const ext = "." + file.name.split(".").pop()?.toLowerCase();
        const matchedType = fileTypes.find((ft) => {
          const acceptedExts = ft.accept.split(",").map((a) => a.trim().toLowerCase());
          return acceptedExts.some((a) => a === ext || (a === "image/*" && file.type.startsWith("image/")));
        });
        if (matchedType) {
          validateAndAddFile(file, matchedType.key);
        } else {
          addError({ type: "extension", fileName: file.name, message: `"${file.name}" doesn't match any accepted file type.` });
        }
      }
      return;
    }

    files.forEach((file) => validateAndAddFile(file, activeDropZone));
    setActiveDropZone(null);
  }, [activeDropZone, validateAndAddFile, addError]);

  const handleUrlSubmit = () => {
    setUrlInput({ type: "github", value: "" });
  };

  const confirmUrl = () => {
    if (!urlInput) return;
    const { type, value } = urlInput;
    if (!value.trim()) { setUrlError("URL cannot be empty"); return; }

    let normalized = value.trim();
    if (!normalized.startsWith("http://") && !normalized.startsWith("https://")) {
      normalized = "https://" + normalized;
    }

    try {
      new URL(normalized);
    } catch {
      setUrlError("Please enter a valid URL");
      return;
    }

    const domain = type === "github" ? "github.com" : "linkedin.com";
    if (!normalized.includes(domain)) {
      setUrlError(`URL must be a ${type === "github" ? "GitHub" : "LinkedIn"} URL`);
      return;
    }

    const existing = workspace.urls.find((u) => u.type === type);
    if (existing) removeUrl(existing.id);
    addUrl({ id: "", label: type === "github" ? "GitHub" : "LinkedIn", url: normalized, type });
    setUrlInput(null);
    setUrlError(null);
  };

  const getUrlForType = (type: string) => workspace.urls.find((u) => u.type === type);
  const dismissError = (index: number) => setErrors((prev) => prev.filter((_, i) => i !== index));

  return (
    <section className="py-16">
      <Container>
        <div className="max-w-3xl mx-auto">
          <Heading as={2} className="mb-2">Upload Workspace</Heading>
          <Text variant="small" muted className="mb-8">Drag & drop files or click to upload. Files are stored in your browser session only.</Text>

          {/* Error Toast Area */}
          {errors.length > 0 && (
            <div className="mb-6 space-y-2" role="alert" aria-live="polite">
              {errors.map((err, i) => (
                <div key={i} className="flex items-start gap-2.5 bg-error/10 border border-error/20 rounded-lg px-3.5 py-2.5 text-xs text-error">
                  <AlertCircle size={14} className="mt-0.5 flex-shrink-0" />
                  <span className="flex-1">{err.message}</span>
                  <button onClick={() => dismissError(i)} className="text-error/60 hover:text-error transition-colors flex-shrink-0" aria-label="Dismiss error">
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Connected URLs */}
          <Card variant="surface" padding="md" className="mb-6">
            <Heading as={5} className="mb-4 text-xs font-medium text-muted/70 uppercase tracking-wider">Connected Accounts</Heading>
            <div className="flex flex-wrap gap-3">
              <button onClick={handleUrlSubmit} className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-xs font-medium transition-all ${getUrlForType("github") ? "bg-primary/[0.06] border-primary/20 text-primary" : "border-border text-muted hover:text-on-surface hover:border-border-hover"}`}>
                <GitBranch size={14} />
                {getUrlForType("github") ? "GitHub Connected" : "Connect GitHub"}
              </button>
              <button onClick={() => setUrlInput({ type: "linkedin", value: "" })} className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-xs font-medium transition-all ${getUrlForType("linkedin") ? "bg-primary/[0.06] border-primary/20 text-primary" : "border-border text-muted hover:text-on-surface hover:border-border-hover"}`}>
                <ExternalLink size={14} />
                {getUrlForType("linkedin") ? "LinkedIn Connected" : "Connect LinkedIn"}
              </button>
            </div>
            {urlInput && (
              <div className="mt-3 flex items-center gap-2">
                <input
                  autoFocus
                  type="url"
                  value={urlInput.value}
                  onChange={(e) => { setUrlInput({ ...urlInput, value: e.target.value }); setUrlError(null); }}
                  onKeyDown={(e) => { if (e.key === "Enter") confirmUrl(); if (e.key === "Escape") { setUrlInput(null); setUrlError(null); } }}
                  placeholder={`Enter ${urlInput.type === "github" ? "GitHub" : "LinkedIn"} URL...`}
                  className="flex-1 bg-white/[0.04] border border-border rounded-lg px-3 py-1.5 text-xs text-on-surface placeholder:text-muted/50 focus:outline-none focus:border-border-primary"
                  aria-label={`${urlInput.type === "github" ? "GitHub" : "LinkedIn"} URL input`}
                />
                <button onClick={confirmUrl} className="px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs font-medium hover:bg-primary/20 transition-colors">Connect</button>
                <button onClick={() => { setUrlInput(null); setUrlError(null); }} className="px-3 py-1.5 rounded-lg text-muted text-xs hover:text-on-surface transition-colors">Cancel</button>
              </div>
            )}
            {urlError && <p className="mt-1.5 text-xs text-error">{urlError}</p>}
            {workspace.urls.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {workspace.urls.map((u) => (
                  <span key={u.id} className="inline-flex items-center gap-1.5 text-[11px] text-muted bg-white/[0.03] px-2 py-1 rounded">
                    <Link2 size={10} />
                    {u.url}
                    <button onClick={() => removeUrl(u.id)} className="text-muted hover:text-error transition-colors ml-1">
                      <X size={10} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </Card>

          {/* Drag-drop zone indicator */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`mb-4 rounded-xl border-2 border-dashed p-6 text-center transition-all duration-200 ${dragOver ? "border-primary bg-primary/[0.03] scale-[1.01]" : "border-border hover:border-border-hover"}`}
            role="region"
            aria-label="Drag and drop files here"
          >
            <UploadCloud size={28} className={`mx-auto mb-2 transition-colors ${dragOver ? "text-primary" : "text-muted/40"}`} />
            <Text variant="small" muted className="text-xs">
              {dragOver ? "Drop files here" : "Drag & drop files onto any category below, or click to browse"}
            </Text>
            <Text variant="caption" muted className="text-[10px] mt-1">
              Max {MAX_FILE_SIZE_MB}MB per file
            </Text>
          </div>

          {/* File Uploads */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {fileTypes.map((ft) => {
              const uploaded = workspace.files.filter((f) => f.type === ft.key);
              const Icon = ft.icon;
              return (
                <Card key={ft.key} variant="surface" padding="md" className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-primary/[0.06] flex items-center justify-center">
                        <Icon className="w-3.5 h-3.5 text-primary" />
                      </div>
                      <div>
                        <Text variant="small" className="font-medium">{ft.label}</Text>
                        <Text variant="caption" muted className="text-[10px]">max {ft.maxSize}MB</Text>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" icon={<Upload size={12} />} iconOnly onClick={() => handleFileSelect(ft.key)} aria-label={`Upload ${ft.label}`} />
                    </div>
                  </div>
                  {/* Drop zone for this category */}
                  <div
                    onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
                    onDrop={(e) => { e.preventDefault(); e.stopPropagation(); const files = Array.from(e.dataTransfer.files); files.forEach((f) => validateAndAddFile(f, ft.key)); }}
                    className="border border-dashed border-border/50 rounded-lg p-2 text-center"
                  >
                    <Text variant="caption" muted className="text-[10px]">Drop here</Text>
                  </div>
                  {uploaded.length > 0 && (
                    <div className="flex flex-col gap-1.5">
                      {uploaded.map((f) => (
                        <div key={f.id} className="flex items-center justify-between gap-2 text-[11px] text-muted bg-white/[0.02] px-2.5 py-1.5 rounded-lg">
                          <span className="truncate">{f.name}</span>
                          <button onClick={() => removeFile(f.id)} className="text-muted hover:text-error transition-colors flex-shrink-0">
                            <X size={10} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>

          <input ref={fileInputRef} type="file" multiple className="hidden" accept={getAcceptedExtensionsString()} onChange={handleFileChange} />

          {/* Summary */}
          <Card variant="outlined" padding="sm" className="mt-6">
            <Text variant="small" muted>
              {workspace.files.length > 0 || workspace.urls.length > 0
                ? `${workspace.files.length} file${workspace.files.length !== 1 ? "s" : ""} uploaded · ${workspace.urls.length} URL${workspace.urls.length !== 1 ? "s" : ""} connected`
                : "No files or connections yet"}
            </Text>
          </Card>
        </div>
      </Container>
    </section>
  );
}
