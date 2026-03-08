import { Request, Response, NextFunction } from 'express';
import Album from '../models/Album';
import Media from '../models/Media';

const DEMO_USER_ID = '000000000000000000000001';

export async function listAlbums(req: Request, res: Response, next: NextFunction) {
  try {
    const albums = await Album.find({ userId: DEMO_USER_ID }).sort({ createdAt: -1 });
    res.json(albums);
  } catch (err) {
    next(err);
  }
}

export async function createAlbum(req: Request, res: Response, next: NextFunction) {
  try {
    const { name, description, isPublic } = req.body as {
      name: string;
      description?: string;
      isPublic?: boolean;
    };
    if (!name) return res.status(400).json({ error: 'Name is required' });

    const album = await Album.create({ name, description, isPublic: isPublic ?? false, userId: DEMO_USER_ID });
    res.status(201).json(album);
  } catch (err) {
    next(err);
  }
}

export async function updateAlbum(req: Request, res: Response, next: NextFunction) {
  try {
    const { name, description, isPublic, coverMediaId } = req.body as {
      name?: string;
      description?: string;
      isPublic?: boolean;
      coverMediaId?: string;
    };
    const album = await Album.findOneAndUpdate(
      { _id: req.params.id, userId: DEMO_USER_ID },
      { $set: { name, description, isPublic, coverMediaId } },
      { new: true }
    );
    if (!album) return res.status(404).json({ error: 'Not found' });
    res.json(album);
  } catch (err) {
    next(err);
  }
}

export async function deleteAlbum(req: Request, res: Response, next: NextFunction) {
  try {
    const album = await Album.findOneAndDelete({ _id: req.params.id, userId: DEMO_USER_ID });
    if (!album) return res.status(404).json({ error: 'Not found' });
    // Unlink media from album
    await Media.updateMany({ albumId: req.params.id }, { $unset: { albumId: 1 } });
    res.json({ message: 'Deleted' });
  } catch (err) {
    next(err);
  }
}

export async function addMediaToAlbum(req: Request, res: Response, next: NextFunction) {
  try {
    const { mediaId } = req.body as { mediaId: string };
    const [album, media] = await Promise.all([
      Album.findOne({ _id: req.params.id, userId: DEMO_USER_ID }),
      Media.findOne({ _id: mediaId, userId: DEMO_USER_ID }),
    ]);
    if (!album) return res.status(404).json({ error: 'Album not found' });
    if (!media) return res.status(404).json({ error: 'Media not found' });

    const wasInAlbum = String(media.albumId) === String(album._id);
    if (!wasInAlbum) {
      media.albumId = album._id as typeof media.albumId;
      await media.save();
      await Album.findByIdAndUpdate(album._id, { $inc: { mediaCount: 1 } });
    }

    res.json(media);
  } catch (err) {
    next(err);
  }
}

export async function removeMediaFromAlbum(req: Request, res: Response, next: NextFunction) {
  try {
    const { id, mediaId } = req.params;
    const media = await Media.findOne({ _id: mediaId, albumId: id, userId: DEMO_USER_ID });
    if (!media) return res.status(404).json({ error: 'Not found' });

    media.albumId = undefined;
    await media.save();
    await Album.findByIdAndUpdate(id, { $inc: { mediaCount: -1 } });

    res.json({ message: 'Removed from album' });
  } catch (err) {
    next(err);
  }
}
