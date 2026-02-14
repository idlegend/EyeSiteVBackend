import { Router } from 'express';
import { SiteController } from '../controllers/site.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { validate } from '../middleware/validation.middleware';
import {
  createSiteValidation,
  updateSiteValidation,
  siteIdValidation,
} from '../validations/site.validation';

const router = Router();
const siteController = new SiteController();

router.post(
  '/',
  authenticate,
  authorize('ADMIN', 'MANAGER'),
  validate(createSiteValidation),
  siteController.createSite.bind(siteController)
);

router.get('/', authenticate, siteController.getAllSites.bind(siteController));

router.get(
  '/:id',
  authenticate,
  validate(siteIdValidation),
  siteController.getSiteById.bind(siteController)
);

router.put(
  '/:id',
  authenticate,
  authorize('ADMIN', 'MANAGER'),
  validate(updateSiteValidation),
  siteController.updateSite.bind(siteController)
);

router.delete(
  '/:id',
  authenticate,
  authorize('ADMIN'),
  validate(siteIdValidation),
  siteController.deleteSite.bind(siteController)
);

router.get(
  '/:id/statistics',
  authenticate,
  validate(siteIdValidation),
  siteController.getSiteStatistics.bind(siteController)
);

router.post(
  '/:id/statistics',
  authenticate,
  validate(siteIdValidation),
  siteController.addSiteStatistic.bind(siteController)
);

export default router;