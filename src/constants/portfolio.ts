interface DomainInfo {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
}

export const domainInfo: Record<string, DomainInfo> = {
  engineering: {
    id: "engineering",
    title: "Engineering",
    description: "Showcase projects, code, architecture, and technical proof of work",
    icon: "Code2",
    color: "#27c46a",
  },
  mba: {
    id: "mba",
    title: "MBA",
    description: "Showcase case studies, frameworks, research, and business proof of work",
    icon: "Briefcase",
    color: "#4a8bd4",
  },
  future: {
    id: "future",
    title: "More Coming Soon",
    description: "Additional domains will be supported in future updates",
    icon: "Sparkles",
    color: "#777e7b",
  },
};

export const maxFileSize = 10 * 1024 * 1024;
export const allowedFileTypes = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
  "application/zip",
];
