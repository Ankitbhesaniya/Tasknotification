import express from 'express';
import { createuser, loginUser} from '../controllers/UserController.js';
import { validate } from '../middlewares/validate.js';
import { registerSchema, loginSchema } from '../validations/auth.validation.js';


const router = express.Router();

router.post('/register',validate(registerSchema), createuser);
router.post('/login', validate(loginSchema), loginUser);

export default router;
