import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import prisma from '../utils/prisma';
import { ApiResponse } from '../utils/apiResponse';
import { NotFoundError, ConflictError } from '../utils/errors';
import { config } from '../config';

export class SiteController {
  async createSite(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const {
        name,
        code,
        description,
        location,
        latitude,
        longitude,
        status,
        capacity,
        installationDate,
      } = req.body;

      const existingSite = await prisma.site.findUnique({
        where: { code },
      });

      if (existingSite) {
        throw new ConflictError('Site with this code already exists');
      }

      const site = await prisma.site.create({
        data: {
          name,
          code,
          description,
          location,
          latitude,
          longitude,
          status: status || 'OFFLINE',
          capacity,
          installationDate: installationDate ? new Date(installationDate) : null,
        },
      });

      await prisma.activityLog.create({
        data: {
          userId: req.user!.userId,
          action: 'CREATE',
          entity: 'SITE',
          entityId: site.id,
          description: `Created site: ${site.name}`,
        },
      });

      return ApiResponse.success(res, site, 'Site created successfully', 201);
    } catch (error) {
      return next(error);
    }
  }

  async getAllSites(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const pageSize = Math.min(
        parseInt(req.query.pageSize as string) || config.pagination.defaultPageSize,
        config.pagination.maxPageSize
      );
      const status = req.query.status as string;
      const search = req.query.search as string;

      const skip = (page - 1) * pageSize;

      const where: any = { isActive: true };

      if (status) {
        where.status = status;
      }

      if (search) {
        where.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { code: { contains: search, mode: 'insensitive' } },
          { location: { contains: search, mode: 'insensitive' } },
        ];
      }

      const [sites, totalCount] = await Promise.all([
        prisma.site.findMany({
          where,
          skip,
          take: pageSize,
          orderBy: { createdAt: 'desc' },
          include: {
            _count: {
              select: {
                assets: true,
                tickets: { where: { status: { not: 'CLOSED' } } },
              },
            },
          },
        }),
        prisma.site.count({ where }),
      ]);

      return ApiResponse.paginated(
        res,
        sites,
        page,
        pageSize,
        totalCount,
        'Sites retrieved successfully'
      );
    } catch (error) {
      return next(error);
    }
  }

  async getSiteById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const site = await prisma.site.findUnique({
        where: { id },
        include: {
          assets: {
            where: { isActive: true },
            take: 10,
          },
          tickets: {
            where: { status: { not: 'CLOSED' } },
            take: 5,
            orderBy: { createdAt: 'desc' },
          },
          _count: {
            select: {
              assets: true,
              tickets: true,
              maintenanceLogs: true,
            },
          },
        },
      });

      if (!site) {
        throw new NotFoundError('Site not found');
      }

      return ApiResponse.success(res, site, 'Site retrieved successfully');
    } catch (error) {
      return next(error);
    }
  }

  async updateSite(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const existingSite = await prisma.site.findUnique({ where: { id } });

      if (!existingSite) {
        throw new NotFoundError('Site not found');
      }

      const site = await prisma.site.update({
        where: { id },
        data: updateData,
      });

      await prisma.activityLog.create({
        data: {
          userId: req.user!.userId,
          action: 'UPDATE',
          entity: 'SITE',
          entityId: site.id,
          description: `Updated site: ${site.name}`,
        },
      });

      return ApiResponse.success(res, site, 'Site updated successfully');
    } catch (error) {
      return next(error);
    }
  }

  async deleteSite(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const existingSite = await prisma.site.findUnique({ where: { id } });

      if (!existingSite) {
        throw new NotFoundError('Site not found');
      }

      await prisma.site.update({
        where: { id },
        data: { isActive: false },
      });

      await prisma.activityLog.create({
        data: {
          userId: req.user!.userId,
          action: 'DELETE',
          entity: 'SITE',
          entityId: id,
          description: `Deactivated site: ${existingSite.name}`,
        },
      });

      return ApiResponse.success(res, null, 'Site deleted successfully');
    } catch (error) {
      return next(error);
    }
  }

  async getSiteStatistics(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { startDate, endDate } = req.query;

      const site = await prisma.site.findUnique({ where: { id } });

      if (!site) {
        throw new NotFoundError('Site not found');
      }

      const where: any = { siteId: id };

      if (startDate && endDate) {
        where.timestamp = {
          gte: new Date(startDate as string),
          lte: new Date(endDate as string),
        };
      }

      const statistics = await prisma.siteStatistic.findMany({
        where,
        orderBy: { timestamp: 'desc' },
        take: 100,
      });

      return ApiResponse.success(
        res,
        statistics,
        'Site statistics retrieved successfully'
      );
    } catch (error) {
      return next(error);
    }
  }

  async addSiteStatistic(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const statisticData = req.body;

      const site = await prisma.site.findUnique({ where: { id } });

      if (!site) {
        throw new NotFoundError('Site not found');
      }

      const statistic = await prisma.siteStatistic.create({
        data: {
          siteId: id,
          ...statisticData,
        },
      });

      return ApiResponse.success(
        res,
        statistic,
        'Site statistic added successfully',
        201
      );
    } catch (error) {
      return next(error);
    }
  }
}