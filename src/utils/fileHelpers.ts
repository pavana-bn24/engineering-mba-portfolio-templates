import { maxFileSize, allowedFileTypes } from "../constants";

export function validateFile(file: File): string | null {
  if (file.size > maxFileSize) {
    return `File "${file.name}" exceeds 10MB limit`;
  }
  if (!allowedFileTypes.includes(file.type)) {
    return `File "${file.name}" type is not supported`;
  }
  return null;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function getFileExtension(filename: string): string {
  return filename.split(".").pop()?.toLowerCase() ?? "";
}
