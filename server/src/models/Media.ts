import mongoose, { Schema, Document } from 'mongoose';

export interface IMediaDoc extends Document {
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  dimensions: { width: number; height: number };
  gridfsFileId: mongoose.Types.ObjectId;
  thumbnailFileId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  albumId?: mongoose.Types.ObjectId;
  tags: string[];
  metadata: {
    exif?: Record<string, unknown>;
    blurhash?: string;
  };
  createdAt: Date;
}

const MediaSchema = new Schema<IMediaDoc>(
  {
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    dimensions: {
      width: { type: Number, required: true },
      height: { type: Number, required: true },
    },
    gridfsFileId: { type: Schema.Types.ObjectId, required: true },
    thumbnailFileId: { type: Schema.Types.ObjectId, required: true },
    userId: { type: Schema.Types.ObjectId, required: true, index: true },
    albumId: { type: Schema.Types.ObjectId, index: true },
    tags: { type: [String], default: [] },
    metadata: {
      exif: { type: Schema.Types.Mixed },
      blurhash: { type: String },
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export default mongoose.model<IMediaDoc>('Media', MediaSchema);
