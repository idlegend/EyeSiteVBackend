import { Router } from 'express';
import { TicketController } from '../controllers/ticket.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { validate } from '../middleware/validation.middleware';
import {
  createTicketValidation,
  updateTicketValidation,
  ticketIdValidation,
  addCommentValidation,
} from '../validations/ticket.validation';

const router = Router();
const ticketController = new TicketController();

router.post(
  '/',
  authenticate,
  validate(createTicketValidation),
  ticketController.createTicket.bind(ticketController)
);

router.get('/', authenticate, ticketController.getAllTickets.bind(ticketController));

router.get(
  '/statistics',
  authenticate,
  authorize('ADMIN', 'MANAGER'),
  ticketController.getTicketStatistics.bind(ticketController)
);

router.get(
  '/:id',
  authenticate,
  validate(ticketIdValidation),
  ticketController.getTicketById.bind(ticketController)
);

router.put(
  '/:id',
  authenticate,
  validate(updateTicketValidation),
  ticketController.updateTicket.bind(ticketController)
);

router.delete(
  '/:id',
  authenticate,
  authorize('ADMIN', 'MANAGER'),
  validate(ticketIdValidation),
  ticketController.deleteTicket.bind(ticketController)
);

router.post(
  '/:id/comments',
  authenticate,
  validate(addCommentValidation),
  ticketController.addComment.bind(ticketController)
);

export default router;