import { Router } from 'express';
import authRoutes from './auth.routes';
import siteRoutes from './site.routes';
import ticketRoutes from './ticket.routes';
import assetRoutes from './asset.routes';
import maintenanceRoutes from './maintenance.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/sites', siteRoutes);
router.use('/tickets', ticketRoutes);
router.use('/assets', assetRoutes);
router.use('/maintenance', maintenanceRoutes);

export default router;