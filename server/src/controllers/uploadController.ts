import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import Media from '../models/Media';
import Album from '../models/Album';
import { uploadToGridFS } from '../services/gridfsService';
import { processOriginal, generateThumbnail, generateBlurhash } from '../services/imageService';

// Hardcoded demo userId — replace with auth middleware user
const DEMO_USER_ID = '000000000000000000000001';

async function processAndSave(file: Express.Multer.File, albumId?: string) {
  const { buffer, width, height, format } = await processOriginal(file.buffer);

  const [thumbnailBuffer, blurhash] = await Promise.all([
    generateThumbnail(buffer),
    generateBlurhash(buffer),
  ]);

  const uniqueName = `${uuidv4()}.${format}`;
  const thumbName = `thumb_${uniqueName}`;

  const [gridfsFileId, thumbnailFileId] = await Promise.all([
    uploadToGridFS(buffer, uniqueName, file.mimetype),
    uploadToGridFS(thumbnailBuffer, thumbName, 'image/jpeg'),
  ]);

  const media = await Media.create({
    filename: uniqueName,
    originalName: file.originalname,
    mimeType: file.mimetype,
    size: file.size,
    dimensions: { width, height },
    gridfsFileId,
    thumbnailFileId,
    userId: DEMO_USER_ID,
    albumId: albumId || undefined,
    tags: [],
    metadata: { blurhash },
  });

  if (albumId) {
    await Album.findByIdAndUpdate(albumId, { $inc: { mediaCount: 1 } });
  }

  return media;
}

export async function uploadSingleHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file provided' });
    const albumId = req.body?.albumId as string | undefined;
    const media = await processAndSave(req.file, albumId);
    res.status(201).json(media);
  } catch (err) {
    next(err);
  }
}

export async function uploadBatchHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const files = req.files as Express.Multer.File[];
    if (!files || files.length === 0) return res.status(400).json({ error: 'No files provided' });
    const albumId = req.body?.albumId as string | undefined;

    const results = await Promise.allSettled(files.map((f) => processAndSave(f, albumId)));

    const successful = results
      .filter((r): r is PromiseFulfilledResult<Awaited<ReturnType<typeof processAndSave>>> => r.status === 'fulfilled')
      .map((r) => r.value);

    const failed = results
      .filter((r): r is PromiseRejectedResult => r.status === 'rejected')
      .map((r) => r.reason?.message ?? 'Unknown error');

    res.status(201).json({ successful, failed });
  } catch (err) {
    next(err);
  }
}
