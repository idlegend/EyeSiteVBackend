import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errors';
import logger from '../utils/logger';
import { ApiResponse } from '../utils/apiResponse';

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  if (err instanceof AppError) {
    logger.error(
      `${err.statusCode} - ${err.message} - ${req.originalUrl} - ${req.method} - ${req.ip}`
    );

    return ApiResponse.error(res, err.message, null, err.statusCode);
  }

  if (err.name === 'PrismaClientKnownRequestError') {
    logger.error(`Prisma Error: ${err.message}`);
    return ApiResponse.error(res, 'Database operation failed', null, 400);
  }

  if (err.name === 'ValidationError') {
    logger.error(`Validation Error: ${err.message}`);
    return ApiResponse.error(res, 'Validation failed', err.message, 400);
  }

  logger.error(
    `500 - ${err.message} - ${req.originalUrl} - ${req.method} - ${req.ip}`
  );
  if (err.stack) logger.error(err.stack);

  return ApiResponse.error(res, 'Internal server error', null, 500);
};

export const notFoundHandler = (req: Request, res: Response, _next: NextFunction) => {
  return ApiResponse.error(res, `Route ${req.originalUrl} not found`, null, 404);
};
