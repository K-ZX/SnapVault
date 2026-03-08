import { Router } from 'express';
import {
  listMedia,
  getMedia,
  streamFile,
  streamThumbnail,
  deleteMedia,
  updateMedia,
} from '../controllers/mediaController';

const router = Router();

router.get('/', listMedia);
router.get('/:id', getMedia);
router.get('/:id/file', streamFile);
router.get('/:id/thumbnail', streamThumbnail);
router.delete('/:id', deleteMedia);
router.patch('/:id', updateMedia);

export default router;
