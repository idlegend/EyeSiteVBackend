import { body, param } from 'express-validator';

export const createSiteValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Site name is required')
    .isLength({ min: 3, max: 100 })
    .withMessage('Site name must be between 3 and 100 characters'),
  body('code')
    .trim()
    .notEmpty()
    .withMessage('Site code is required')
    .isLength({ min: 2, max: 20 })
    .withMessage('Site code must be between 2 and 20 characters')
    .matches(/^[A-Z0-9-]+$/)
    .withMessage('Site code must contain only uppercase letters, numbers, and hyphens'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description must not exceed 500 characters'),
  body('location')
    .trim()
    .notEmpty()
    .withMessage('Location is required'),
  body('latitude')
    .optional()
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be between -90 and 90'),
  body('longitude')
    .optional()
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be between -180 and 180'),
  body('status')
    .optional()
    .isIn(['ONLINE', 'OFFLINE', 'MAINTENANCE', 'WARNING', 'CRITICAL'])
    .withMessage('Invalid status'),
  body('capacity')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Capacity must be a positive number'),
  body('installationDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid installation date format'),
];

export const updateSiteValidation = [
  param('id')
    .isUUID()
    .withMessage('Invalid site ID'),
  body('name')
    .optional()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Site name must be between 3 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description must not exceed 500 characters'),
  body('location')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Location cannot be empty'),
  body('latitude')
    .optional()
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be between -90 and 90'),
  body('longitude')
    .optional()
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be between -180 and 180'),
  body('status')
    .optional()
    .isIn(['ONLINE', 'OFFLINE', 'MAINTENANCE', 'WARNING', 'CRITICAL'])
    .withMessage('Invalid status'),
  body('capacity')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Capacity must be a positive number'),
];

export const siteIdValidation = [
  param('id')
    .isUUID()
    .withMessage('Invalid site ID'),
];