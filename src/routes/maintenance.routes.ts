import { Router } from 'express';
import { MaintenanceController } from '../controllers/maintenance.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();
const maintenanceController = new MaintenanceController();

router.post(
  '/',
  authenticate,
  authorize('ADMIN', 'MANAGER', 'FIELD_TECHNICIAN'),
  maintenanceController.createMaintenanceLog.bind(maintenanceController)
);

router.get(
  '/',
  authenticate,
  maintenanceController.getAllMaintenanceLogs.bind(maintenanceController)
);

router.get(
  '/upcoming',
  authenticate,
  maintenanceController.getUpcomingMaintenance.bind(maintenanceController)
);

router.get(
  '/:id',
  authenticate,
  maintenanceController.getMaintenanceLogById.bind(maintenanceController)
);

router.put(
  '/:id',
  authenticate,
  authorize('ADMIN', 'MANAGER', 'FIELD_TECHNICIAN'),
  maintenanceController.updateMaintenanceLog.bind(maintenanceController)
);

router.delete(
  '/:id',
  authenticate,
  authorize('ADMIN', 'MANAGER'),
  maintenanceController.deleteMaintenanceLog.bind(maintenanceController)
);

export default router;