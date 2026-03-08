import { Router, Request, Response, NextFunction } from 'express';
import { uploadSingle, uploadBatch } from '../middleware/upload';
import { uploadSingleHandler, uploadBatchHandler } from '../controllers/uploadController';

const router = Router();

router.post('/', (req: Request, res: Response, next: NextFunction) => {
  uploadSingle(req, res, (err) => {
    if (err) return next(err);
    uploadSingleHandler(req, res, next);
  });
});

router.post('/batch', (req: Request, res: Response, next: NextFunction) => {
  uploadBatch(req, res, (err) => {
    if (err) return next(err);
    uploadBatchHandler(req, res, next);
  });
});

export default router;
