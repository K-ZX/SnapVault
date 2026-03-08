import { Router } from 'express';
import {
  listAlbums,
  createAlbum,
  updateAlbum,
  deleteAlbum,
  addMediaToAlbum,
  removeMediaFromAlbum,
} from '../controllers/albumController';

const router = Router();

router.get('/', listAlbums);
router.post('/', createAlbum);
router.put('/:id', updateAlbum);
router.delete('/:id', deleteAlbum);
router.post('/:id/media', addMediaToAlbum);
router.delete('/:id/media/:mediaId', removeMediaFromAlbum);

export default router;
