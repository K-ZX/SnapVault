import mongoose from 'mongoose';
import { Readable } from 'stream';

let bucket: mongoose.mongo.GridFSBucket;

export function getBucket(): mongoose.mongo.GridFSBucket {
  if (!bucket) {
    const db = mongoose.connection.db;
    if (!db) throw new Error('Database not connected');
    bucket = new mongoose.mongo.GridFSBucket(db, { bucketName: 'media' });
  }
  return bucket;
}

export async function uploadToGridFS(
  buffer: Buffer,
  filename: string,
  contentType: string
): Promise<mongoose.Types.ObjectId> {
  return new Promise((resolve, reject) => {
    const readable = Readable.from(buffer);
    const uploadStream = getBucket().openUploadStream(filename, { contentType });
    readable.pipe(uploadStream)
      .on('error', reject)
      .on('finish', () => resolve(uploadStream.id as mongoose.Types.ObjectId));
  });
}

export async function deleteFromGridFS(fileId: mongoose.Types.ObjectId): Promise<void> {
  await getBucket().delete(fileId);
}

export function createDownloadStream(fileId: mongoose.Types.ObjectId): NodeJS.ReadableStream {
  return getBucket().openDownloadStream(fileId);
}
