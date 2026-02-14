import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import prisma from '../utils/prisma';
import { ApiResponse } from '../utils/apiResponse';
import { NotFoundError } from '../utils/errors';
import { config } from '../config';

export class TicketController {
  async createTicket(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const {
        title,
        description,
        siteId,
        priority,
        assignedTo,
        dueDate,
        estimatedHours,
      } = req.body;

      const ticketCount = await prisma.ticket.count();
      const ticketNumber = `TKT-${String(ticketCount + 1).padStart(6, '0')}`;

      const ticket = await prisma.ticket.create({
        data: {
          ticketNumber,
          title,
          description,
          siteId,
          priority: priority || 'MEDIUM',
          assignedTo,
          createdBy: req.user!.userId,
          dueDate: dueDate ? new Date(dueDate) : null,
          estimatedHours,
        },
        include: {
          site: { select: { id: true, name: true, code: true } },
          assignedTechnician: {
            select: { id: true, firstName: true, lastName: true, email: true },
          },
          creator: {
            select: { id: true, firstName: true, lastName: true, email: true },
          },
        },
      });

      if (assignedTo) {
        await prisma.notification.create({
          data: {
            userId: assignedTo,
            title: 'New Ticket Assigned',
            message: `You have been assigned ticket: ${ticket.ticketNumber}`,
            type: 'TICKET',
            relatedId: ticket.id,
          },
        });
      }

      await prisma.activityLog.create({
        data: {
          userId: req.user!.userId,
          action: 'CREATE',
          entity: 'TICKET',
          entityId: ticket.id,
          description: `Created ticket: ${ticket.ticketNumber}`,
        },
      });

      return ApiResponse.success(res, ticket, 'Ticket created successfully', 201);
    } catch (error) {
      return next(error);
    }
  }

  async getAllTickets(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const pageSize = Math.min(
        parseInt(req.query.pageSize as string) || config.pagination.defaultPageSize,
        config.pagination.maxPageSize
      );
      const status = req.query.status as string;
      const priority = req.query.priority as string;
      const siteId = req.query.siteId as string;
      const search = req.query.search as string;

      const skip = (page - 1) * pageSize;

      const where: any = {};

      if (status) {
        where.status = status;
      }

      if (priority) {
        where.priority = priority;
      }

      if (siteId) {
        where.siteId = siteId;
      }

      if (search) {
        where.OR = [
          { ticketNumber: { contains: search, mode: 'insensitive' } },
          { title: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ];
      }

      if (req.user!.role === 'FIELD_TECHNICIAN') {
        where.assignedTo = req.user!.userId;
      }

      const [tickets, totalCount] = await Promise.all([
        prisma.ticket.findMany({
          where,
          skip,
          take: pageSize,
          orderBy: { createdAt: 'desc' },
          include: {
            site: { select: { id: true, name: true, code: true } },
            assignedTechnician: {
              select: { id: true, firstName: true, lastName: true },
            },
            _count: { select: { comments: true } },
          },
        }),
        prisma.ticket.count({ where }),
      ]);

      return ApiResponse.paginated(
        res,
        tickets,
        page,
        pageSize,
        totalCount,
        'Tickets retrieved successfully'
      );
    } catch (error) {
      return next(error);
    }
  }

  async getTicketById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const ticket = await prisma.ticket.findUnique({
        where: { id },
        include: {
          site: true,
          assignedTechnician: {
            select: { id: true, firstName: true, lastName: true, email: true },
          },
          creator: {
            select: { id: true, firstName: true, lastName: true, email: true },
          },
          comments: {
            include: {
              user: {
                select: { id: true, firstName: true, lastName: true },
              },
            },
            orderBy: { createdAt: 'asc' },
          },
          attachments: true,
        },
      });

      if (!ticket) {
        throw new NotFoundError('Ticket not found');
      }

      return ApiResponse.success(res, ticket, 'Ticket retrieved successfully');
    } catch (error) {
      return next(error);
    }
  }

  async updateTicket(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const existingTicket = await prisma.ticket.findUnique({ where: { id } });

      if (!existingTicket) {
        throw new NotFoundError('Ticket not found');
      }

      if (updateData.status === 'RESOLVED' && !existingTicket.resolvedAt) {
        updateData.resolvedAt = new Date();
      }

      if (updateData.status === 'CLOSED' && !existingTicket.closedAt) {
        updateData.closedAt = new Date();
      }

      const ticket = await prisma.ticket.update({
        where: { id },
        data: updateData,
        include: {
          site: true,
          assignedTechnician: {
            select: { id: true, firstName: true, lastName: true },
          },
        },
      });

      await prisma.activityLog.create({
        data: {
          userId: req.user!.userId,
          action: 'UPDATE',
          entity: 'TICKET',
          entityId: ticket.id,
          description: `Updated ticket: ${ticket.ticketNumber}`,
        },
      });

      return ApiResponse.success(res, ticket, 'Ticket updated successfully');
    } catch (error) {
      return next(error);
    }
  }

  async addComment(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { content } = req.body;

      const ticket = await prisma.ticket.findUnique({ where: { id } });

      if (!ticket) {
        throw new NotFoundError('Ticket not found');
      }

      const comment = await prisma.comment.create({
        data: {
          ticketId: id,
          userId: req.user!.userId,
          content,
        },
        include: {
          user: {
            select: { id: true, firstName: true, lastName: true },
          },
        },
      });

      return ApiResponse.success(res, comment, 'Comment added successfully', 201);
    } catch (error) {
      return next(error);
    }
  }

  async deleteTicket(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const ticket = await prisma.ticket.findUnique({ where: { id } });

      if (!ticket) {
        throw new NotFoundError('Ticket not found');
      }

      await prisma.ticket.delete({ where: { id } });

      await prisma.activityLog.create({
        data: {
          userId: req.user!.userId,
          action: 'DELETE',
          entity: 'TICKET',
          entityId: id,
          description: `Deleted ticket: ${ticket.ticketNumber}`,
        },
      });

      return ApiResponse.success(res, null, 'Ticket deleted successfully');
    } catch (error) {
      return next(error);
    }
  }

  async getTicketStatistics(_req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const [
        totalTickets,
        openTickets,
        inProgressTickets,
        resolvedTickets,
        criticalTickets,
      ] = await Promise.all([
        prisma.ticket.count(),
        prisma.ticket.count({ where: { status: 'OPEN' } }),
        prisma.ticket.count({ where: { status: 'IN_PROGRESS' } }),
        prisma.ticket.count({ where: { status: 'RESOLVED' } }),
        prisma.ticket.count({ where: { priority: 'CRITICAL' } }),
      ]);

      const statistics = {
        totalTickets,
        openTickets,
        inProgressTickets,
        resolvedTickets,
        criticalTickets,
      };

      return ApiResponse.success(
        res,
        statistics,
        'Ticket statistics retrieved successfully'
      );
    } catch (error) {
      return next(error);
    }
  }
}