import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validation.middleware';
import {
  registerValidation,
  loginValidation,
  changePasswordValidation,
} from '../validations/auth.validation';

const router = Router();
const authController = new AuthController();

router.post(
  '/register',
  validate(registerValidation),
  authController.register.bind(authController)
);

router.post(
  '/login',
  validate(loginValidation),
  authController.login.bind(authController)
);

router.get('/profile', authenticate, authController.getProfile.bind(authController));

router.put('/profile', authenticate, authController.updateProfile.bind(authController));

router.post(
  '/change-password',
  authenticate,
  validate(changePasswordValidation),
  authController.changePassword.bind(authController)
);

export default router;