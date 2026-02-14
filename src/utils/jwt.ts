
import jwt, { type Secret, type SignOptions } from 'jsonwebtoken';
import { config } from '../config';

interface JwtPayload {
  userId: string;
  email: string;
  role: string;
}

const JWT_SECRET: Secret = config.jwt.secret as Secret;
const JWT_REFRESH_SECRET: Secret = config.jwt.refreshSecret as Secret;

const tokenOptions: SignOptions = {
  expiresIn: config.jwt.expiresIn as SignOptions['expiresIn'],
};

const refreshOptions: SignOptions = {
  expiresIn: config.jwt.refreshExpiresIn as SignOptions['expiresIn'],
};

export const generateToken = (payload: JwtPayload): string => {
  try {
    return jwt.sign(payload, JWT_SECRET, tokenOptions);
  } catch {
    throw new Error('Failed to generate access token');
  }
};

export const generateRefreshToken = (payload: JwtPayload): string => {
  try {
    return jwt.sign(payload, JWT_REFRESH_SECRET, refreshOptions);
  } catch {
    throw new Error('Failed to generate refresh token');
  }
};

export const verifyToken = (token: string): JwtPayload => {
  try {
    return jwt.verify(token, JWT_SECRET) as JwtPayload;
  } catch {
    throw new Error('Invalid or expired token');
  }
};

export const verifyRefreshToken = (token: string): JwtPayload => {
  try {
    return jwt.verify(token, JWT_REFRESH_SECRET) as JwtPayload;
  } catch {
    throw new Error('Invalid or expired refresh token');
  }
};

export const decodeToken = (token: string): JwtPayload | null => {
  try {
    const decoded = jwt.decode(token);
    return decoded && typeof decoded === 'object' ? (decoded as JwtPayload) : null;
  } catch {
    return null;
  }
};
