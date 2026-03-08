import mongoose, { Schema, Document } from 'mongoose';

export interface IAlbumDoc extends Document {
  name: string;
  description?: string;
  coverMediaId?: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  mediaCount: number;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AlbumSchema = new Schema<IAlbumDoc>(
  {
    name: { type: String, required: true },
    description: { type: String },
    coverMediaId: { type: Schema.Types.ObjectId },
    userId: { type: Schema.Types.ObjectId, required: true, index: true },
    mediaCount: { type: Number, default: 0 },
    isPublic: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model<IAlbumDoc>('Album', AlbumSchema);
