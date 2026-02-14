import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import prisma from '../utils/prisma';
import { ApiResponse } from '../utils/apiResponse';
import { NotFoundError, ConflictError } from '../utils/errors';
import { config } from '../config';

export class AssetController {
  async createAsset(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const {
        siteId,
        name,
        assetTag,
        type,
        manufacturer,
        model,
        serialNumber,
        status,
        installationDate,
        warrantyExpiry,
        specifications,
      } = req.body;

      const existingAsset = await prisma.asset.findUnique({
        where: { assetTag },
      });

      if (existingAsset) {
        throw new ConflictError('Asset with this tag already exists');
      }

      const site = await prisma.site.findUnique({ where: { id: siteId } });
      if (!site) {
        throw new NotFoundError('Site not found');
      }

      const asset = await prisma.asset.create({
        data: {
          siteId,
          name,
          assetTag,
          type,
          manufacturer,
          model,
          serialNumber,
          status: status || 'OPERATIONAL',
          installationDate: installationDate ? new Date(installationDate) : null,
          warrantyExpiry: warrantyExpiry ? new Date(warrantyExpiry) : null,
          specifications,
        },
        include: {
          site: { select: { id: true, name: true, code: true } },
        },
      });

      await prisma.activityLog.create({
        data: {
          userId: req.user!.userId,
          action: 'CREATE',
          entity: 'ASSET',
          entityId: asset.id,
          description: `Created asset: ${asset.name}`,
        },
      });

      return ApiResponse.success(res, asset, 'Asset created successfully', 201);
    } catch (error) {
      return next(error);
    }
  }

  async getAllAssets(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const pageSize = Math.min(
        parseInt(req.query.pageSize as string) || config.pagination.defaultPageSize,
        config.pagination.maxPageSize
      );
      const siteId = req.query.siteId as string;
      const status = req.query.status as string;
      const type = req.query.type as string;

      const skip = (page - 1) * pageSize;

      const where: any = { isActive: true };

      if (siteId) {
        where.siteId = siteId;
      }

      if (status) {
        where.status = status;
      }

      if (type) {
        where.type = type;
      }

      const [assets, totalCount] = await Promise.all([
        prisma.asset.findMany({
          where,
          skip,
          take: pageSize,
          orderBy: { createdAt: 'desc' },
          include: {
            site: { select: { id: true, name: true, code: true } },
            _count: { select: { maintenanceLogs: true, images: true } },
          },
        }),
        prisma.asset.count({ where }),
      ]);

      return ApiResponse.paginated(
        res,
        assets,
        page,
        pageSize,
        totalCount,
        'Assets retrieved successfully'
      );
    } catch (error) {
      return next(error);
    }
  }

  async getAssetById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const asset = await prisma.asset.findUnique({
        where: { id },
        include: {
          site: true,
          maintenanceLogs: {
            orderBy: { completedDate: 'desc' },
            take: 10,
          },
          images: {
            orderBy: { uploadedAt: 'desc' },
          },
        },
      });

      if (!asset) {
        throw new NotFoundError('Asset not found');
      }

      return ApiResponse.success(res, asset, 'Asset retrieved successfully');
    } catch (error) {
      return next(error);
    }
  }

  async updateAsset(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const existingAsset = await prisma.asset.findUnique({ where: { id } });

      if (!existingAsset) {
        throw new NotFoundError('Asset not found');
      }

      const asset = await prisma.asset.update({
        where: { id },
        data: updateData,
        include: {
          site: { select: { id: true, name: true } },
        },
      });

      await prisma.activityLog.create({
        data: {
          userId: req.user!.userId,
          action: 'UPDATE',
          entity: 'ASSET',
          entityId: asset.id,
          description: `Updated asset: ${asset.name}`,
        },
      });

      return ApiResponse.success(res, asset, 'Asset updated successfully');
    } catch (error) {
      return next(error);
    }
  }

  async deleteAsset(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const asset = await prisma.asset.findUnique({ where: { id } });

      if (!asset) {
        throw new NotFoundError('Asset not found');
      }

      await prisma.asset.update({
        where: { id },
        data: { isActive: false },
      });

      await prisma.activityLog.create({
        data: {
          userId: req.user!.userId,
          action: 'DELETE',
          entity: 'ASSET',
          entityId: id,
          description: `Deactivated asset: ${asset.name}`,
        },
      });

      return ApiResponse.success(res, null, 'Asset deleted successfully');
    } catch (error) {
      return next(error);
    }
  }

  async uploadAssetImage(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { caption } = req.body;

      const asset = await prisma.asset.findUnique({ where: { id } });

      if (!asset) {
        throw new NotFoundError('Asset not found');
      }

      if (!req.file) {
        return ApiResponse.error(res, 'No file uploaded', null, 400);
      }

      const imageUrl = `/uploads/${req.file.filename}`;

      const assetImage = await prisma.assetImage.create({
        data: {
          assetId: id,
          imageUrl,
          caption,
          uploadedBy: req.user!.userId,
        },
      });

      return ApiResponse.success(
        res,
        assetImage,
        'Asset image uploaded successfully',
        201
      );
    } catch (error) {
      return next(error);
    }
  }
}