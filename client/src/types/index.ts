export interface Media {
  _id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  dimensions: { width: number; height: number };
  gridfsFileId: string;
  thumbnailFileId: string;
  userId: string;
  albumId?: string;
  tags: string[];
  metadata: { exif?: Record<string, unknown>; blurhash?: string };
  createdAt: string;
}

export interface Album {
  _id: string;
  name: string;
  description?: string;
  coverMediaId?: string;
  userId: string;
  mediaCount: number;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedMedia {
  items: Media[];
  total: number;
  page: number;
  pages: number;
}

export type UploadStatus = 'pending' | 'uploading' | 'done' | 'error';

export interface UploadFile {
  id: string;
  file: File;
  status: UploadStatus;
  progress: number;
  error?: string;
  result?: Media;
}
