export type MediaListItem = {
  id: string; filename: string; originalName: string | null; url: string;
  mediaType: "IMAGE" | "VIDEO" | "OTHER"; storageProvider: "LOCAL" | "S3" | "R2";
  mimeType: string | null; fileSize: number | null; width: number | null; height: number | null;
  altText: string | null; caption: string | null; createdAt: string;
};
