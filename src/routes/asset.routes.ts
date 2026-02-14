import { Router } from 'express';
import { AssetController } from '../controllers/asset.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { upload } from '../middleware/upload.middleware';

const router = Router();
const assetController = new AssetController();

router.post(
  '/',
  authenticate,
  authorize('ADMIN', 'MANAGER', 'FIELD_TECHNICIAN'),
  assetController.createAsset.bind(assetController)
);

router.get('/', authenticate, assetController.getAllAssets.bind(assetController));

router.get('/:id', authenticate, assetController.getAssetById.bind(assetController));

router.put(
  '/:id',
  authenticate,
  authorize('ADMIN', 'MANAGER', 'FIELD_TECHNICIAN'),
  assetController.updateAsset.bind(assetController)
);

router.delete(
  '/:id',
  authenticate,
  authorize('ADMIN', 'MANAGER'),
  assetController.deleteAsset.bind(assetController)
);

router.post(
  '/:id/images',
  authenticate,
  upload.single('image'),
  assetController.uploadAssetImage.bind(assetController)
);

export default router;