import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import prisma from '../utils/prisma';
import { ApiResponse } from '../utils/apiResponse';
import { NotFoundError } from '../utils/errors';
import { config } from '../config';

export class MaintenanceController {
  async createMaintenanceLog(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const {
        siteId,
        assetId,
        type,
        title,
        description,
        scheduledDate,
        completedDate,
        duration,
        cost,
        notes,
        nextScheduled,
      } = req.body;

      const site = await prisma.site.findUnique({ where: { id: siteId } });
      if (!site) {
        throw new NotFoundError('Site not found');
      }

      if (assetId) {
        const asset = await prisma.asset.findUnique({ where: { id: assetId } });
        if (!asset) {
          throw new NotFoundError('Asset not found');
        }
      }

      const maintenanceLog = await prisma.maintenanceLog.create({
        data: {
          siteId,
          assetId,
          type: type || 'ROUTINE',
          title,
          description,
          performedBy: req.user!.userId,
          scheduledDate: scheduledDate ? new Date(scheduledDate) : null,
          completedDate: completedDate ? new Date(completedDate) : null,
          duration,
          cost,
          notes,
          nextScheduled: nextScheduled ? new Date(nextScheduled) : null,
        },
        include: {
          site: { select: { id: true, name: true } },
          asset: { select: { id: true, name: true, assetTag: true } },
          technician: { select: { id: true, firstName: true, lastName: true } },
        },
      });

      if (assetId && completedDate) {
        await prisma.asset.update({
          where: { id: assetId },
          data: {
            lastMaintenance: new Date(completedDate),
            nextMaintenance: nextScheduled ? new Date(nextScheduled) : null,
          },
        });
      }

      await prisma.activityLog.create({
        data: {
          userId: req.user!.userId,
          action: 'CREATE',
          entity: 'MAINTENANCE',
          entityId: maintenanceLog.id,
          description: `Created maintenance log: ${maintenanceLog.title}`,
        },
      });

      return ApiResponse.success(
        res,
        maintenanceLog,
        'Maintenance log created successfully',
        201
      );
    } catch (error) {
      return next(error);
    }
  }

  async getAllMaintenanceLogs(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const pageSize = Math.min(
        parseInt(req.query.pageSize as string) || config.pagination.defaultPageSize,
        config.pagination.maxPageSize
      );
      const siteId = req.query.siteId as string;
      const assetId = req.query.assetId as string;
      const type = req.query.type as string;

      const skip = (page - 1) * pageSize;

      const where: any = {};

      if (siteId) {
        where.siteId = siteId;
      }

      if (assetId) {
        where.assetId = assetId;
      }

      if (type) {
        where.type = type;
      }

      const [logs, totalCount] = await Promise.all([
        prisma.maintenanceLog.findMany({
          where,
          skip,
          take: pageSize,
          orderBy: { createdAt: 'desc' },
          include: {
            site: { select: { id: true, name: true, code: true } },
            asset: { select: { id: true, name: true, assetTag: true } },
            technician: { select: { id: true, firstName: true, lastName: true } },
          },
        }),
        prisma.maintenanceLog.count({ where }),
      ]);

      return ApiResponse.paginated(
        res,
        logs,
        page,
        pageSize,
        totalCount,
        'Maintenance logs retrieved successfully'
      );
    } catch (error) {
      return next(error);
    }
  }

  async getMaintenanceLogById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const log = await prisma.maintenanceLog.findUnique({
        where: { id },
        include: {
          site: true,
          asset: true,
          technician: {
            select: { id: true, firstName: true, lastName: true, email: true },
          },
        },
      });

      if (!log) {
        throw new NotFoundError('Maintenance log not found');
      }

      return ApiResponse.success(
        res,
        log,
        'Maintenance log retrieved successfully'
      );
    } catch (error) {
      return next(error);
    }
  }

  async updateMaintenanceLog(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const existingLog = await prisma.maintenanceLog.findUnique({
        where: { id },
      });

      if (!existingLog) {
        throw new NotFoundError('Maintenance log not found');
      }

      const log = await prisma.maintenanceLog.update({
        where: { id },
        data: updateData,
        include: {
          site: { select: { id: true, name: true } },
          asset: { select: { id: true, name: true } },
        },
      });

      await prisma.activityLog.create({
        data: {
          userId: req.user!.userId,
          action: 'UPDATE',
          entity: 'MAINTENANCE',
          entityId: log.id,
          description: `Updated maintenance log: ${log.title}`,
        },
      });

      return ApiResponse.success(
        res,
        log,
        'Maintenance log updated successfully'
      );
    } catch (error) {
      return next(error);
    }
  }

  async deleteMaintenanceLog(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const log = await prisma.maintenanceLog.findUnique({ where: { id } });

      if (!log) {
        throw new NotFoundError('Maintenance log not found');
      }

      await prisma.maintenanceLog.delete({ where: { id } });

      await prisma.activityLog.create({
        data: {
          userId: req.user!.userId,
          action: 'DELETE',
          entity: 'MAINTENANCE',
          entityId: id,
          description: `Deleted maintenance log: ${log.title}`,
        },
      });

      return ApiResponse.success(res, null, 'Maintenance log deleted successfully');
    } catch (error) {
      return next(error);
    }
  }

  async getUpcomingMaintenance(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const siteId = req.query.siteId as string;

      const where: any = {
        nextScheduled: {
          gte: new Date(),
        },
      };

      if (siteId) {
        where.siteId = siteId;
      }

      const upcomingMaintenance = await prisma.maintenanceLog.findMany({
        where,
        orderBy: { nextScheduled: 'asc' },
        take: 20,
        include: {
          site: { select: { id: true, name: true } },
          asset: { select: { id: true, name: true, assetTag: true } },
        },
      });

      return ApiResponse.success(
        res,
        upcomingMaintenance,
        'Upcoming maintenance retrieved successfully'
      );
    } catch (error) {
      return next(error);
    }
  }
}