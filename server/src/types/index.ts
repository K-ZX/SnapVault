import { Types } from 'mongoose';

export interface IMedia {
  _id: Types.ObjectId;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  dimensions: { width: number; height: number };
  gridfsFileId: Types.ObjectId;
  thumbnailFileId: Types.ObjectId;
  userId: Types.ObjectId;
  albumId?: Types.ObjectId;
  tags: string[];
  metadata: {
    exif?: Record<string, unknown>;
    blurhash?: string;
  };
  createdAt: Date;
}

export interface IAlbum {
  _id: Types.ObjectId;
  name: string;
  description?: string;
  coverMediaId?: Types.ObjectId;
  userId: Types.ObjectId;
  mediaCount: number;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}
