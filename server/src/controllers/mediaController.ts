import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import Media from '../models/Media';
import { deleteFromGridFS, createDownloadStream } from '../services/gridfsService';

const DEMO_USER_ID = '000000000000000000000001';

export async function listMedia(req: Request, res: Response, next: NextFunction) {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(50, parseInt(req.query.limit as string) || 20);
    const albumId = req.query.albumId as string | undefined;

    const filter: Record<string, unknown> = { userId: DEMO_USER_ID };
    if (albumId) filter.albumId = albumId;

    const [items, total] = await Promise.all([
      Media.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Media.countDocuments(filter),
    ]);

    res.json({ items, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    next(err);
  }
}

export async function getMedia(req: Request, res: Response, next: NextFunction) {
  try {
    const media = await Media.findOne({ _id: req.params.id, userId: DEMO_USER_ID });
    if (!media) return res.status(404).json({ error: 'Not found' });
    res.json(media);
  } catch (err) {
    next(err);
  }
}

export async function streamFile(req: Request, res: Response, next: NextFunction) {
  try {
    const media = await Media.findOne({ _id: req.params.id, userId: DEMO_USER_ID });
    if (!media) return res.status(404).json({ error: 'Not found' });

    res.set('Content-Type', media.mimeType);
    res.set('Content-Disposition', `inline; filename="${media.originalName}"`);
    const stream = createDownloadStream(media.gridfsFileId);
    stream.on('error', next);
    stream.pipe(res);
  } catch (err) {
    next(err);
  }
}

export async function streamThumbnail(req: Request, res: Response, next: NextFunction) {
  try {
    const media = await Media.findOne({ _id: req.params.id, userId: DEMO_USER_ID });
    if (!media) return res.status(404).json({ error: 'Not found' });

    res.set('Content-Type', 'image/jpeg');
    res.set('Cache-Control', 'public, max-age=31536000');
    const stream = createDownloadStream(media.thumbnailFileId);
    stream.on('error', next);
    stream.pipe(res);
  } catch (err) {
    next(err);
  }
}

export async function deleteMedia(req: Request, res: Response, next: NextFunction) {
  try {
    const media = await Media.findOne({ _id: req.params.id, userId: DEMO_USER_ID });
    if (!media) return res.status(404).json({ error: 'Not found' });

    await Promise.all([
      deleteFromGridFS(media.gridfsFileId),
      deleteFromGridFS(media.thumbnailFileId),
      media.deleteOne(),
    ]);

    res.json({ message: 'Deleted' });
  } catch (err) {
    next(err);
  }
}

export async function updateMedia(req: Request, res: Response, next: NextFunction) {
  try {
    const { tags, albumId } = req.body as { tags?: string[]; albumId?: string };
    const update: Record<string, unknown> = {};
    if (tags !== undefined) update.tags = tags;
    if (albumId !== undefined) {
      update.albumId = albumId ? new mongoose.Types.ObjectId(albumId) : null;
    }

    const media = await Media.findOneAndUpdate(
      { _id: req.params.id, userId: DEMO_USER_ID },
      { $set: update },
      { new: true }
    );
    if (!media) return res.status(404).json({ error: 'Not found' });
    res.json(media);
  } catch (err) {
    next(err);
  }
}
