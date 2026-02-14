import { Request, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import { UnauthorizedError, ForbiddenError } from '../utils/errors';

type UserRole = 'ADMIN' | 'MANAGER' | 'FIELD_TECHNICIAN' | 'VIEWER';

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    email: string;
    role: UserRole;
  };
}

export const authenticate = (req: AuthRequest, _res: any, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(new UnauthorizedError('No token provided'));
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);

    req.user = decoded as AuthRequest['user'];
    return next();
  } catch {
    return next(new UnauthorizedError('Invalid or expired token'));
  }
};

export const authorize = (...roles: UserRole[]) => {
  return (req: AuthRequest, _res: any, next: NextFunction) => {
    if (!req.user) return next(new UnauthorizedError('Authentication required'));

    if (!roles.includes(req.user.role)) {
      return next(
        new ForbiddenError('You do not have permission to access this resource')
      );
    }

    return next();
  };
};
